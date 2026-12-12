import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const componentRoot = join(root, "src", "components");
const imageOwner = join("workspace", "media-image.tsx");

function sourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory()
      ? sourceFiles(path)
      : entry.isFile() && entry.name.endsWith(".tsx") && !entry.name.endsWith(".stories.tsx")
        ? [path]
        : [];
  });
}
function imageViolations(source, path) {
  const violations = [];
  if (/<img\b/.test(source)) violations.push("direct <img>");
  if (/object-(?:cover|contain)/.test(source)) violations.push("consumer-owned object fit");
  if (/objectPosition/.test(source)) violations.push("consumer-owned focal position");
  return violations.map((violation) => `${path}: ${violation}`);
}

test("media geometry detector rejects fragmented implementations", () => {
  assert.deepEqual(imageViolations('<img alt="" />', "example.tsx"), ["example.tsx: direct <img>"]);
  assert.deepEqual(imageViolations('<div className="object-cover" />', "example.tsx"), [
    "example.tsx: consumer-owned object fit",
  ]);
  assert.deepEqual(imageViolations("<MediaImage focalPoint={{ x: 50, y: 50 }} />", "example.tsx"), []);
});

test("MediaImage is the sole product raster-image, fit and focal-point implementation", () => {
  const violations = sourceFiles(componentRoot).flatMap((path) => {
    const local = relative(componentRoot, path);
    return local === imageOwner ? [] : imageViolations(readFileSync(path, "utf8"), local);
  });
  assert.deepEqual(violations, []);
});

test("the canonical image owner exposes intentional proportions and safe fallback behavior", () => {
  const source = readFileSync(join(componentRoot, imageOwner), "utf8");
  for (const ratio of ["auto", "square", "portrait", "landscape", "wide", "banner"])
    assert.match(source, new RegExp(`\\b${ratio}:`));
  assert.match(source, /Math\.min\(100, Math\.max\(0, value\)\)/);
  assert.match(source, /data-media-fallback/);
  assert.match(source, /onError/);
});

test("native audio and instructional video share chapter and synchronized transcript contracts", () => {
  const assets = readFileSync(join(componentRoot, "workspace", "media-assets.tsx"), "utf8");
  const instructional = readFileSync(join(componentRoot, "workspace", "instructional-media.tsx"), "utf8");
  assert.match(assets, /export function MediaChapterList/);
  assert.match(assets, /aria-current=\{active \? "time" : undefined\}/);
  assert.match(assets, /export function AudioPlayer/);
  assert.match(instructional, /MediaChapterList/);
  assert.match(instructional, /MediaTranscript/);
  assert.match(instructional, /controls && state\.kind === "ready" \? seek : undefined/);
  assert.match(instructional, /startTime\?: number/);
});
