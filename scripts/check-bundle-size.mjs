// Bundles small consumer entries against dist/ and checks their gzipped size, so an
// accidental heavy import or lost tree-shaking fails CI. Budgets carry ~20% headroom.
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "vite";

const dist = fileURLToPath(new URL("../dist/index.js", import.meta.url));
const entry = (name) => fileURLToPath(new URL("../dist/entries/" + name + ".js", import.meta.url));
const aliases = [
  { find: /^brentwood$/, replacement: dist },
  ...["core", "patterns", "pages", "domain", "analytics"].map((name) => ({
    find: "brentwood/" + name,
    replacement: entry(name),
  })),
];

export const budgets = [
  { name: "Button only", code: "export { Button } from 'brentwood';", maxGzip: 16_000 },
  {
    name: "Core controls",
    code: "export { Button, Input, Select, Combobox, MultiSelect, DropdownMenu, Popover, Drawer, Modal, ToastRegion, NumberField, BrentwoodProvider } from 'brentwood';",
    // Includes provider and controls; a full dictionary import should not be needed.
    // Measured 23.1 kB once core strings were split from the pattern dictionary.
    maxGzip: 28_000,
  },
  { name: "Whole library", code: "export * from 'brentwood';", maxGzip: 150_000 },
  // One entry per layer (docs/COMPONENT-API-STANDARD.md), each ~5% above its first measurement
  // (2026-12-10: core 47.0, patterns 151.9, domain 64.6, analytics 59.8 kB) so growth is caught early.
  // The whole-library limit above is unchanged.
  { name: "Core entry", code: "export * from 'brentwood/core';", maxGzip: 49_500 },
  { name: "Patterns entry", code: "export * from 'brentwood/patterns';", maxGzip: 160_000 },
  { name: "Domain entry", code: "export * from 'brentwood/domain';", maxGzip: 68_000 },
  { name: "Analytics entry", code: "export * from 'brentwood/analytics';", maxGzip: 63_000 },
  // Pages (2026-12-30), each ~5% above its first measurement. No route downloads the whole pages entry,
  // so that limit only guards against growth; the named pages measure what one route's page export costs.
  // They are the largest page and four everyday ones (measured 66.5, 62.3, 59.7, 50.8 and 46.6 kB).
  { name: "Pages entry", code: "export * from 'brentwood/pages';", maxGzip: 301_000 },
  ...[
    ["LearnerClassPage", 70_000],
    ["CalendarPage", 65_500],
    ["MessagesPage", 62_700],
    ["LearnerDashboardPage", 53_300],
    ["TeachingDashboardPage", 49_000],
  ].map(([page, maxGzip]) => ({ name: page, code: `export { ${page} } from 'brentwood/pages';`, maxGzip })),
];

async function gzipSize(code) {
  const dir = mkdtempSync(join(tmpdir(), "brentwood-size-"));
  try {
    const entry = join(dir, "entry.js");
    writeFileSync(entry, code);
    const result = await build({
      configFile: false,
      logLevel: "silent",
      resolve: { alias: aliases },
      build: {
        write: false,
        minify: true,
        lib: { entry, formats: ["es"], fileName: "entry" },
        rollupOptions: { external: [/^react(-dom)?(\/.*)?$/] },
      },
    });
    const outputs = (Array.isArray(result) ? result : [result]).flatMap((r) => r.output);
    // Only the initial chunk counts; lazily loaded chunks (chart plotting) are excluded.
    const initial = outputs.find((o) => o.type === "chunk" && o.isEntry);
    if (!initial || initial.type !== "chunk") throw new Error("Missing consumer entry chunk");
    const chunks = new Map(outputs.filter((o) => o.type === "chunk").map((o) => [o.fileName, o]));
    const seen = new Set();
    function staticSize(chunk) {
      if (seen.has(chunk.fileName)) return 0;
      seen.add(chunk.fileName);
      return (
        gzipSync(chunk.code, { level: 9 }).length +
        chunk.imports.reduce((sum, name) => sum + (chunks.has(name) ? staticSize(chunks.get(name)) : 0), 0)
      );
    }
    const initialGzip = staticSize(initial);
    const lazyGzip = [...chunks.values()]
      .filter((chunk) => !seen.has(chunk.fileName))
      .reduce((sum, chunk) => sum + gzipSync(chunk.code, { level: 9 }).length, 0);
    const chunkInventory = [...chunks.values()].map((chunk) => ({
      file: chunk.fileName,
      initial: seen.has(chunk.fileName),
      gzipBytes: gzipSync(chunk.code, { level: 9 }).length,
      largestModules: Object.entries(chunk.modules)
        .sort(([, a], [, b]) => b.renderedLength - a.renderedLength)
        .slice(0, 20)
        .map(([id, module]) => ({ id: id.replaceAll(process.cwd(), "."), renderedBytes: module.renderedLength })),
    }));
    if (
      [...chunks.values()].some(
        (chunk) =>
          seen.has(chunk.fileName) &&
          Object.keys(chunk.modules).some((id) => /node_modules[\\/]recharts[\\/]/.test(id)),
      )
    )
      throw new Error("Chart runtime leaked into initial JavaScript");
    return { initialGzip, lazyGzip, chunkInventory };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let failed = false;
  const measurements = [];
  for (const budget of budgets) {
    const { initialGzip: size, lazyGzip, chunkInventory } = await gzipSize(budget.code);
    const ok = size <= budget.maxGzip;
    failed ||= !ok;
    measurements.push({
      name: budget.name,
      initialGzip: size,
      lazyGzip,
      limit: budget.maxGzip,
      passed: ok,
      headroom: budget.maxGzip - size,
      chunkInventory,
    });
    if (ok && size >= budget.maxGzip * 0.95) {
      console.warn(`${budget.name}: less than 5% bundle headroom; optimize before raising the budget.`);
    }
    console.log(
      `${ok ? "✓" : "✗"} ${budget.name}: ${(size / 1000).toFixed(1)} kB gzip (budget ${budget.maxGzip / 1000} kB)`,
    );
  }
  const folder = dirname(dist);
  const assets = readdirSync(folder, { recursive: true })
    .map(String)
    .filter((file) => /\.(css|woff2)$/.test(file))
    .map((file) => {
      const bytes = readFileSync(join(folder, file));
      return { file, bytes: bytes.length, gzipBytes: gzipSync(bytes, { level: 9 }).length };
    });
  mkdirSync("artifacts", { recursive: true });
  writeFileSync("artifacts/bundle-size.json", JSON.stringify({ measurements, assets }, null, 2) + "\n");
  if (failed) process.exit(1);
}
