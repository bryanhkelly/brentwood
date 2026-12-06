import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { gzipSync, brotliCompressSync } from "node:zlib";

const [distArg, outputArg, revision] = process.argv.slice(2);
if (!distArg || !outputArg || !revision)
  throw new Error("Usage: measure-consumer-routes.mjs <dist> <output.json> <revision>");
const dist = resolve(distArg);
const manifest = JSON.parse(readFileSync(resolve(dist, "bundle-manifest.json"), "utf8"));
const entries = Object.entries(manifest).filter(([, value]) => value.isEntry);
if (entries.length !== 1) throw new Error("Expected one application entry; found " + entries.length);
const entryKey = entries[0][0];
const files = new Map();
function size(file) {
  if (!files.has(file)) {
    const bytes = readFileSync(resolve(dist, file));
    files.set(file, {
      file,
      bytes: bytes.length,
      gzip: gzipSync(bytes, { level: 9 }).length,
      brotli: brotliCompressSync(bytes).length,
    });
  }
  return files.get(file);
}
function closure(key, seen = new Set(), assets = new Set()) {
  if (seen.has(key)) return assets;
  seen.add(key);
  const item = manifest[key];
  if (!item) throw new Error("Unresolved manifest import " + key);
  for (const file of [item.file, ...(item.css ?? []), ...(item.assets ?? [])]) assets.add(file);
  for (const next of item.imports ?? []) closure(next, seen, assets);
  return assets;
}
const initial = closure(entryKey);
const summary = (set) => {
  const details = [...set].sort().map(size);
  const summarize = (values) =>
    values.reduce(
      (total, value) => ({
        bytes: total.bytes + value.bytes,
        gzip: total.gzip + value.gzip,
        brotli: total.brotli + value.brotli,
      }),
      { bytes: 0, gzip: 0, brotli: 0 },
    );
  return {
    javascript: summarize(details.filter((item) => /\.m?js$/.test(item.file))),
    css: summarize(details.filter((item) => /\.css$/.test(item.file))),
    other: summarize(details.filter((item) => !/\.(m?js|css)$/.test(item.file))),
    files: details,
  };
};
const routes = Object.entries(manifest)
  .filter(([key, item]) => item.isDynamicEntry && /(?:^|\/)pages\//.test(key))
  .map(([key]) => {
    const assets = closure(key);
    const extra = new Set([...assets].filter((file) => !initial.has(file)));
    return { module: key, incremental: summary(extra), cold: summary(new Set([...initial, ...assets])) };
  })
  .sort((a, b) => a.module.localeCompare(b.module));
if (!routes.length) throw new Error("No dynamic page entries in build manifest");
const result = {
  revision,
  entry: entryKey,
  methodology: "Static manifest import closure, local compressed sizes; excludes API traffic and runtime-only requests",
  initial: summary(initial),
  routes,
  deferredEntries: Object.entries(manifest)
    .filter(([, item]) => item.isDynamicEntry)
    .map(([key]) => key)
    .sort(),
};
mkdirSync(dirname(resolve(outputArg)), { recursive: true });
writeFileSync(outputArg, JSON.stringify(result, null, 2) + "\n");
console.log(
  "Consumer route performance",
  JSON.stringify({
    revision,
    initial: result.initial.javascript,
    routes: routes.length,
    largest: [...routes]
      .sort((a, b) => b.incremental.javascript.gzip - a.incremental.javascript.gzip)
      .slice(0, 5)
      .map((r) => ({ module: r.module, gzip: r.incremental.javascript.gzip })),
  }),
);
