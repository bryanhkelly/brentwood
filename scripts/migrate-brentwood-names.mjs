import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { LEGACY_NAMES, canonicalName } from "./component-names.mjs";

// Only bindings imported from Brentwood are migrated. Explicit local aliases,
// property keys, unrelated identifiers and all business/UI strings stay intact.
export function migrationEdits(source, checker) {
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
    if (!ts.isImportDeclaration(statement) || statement.moduleSpecifier.text !== "@becomuna/brentwood") continue;
    const bindings = statement.importClause?.namedBindings;
    if (!bindings) continue;
    if (ts.isNamespaceImport(bindings)) {
      namespaces.add(checker.getSymbolAtLocation(bindings.name));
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
        local.set(checker.getSymbolAtLocation(specifier.name), preferred);
        add(imported, preferred);
      }
    }
  }
  const visit = (node) => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isPropertyAccessExpression(node) && namespaces.has(checker.getSymbolAtLocation(node.expression))) {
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

const [checkoutArg, mode] = process.argv.slice(2);
if (!checkoutArg || !["--write", "--check"].includes(mode)) {
  throw new Error("Usage: node scripts/migrate-brentwood-names.mjs <checkout> --write|--check");
}
const checkout = resolve(checkoutArg);
const files = execFileSync("git", ["ls-files", "-z"], { cwd: checkout, encoding: "utf8" })
  .split("\0")
  .filter((file) => /\.[cm]?[jt]sx?$/.test(file))
  .filter((file) => readFileSync(resolve(checkout, file), "utf8").includes("@becomuna/brentwood"));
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
  const edits = migrationEdits(source, checker);
  if (!edits.length) continue;
  let content = source.text;
  for (const edit of edits) content = content.slice(0, edit.start) + edit.value + content.slice(edit.end);
  modified.push({ file, edits: edits.length });
  if (mode === "--write") writeFileSync(path, content);
}
console.log(JSON.stringify({ mode, aliases: Object.keys(LEGACY_NAMES).length, files: modified }, null, 2));
if (mode === "--check" && modified.length) process.exitCode = 1;
