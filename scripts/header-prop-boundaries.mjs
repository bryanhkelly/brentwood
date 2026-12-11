import ts from "typescript";

// Page and entity headers own their typography, commands and presentation.
// Card classification and non-page labels are deliberately outside this rule.
const headers = new Set([
  "PageHeader",
  "RecordHeader",
  "WorkspaceShell",
  "DirectoryPage",
  "PeopleDirectoryPage",
  "ClassDirectoryPage",
  "OrganizationDirectoryPage",
  "DeploymentDirectoryPage",
  "PersonProfilePage",
]);

const privateAnatomy = new Map([
  ["data-header-actions", "src/components/workspace/header-foundation.tsx"],
  ["data-record-cover", "src/components/workspace/record-layout.tsx"],
  ["data-record-editorial", "src/components/workspace/record-layout.tsx"],
  ["data-record-brand-accent", "src/components/workspace/record-layout.tsx"],
  ["data-record-identity", "src/components/workspace/record-layout.tsx"],
]);

export function checkHeaderProps(source, file, addViolation) {
  const names = new Set(headers);
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    const bindings = statement.importClause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) {
      for (const item of bindings.elements) {
        if (headers.has((item.propertyName ?? item.name).text)) names.add(item.name.text);
      }
    }
  }
  let previousSize;
  do {
    previousSize = names.size;
    function collectAliases(node) {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
        const target = node.initializer.getText(source).split(".").at(-1);
        if (names.has(target)) names.add(node.name.text);
      }
      ts.forEachChild(node, collectAliases);
    }
    collectAliases(source);
  } while (previousSize !== names.size);
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source).split(".").at(-1);
      for (const prop of node.attributes.properties) {
        if (!ts.isJsxAttribute(prop)) continue;
        const name = prop.name.getText(source);
        const owner = privateAnatomy.get(name);
        if (owner && owner !== file) addViolation(file, tag, "Private header anatomy belongs to " + owner);
      }
      if (names.has(tag)) {
        for (const prop of node.attributes.properties) {
          if (!ts.isJsxAttribute(prop)) continue;
          if (prop.name.getText(source) === "eyebrow") {
            const line = source.getLineAndCharacterOfPosition(prop.getStart(source)).line + 1;
            addViolation(
              file,
              tag,
              "Obsolete header eyebrow at line " + line + "; use meaningful subtitle or metadata",
            );
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
