import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import { LEGACY_NAMES, canonicalName } from "./component-names.mjs";

// Only bindings imported from Brentwood are migrated. Explicit local aliases,
// property keys, unrelated identifiers and all business/UI strings stay intact.
export function migrationEdits(source, checker, internalRoot) {
  const ownsImport = (specifier) => {
    if (/^@becomuna\/brentwood(\/(core|patterns|domain|analytics))?$/.test(specifier ?? "")) return true;
    if (!internalRoot || !specifier?.startsWith(".")) return false;
    const destination = resolve(dirname(source.fileName), specifier).replace(/\\.[cm]?[jt]sx?$/, "");
    return (
      destination === resolve(internalRoot, "src/index") ||
      destination === resolve(internalRoot, "src/package-entry") ||
      destination.startsWith(resolve(internalRoot, "src/entries") + sep) ||
      destination.startsWith(resolve(internalRoot, "src/components") + sep)
    );
  };
  const edits = [];
  const local = new Map();
  const namespaces = new Set();
  const allNames = new Set();
  const collect = (node) => {
    if (ts.isIdentifier(node)) allNames.add(node.text);
    ts.forEachChild(node, collect);
  };
  collect(source);
  const add = (node, value) => edits.push({ start: node.getStart(source), end: node.end, value });
  for (const statement of source.statements) {
    if (ts.isExportDeclaration(statement) && ownsImport(statement.moduleSpecifier?.text)) {
      if (statement.exportClause && ts.isNamedExports(statement.exportClause)) {
        for (const specifier of statement.exportClause.elements) {
          const imported = specifier.propertyName ?? specifier.name;
          const preferred = canonicalName(imported.text);
          if (preferred !== imported.text) {
            add(imported, specifier.propertyName ? preferred : preferred + " as " + imported.text);
          }
        }
      }
      continue;
    }
    if (!ts.isImportDeclaration(statement) || !ownsImport(statement.moduleSpecifier.text)) continue;
    const bindings = statement.importClause?.namedBindings;
    if (!bindings) continue;
    if (ts.isNamespaceImport(bindings)) {
      const symbol = checker.getSymbolAtLocation(bindings.name);
      if (symbol) namespaces.add(symbol);
      continue;
    }
    if (!ts.isNamedImports(bindings)) continue;
    for (const specifier of bindings.elements) {
      const imported = specifier.propertyName ?? specifier.name;
      const preferred = canonicalName(imported.text);
      if (preferred === imported.text) continue;
      if (specifier.propertyName) {
        add(imported, preferred);
      } else if (allNames.has(preferred)) {
        add(imported, preferred + " as " + imported.text);
      } else {
        const symbol = checker.getSymbolAtLocation(specifier.name);
        if (!symbol) throw new Error("Unresolved Brentwood import: " + specifier.name.text);
        local.set(symbol, preferred);
        add(imported, preferred);
      }
    }
  }
  const visit = (node) => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isExportDeclaration(node) && node.moduleSpecifier) return;
    if (ts.isQualifiedName(node) && namespaces.has(checker.getSymbolAtLocation(node.left))) {
      const preferred = canonicalName(node.right.text);
      if (preferred !== node.right.text) add(node.right, preferred);
    } else if (ts.isPropertyAccessExpression(node) && namespaces.has(checker.getSymbolAtLocation(node.expression))) {
      const preferred = canonicalName(node.name.text);
      if (preferred !== node.name.text) add(node.name, preferred);
    } else if (ts.isElementAccessExpression(node) && ts.isStringLiteral(node.argumentExpression)) {
      if (namespaces.has(checker.getSymbolAtLocation(node.expression))) {
        const preferred = canonicalName(node.argumentExpression.text);
        if (preferred !== node.argumentExpression.text) add(node.argumentExpression, JSON.stringify(preferred));
      }
    } else if (ts.isShorthandPropertyAssignment(node)) {
      const preferred = local.get(checker.getShorthandAssignmentValueSymbol(node));
      if (preferred) add(node.name, node.name.text + ": " + preferred);
      return;
    } else if (ts.isExportSpecifier(node)) {
      const preferred = local.get(checker.getExportSpecifierLocalTargetSymbol(node));
      if (preferred) {
        if (node.propertyName) add(node.propertyName, preferred);
        else add(node.name, preferred + " as " + node.name.text);
      }
      return;
    } else if (ts.isIdentifier(node)) {
      const preferred = local.get(checker.getSymbolAtLocation(node));
      if (preferred) add(node, preferred);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return edits.sort((a, b) => b.start - a.start);
}

export function migrateSource(source, checker, internalRoot) {
  const edits = migrationEdits(source, checker, internalRoot);
  let content = source.text;
  for (const edit of edits) content = content.slice(0, edit.start) + edit.value + content.slice(edit.end);
  return { content, edits: edits.length };
}

function main() {
  const [checkoutArg, mode, scope] = process.argv.slice(2);
  if (!checkoutArg || !["--write", "--check"].includes(mode)) {
    throw new Error("Usage: node scripts/migrate-brentwood-names.mjs <checkout> --write|--check [--internal]");
  }
  const checkout = resolve(checkoutArg);
  const internalRoot = scope === "--internal" ? checkout : undefined;
  const files = execFileSync("git", ["ls-files", "-z"], { cwd: checkout, encoding: "utf8" })
    .split("\0")
    .filter((file) => /\.[cm]?[jt]sx?$/.test(file))
    .filter((file) => {
      // Public barrels and layer entry points export the deprecated aliases deliberately.
      if (internalRoot)
        return (
          /^(src|tests)\//.test(file) &&
          !["src/index.ts", "src/package-entry.ts"].includes(file) &&
          !file.startsWith("src/entries/")
        );
      return readFileSync(resolve(checkout, file), "utf8").includes("@becomuna/brentwood");
    });
  const program = ts.createProgram(
    files.map((file) => resolve(checkout, file)),
    { allowJs: true, noResolve: true, noLib: true, jsx: ts.JsxEmit.Preserve },
  );
  const checker = program.getTypeChecker();
  const modified = [];
  for (const file of files) {
    const path = resolve(checkout, file);
    const source = program.getSourceFile(path);
    if (!source) continue;
    const { content, edits } = migrateSource(source, checker, internalRoot);
    if (!edits) continue;
    modified.push({ file, edits });
    if (mode === "--write") writeFileSync(path, content);
  }
  console.log(JSON.stringify({ mode, aliases: Object.keys(LEGACY_NAMES).length, files: modified }, null, 2));
  if (mode === "--check" && modified.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
