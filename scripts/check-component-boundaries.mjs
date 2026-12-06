import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { layerOf } from "./catalog-classification.mjs";

const root = path.resolve("src/components");
const files = readdirSync(root, { recursive: true })
  .map(String)
  .filter((file) => /\.tsx?$/.test(file) && !/\.stories\.tsx$/.test(file));
const moduleName = (file) =>
  file
    .split(path.sep)
    .join("/")
    .replace(/\.tsx?$/, "");
const violations = [];
const edges = [];
for (const file of files) {
  const source = path.join(root, file);
  const from = moduleName(file);
  const layer = layerOf(from, "");
  const imports = ts.preProcessFile(readFileSync(source, "utf8"), true, true).importedFiles;
  for (const { fileName } of imports) {
    if (!fileName.startsWith(".")) continue;
    const resolved = path.resolve(path.dirname(source), fileName);
    const target = [resolved, resolved + ".ts", resolved + ".tsx", path.join(resolved, "index.ts")].find(
      (candidate) => existsSync(candidate) && /\.tsx?$/.test(candidate),
    );
    if (!target) continue;
    if (target === path.resolve("src/index.ts") || target === path.resolve("src/package-entry.ts")) {
      violations.push({ from, to: fileName, reason: "Internal modules must not import the public barrel" });
    }
    if (!target.startsWith(root + path.sep)) continue;
    const to = moduleName(path.relative(root, target));
    const targetLayer = layerOf(to, "");
    edges.push({ from, to, layer, targetLayer });
    if (layer === "core" && ["domain", "analytics"].includes(targetLayer)) {
      violations.push({ from, to, reason: "Core cannot depend on business or intelligence components" });
    }
  }
}
mkdirSync("artifacts", { recursive: true });
writeFileSync("artifacts/component-boundaries.json", JSON.stringify({ edges, violations }, null, 2) + "\n");
console.log("Component dependency edges:", edges.length, "violations:", violations.length);
if (violations.length) {
  console.error(JSON.stringify(violations, null, 2));
  process.exitCode = 1;
}
