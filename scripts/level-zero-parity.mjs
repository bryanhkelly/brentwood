import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export function compareLevelZero(baseline, catalog) {
  const expected = new Set(baseline.routeFiles.map((route) => route.path));
  const entries = catalog.legacyRoutes;
  if (!Array.isArray(entries)) throw new Error("Canonical catalog has no legacyRoutes");
  const seen = new Set();
  const duplicates = [];
  const unexpected = [];
  const unresolved = [];
  const pageIds = new Set(catalog.pages.map((page) => page.id));
  const unknownPageIds = [];
  for (const entry of entries) {
    if (seen.has(entry.path)) duplicates.push(entry.path);
    seen.add(entry.path);
    if (!expected.has(entry.path)) unexpected.push(entry.path);
    if (!entry.disposition || /review|candidate|pending|unresolved/i.test(entry.disposition)) {
      unresolved.push(entry.path);
    }
    for (const id of entry.pageIds ?? []) {
      if (!pageIds.has(id)) unknownPageIds.push({ path: entry.path, id });
    }
  }
  return {
    expected: expected.size,
    mapped: [...expected].filter((path) => seen.has(path)).length,
    missing: [...expected].filter((path) => !seen.has(path)),
    unexpected,
    duplicates,
    unknownPageIds,
    unresolved,
    acceptedPages: catalog.pages.filter((page) => page.acceptance === "verified").length,
    totalPages: catalog.pages.length,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const baseline = JSON.parse(readFileSync(new URL("../docs/level-0/can-os-routes.json", import.meta.url), "utf8"));
  const catalog = JSON.parse(readFileSync(process.argv[2] ?? "docs/product/page-catalog.json", "utf8"));
  const report = compareLevelZero(baseline, catalog);
  console.log(JSON.stringify(report, null, 2));
  if (report.missing.length || report.unexpected.length || report.duplicates.length || report.unknownPageIds.length) {
    process.exitCode = 1;
  }
}
