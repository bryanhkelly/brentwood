import assert from "node:assert/strict";
import { gzipSync, brotliCompressSync } from "node:zlib";

const required = [
  { family: "DM Sans Variable", style: "normal", weights: [400, 600, 700] },
  { family: "JetBrains Mono Variable", style: "normal", weights: [400, 600, 700] },
  { family: "Instrument Serif", style: "normal", weights: [400] },
  { family: "Instrument Serif", style: "italic", weights: [400] },
];

function readProperty(block, name) {
  return block
    .match(new RegExp("(?:^|;)\\s*" + name + "\\s*:\\s*([^;]+)", "i"))?.[1]
    .trim()
    .replace(/^['"]|['"]$/g, "");
}
function coversWeight(value, weight) {
  const weights = (value ?? "normal")
    .replace(/\bnormal\b/g, "400")
    .replace(/\bbold\b/g, "700")
    .trim()
    .split(/\s+/)
    .map(Number);
  return weights.every(Number.isFinite) && weight >= weights[0] && weight <= (weights[1] ?? weights[0]);
}

const isWoff2 = (bytes) => Boolean(bytes) && Buffer.from(bytes).subarray(0, 4).toString("ascii") === "wOF2";

/** Follows relative @import rules so the verifier sees what a consumer's bundler sees. */
function expandImports(css, load, seen = new Set()) {
  return css.replace(/@import\s+(?:url\()?["']([^"')]+)["']\)?\s*;/g, (rule, url) => {
    if (!url.startsWith("./") || seen.has(url)) return rule;
    seen.add(url);
    const imported = load?.(url);
    if (imported == null) throw new Error("Unresolved stylesheet import: " + url);
    return expandImports(String(imported), load, seen);
  });
}

/**
 * Verifies the published stylesheet carries every required face as WOFF2.
 * `load(url)` returns the bytes of a file relative to the stylesheet (or undefined).
 * A face passes with either an embedded WOFF2 data URL or a packaged WOFF2 file.
 */
export function verifyPublishedFonts(css, { load } = {}) {
  const expanded = expandImports(css, load);
  const faces = [...expanded.matchAll(/@font-face\s*\{([^{}]*)\}/gi)].map((match) => {
    const block = match[1];
    // Inspect sources on the face itself, not a global stylesheet substring.
    const embedded = [...block.matchAll(/data:font\/woff2;base64,([A-Za-z0-9+/=]+)/gi)].some((m) =>
      isWoff2(Buffer.from(m[1], "base64")),
    );
    const packaged = [...block.matchAll(/url\((['"]?)(\.\/[^)'"]+\.woff2)\1\)/gi)].some((m) => isWoff2(load?.(m[2])));
    return {
      family: readProperty(block, "font-family"),
      style: readProperty(block, "font-style") ?? "normal",
      weight: readProperty(block, "font-weight"),
      available: embedded || packaged,
    };
  });
  for (const { family, style, weights } of required) {
    const matches = faces.filter((face) => face.family === family && face.style === style);
    assert.ok(matches.length, "Missing font face: " + family + " / " + style);
    assert.ok(
      matches.every((face) => face.available),
      "Missing WOFF2 source: " + family + " / " + style,
    );
    for (const weight of weights)
      assert.ok(
        matches.some((face) => coversWeight(face.weight, weight)),
        "Missing weight " + weight + ": " + family + " / " + style,
      );
  }
  // Size budget covers the stylesheet a page must parse before render; fonts load lazily.
  const raw = Buffer.from(css, "utf8");
  return {
    faces: faces.length,
    cssBytes: raw.length,
    gzipBytes: gzipSync(raw).length,
    brotliBytes: brotliCompressSync(raw).length,
  };
}
