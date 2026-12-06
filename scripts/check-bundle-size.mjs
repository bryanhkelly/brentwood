// Bundles small consumer entries against dist/ and checks their gzipped size, so an
// accidental heavy import or lost tree-shaking fails CI. Budgets carry ~20% headroom.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
    return gzipSync(initial.code, { level: 9 }).length;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let failed = false;
  for (const budget of budgets) {
    const size = await gzipSize(budget.code);
    const ok = size <= budget.maxGzip;
    failed ||= !ok;
    console.log(
      `${ok ? "✓" : "✗"} ${budget.name}: ${(size / 1000).toFixed(1)} kB gzip (budget ${budget.maxGzip / 1000} kB)`,
    );
  }
  if (failed) process.exit(1);
}
