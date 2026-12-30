import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";

const root = "@becomuna/brentwood";
const pages = root + "/pages";

/** Only existing exports that actually changed from a layer to /pages may move.
 * An added export or a removed/renamed export is not a layer migration. */
export function pageEntryMoves(approved, candidate) {
  const after = new Map(candidate.exports.map((entry) => [entry.kind + ":" + entry.name, entry.entryPoint]));
  const result = new Map();
  for (const entry of approved.exports) {
    if (
      [root + "/core", root + "/patterns", root + "/domain", root + "/analytics"].includes(entry.entryPoint) &&
      after.get(entry.kind + ":" + entry.name) === pages
    ) {
      if (result.has(entry.name) && result.get(entry.name) !== entry.entryPoint)
        throw new Error("Ambiguous previous ownership of " + entry.name);
      result.set(entry.name, entry.entryPoint);
    }
  }
  return result;
}

/** Keep the imported name, local alias and type-only status. Rewrite only named
 * imports from the previously valid owner or root, never business text or a
 * same-named import from another library. */
export function migratePageImports(file, text, moves) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const edits = [];
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    const clause = statement.importClause;
    const bindings = clause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    const specifier = statement.moduleSpecifier.text;
    const moved = bindings.elements.filter((element) => {
      const old = moves.get((element.propertyName ?? element.name).text);
      return old && (specifier === old || specifier === root);
    });
    if (!moved.length) continue;
    // Default imports should never appear on these named-only public entries.
    // Do not silently discard attributes or unsupported import shapes.
    if (clause.name || statement.attributes)
      throw new Error("Unsupported mixed default/attributed Brentwood import in " + file);
    const quote = statement.moduleSpecifier.getText(source)[0];
    const newSpecifier = quote + pages + quote;
    if (moved.length === bindings.elements.length) {
      edits.push({
        start: statement.moduleSpecifier.getStart(source),
        end: statement.moduleSpecifier.end,
        value: newSpecifier,
      });
      continue;
    }
    const remaining = bindings.elements.filter((element) => !moved.includes(element));
    const declaration = (elements, module) =>
      "import " +
      (clause.isTypeOnly ? "type " : "") +
      "{ " +
      elements.map((element) => element.getText(source)).join(", ") +
      " } from " +
      module +
      ";";
    // Never drop comments inside a mixed import. Require explicit review if
    // its syntax cannot be safely reconstructed in this narrow migration.
    if (/\/\*|\/\//.test(bindings.getText(source)))
      throw new Error("Review commented mixed Brentwood import in " + file);
    edits.push({
      start: statement.getStart(source),
      end: statement.end,
      value:
        declaration(remaining, statement.moduleSpecifier.getText(source)) + "\n" + declaration(moved, newSpecifier),
    });
  }
  let content = text;
  for (const edit of edits.reverse()) content = content.slice(0, edit.start) + edit.value + content.slice(edit.end);
  return { content, edits: edits.length };
}

export function migratePageEntryImports(checkout, moves, write = false) {
  const files = execFileSync("git", ["ls-files", "-z"], { cwd: checkout, encoding: "utf8" })
    .split("\0")
    .filter((file) => /\.[cm]?[jt]sx?$/.test(file));
  const modified = [];
  for (const file of files) {
    const path = resolve(checkout, file);
    const text = readFileSync(path, "utf8");
    if (!text.includes(root)) continue;
    const { content, edits } = migratePageImports(file, text, moves);
    if (!edits) continue;
    modified.push({ file, edits });
    if (write) writeFileSync(path, content);
  }
  return modified;
}
