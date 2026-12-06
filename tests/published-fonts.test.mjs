import assert from "node:assert/strict";
import { test } from "node:test";
import { verifyPublishedFonts } from "../scripts/verify-published-fonts.mjs";

// Minimal header fixture tests the verifier, not the integrity of a real font.
const data = "data:font/woff2;base64," + Buffer.from("wOF2fixture").toString("base64");
const face = (family, style, weight, src = data) =>
  "@font-face{font-family:" +
  family +
  ";font-style:" +
  style +
  ";font-weight:" +
  weight +
  ";src:url(" +
  src +
  ") format('woff2')}";
const fixture = [
  face('"DM Sans Variable"', "normal", "100 1000"),
  face("JetBrains Mono Variable", "normal", "100 800"),
  face("Instrument Serif", "normal", "400"),
  face("Instrument Serif", "italic", "400"),
];
test("required families, styles and weights plus compressed size", () => {
  const result = verifyPublishedFonts(fixture.join(""));
  assert.equal(result.faces, 4);
  for (const key of ["cssBytes", "gzipBytes", "brotliBytes"]) assert.ok(result[key] > 0);
});
test("reject missing italic even when family name remains", () => {
  assert.throws(() => verifyPublishedFonts(fixture.slice(0, 3).join("")), /Instrument Serif \/ italic/);
});
test("reject missing required weight", () => {
  assert.throws(() => verifyPublishedFonts(fixture.join("").replace("100 1000", "400")), /Missing weight 600/);
});
test("reject external source for required face", () => {
  assert.throws(
    () => verifyPublishedFonts(fixture.join("").replace(data, "https://example.invalid/font.woff2")),
    /Missing WOFF2 source/,
  );
});
test("reject data URI without WOFF2 signature", () => {
  assert.throws(
    () => verifyPublishedFonts(fixture.join("").replace(data, "data:font/woff2;base64,AAAAAA==")),
    /Missing WOFF2 source/,
  );
});
test("packaged woff2 files reached through @import", () => {
  const files = {
    "./fonts.css": fixture.join("").replaceAll(data, "./fonts/face.woff2"),
    "./fonts/face.woff2": Buffer.from("wOF2fixture"),
  };
  const result = verifyPublishedFonts('@import "./fonts.css";\n.a{}', { load: (url) => files[url] });
  assert.equal(result.faces, 4);
});
test("reject packaged file that is missing or not woff2", () => {
  const css = fixture.join("").replaceAll(data, "./fonts/face.woff2");
  assert.throws(() => verifyPublishedFonts(css, { load: () => undefined }), /Missing WOFF2 source/);
  assert.throws(() => verifyPublishedFonts(css, { load: () => Buffer.from("nope") }), /Missing WOFF2 source/);
});
test("reject unresolved stylesheet import", () => {
  assert.throws(
    () => verifyPublishedFonts('@import "./fonts.css";', { load: () => undefined }),
    /Unresolved stylesheet import/,
  );
});
