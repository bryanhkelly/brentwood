import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

function resolveModule(fromFile, specifier) {
  const base = path.resolve(path.dirname(fromFile), specifier);
  for (const candidate of [base, base + ".ts", base + ".tsx", path.join(base, "index.ts")]) {
    if (existsSync(candidate) && !candidate.endsWith(path.sep)) return candidate;
  }
  throw new Error("Cannot resolve " + specifier + " from " + fromFile);
}

/** Module paths relative to src/components, including modules re-exported by page barrels. */
export function pageEntryModules(entry = "src/entries/pages.ts") {
  const modules = new Set();
  const seen = new Set();
  function walk(file) {
    if (seen.has(file)) return;
    seen.add(file);
    const text = readFileSync(file, "utf8");
    for (const [, specifier] of text.matchAll(/export\s+(?:type\s+)?(?:\*|\{[\s\S]*?\})\s+from\s+"([^"]+)"/g)) {
      if (!specifier.startsWith(".")) continue;
      const resolved = resolveModule(file, specifier);
      const relative = path.relative(path.resolve("src/components"), resolved).split(path.sep).join("/");
      if (relative.startsWith("..")) continue;
      modules.add(relative.replace(/\.tsx?$/, ""));
      if (/\/extracted\//.test(relative) || relative.startsWith("extracted/")) walk(resolved);
    }
  }
  walk(path.resolve(entry));
  return modules;
}
