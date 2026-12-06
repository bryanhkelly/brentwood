// Bundles small consumer entries against dist/ and checks their gzipped size, so an
// accidental heavy import or lost tree-shaking fails CI. Budgets carry ~20% headroom.
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "vite";

const dist = fileURLToPath(new URL("../dist/index.js", import.meta.url));

export const budgets = [
  { name: "Button only", code: "export { Button } from 'brentwood';", maxGzip: 16_000 },
  {
    name: "Core controls",
    code: "export { Button, Input, Select, Combobox, Multiselect, DropdownMenu, Popover, ContextTray, Modal, ToastRegion, NumberField, BrentwoodProvider } from 'brentwood';",
    // Includes the English default string table (about 2.5 kB gzip) that BrentwoodProvider supplies.
    maxGzip: 32_000,
  },
  { name: "Whole library", code: "export * from 'brentwood';", maxGzip: 100_000 },
];

async function gzipSize(code) {
  const dir = mkdtempSync(join(tmpdir(), "brentwood-size-"));
  try {
    const entry = join(dir, "entry.js");
    writeFileSync(entry, code);
    const result = await build({
      configFile: false,
      logLevel: "silent",
      resolve: { alias: { brentwood: dist } },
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
    console.log("CHUNKS", JSON.stringify([...chunks.values()].map(chunk => ({file:chunk.fileName, initial:seen.has(chunk.fileName), gzip:gzipSync(chunk.code,{level:9}).length, modules:Object.entries(chunk.modules).sort((a,b)=>b[1].renderedLength-a[1].renderedLength).slice(0,25).map(([id,m])=>[id,m.renderedLength])}))));
    return { initialGzip, lazyGzip };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let failed = false;
  const measurements = [];
  for (const budget of budgets) {
    const { initialGzip: size, lazyGzip } = await gzipSize(budget.code);
    const ok = size <= budget.maxGzip;
    failed ||= !ok;
    measurements.push({ name: budget.name, initialGzip: size, lazyGzip, limit: budget.maxGzip, passed: ok });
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
