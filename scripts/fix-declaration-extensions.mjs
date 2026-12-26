// Rewrites extensionless relative specifiers in emitted declarations to explicit
// ".js" paths so consumers using moduleResolution "node16"/"nodenext" resolve them.
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const specifier = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}\/[^"']*)\2/g;

export function rewriteSpecifiers(source, resolveTarget) {
  return source.replace(specifier, (match, lead, quote, path) => {
    if (/\.(js|mjs|cjs|json|css)$/.test(path)) return match;
    return lead + quote + resolveTarget(path) + quote;
  });
}

function declarationFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return declarationFiles(path);
    return path.endsWith(".d.ts") ? [path] : [];
  });
}

export function fixDeclarations(root) {
  let changed = 0;
  for (const file of declarationFiles(root)) {
    const source = readFileSync(file, "utf8");
    const next = rewriteSpecifiers(source, (path) => {
      const base = resolve(dirname(file), path);
      if (existsSync(base + ".d.ts")) return path + ".js";
      if (existsSync(join(base, "index.d.ts"))) return path + "/index.js";
      throw new Error(`Cannot resolve ${path} from ${file}`);
    });
    if (next !== source) {
      writeFileSync(file, next);
      changed += 1;
    }
  }
  return changed;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL("../dist", import.meta.url));
  const published = join(root, "package-entry.d.ts");
  if (existsSync(published)) {
    writeFileSync(
      join(root, "index.d.ts"),
      readFileSync(published, "utf8").replace(/^import\s+["']\.\/library\.css["'];\n/, ""),
    );
    rmSync(published);
  }
  console.log(`Declaration specifiers rewritten in ${fixDeclarations(root)} files.`);
}
