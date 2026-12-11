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

export function checkHeaderProps(source, file, addViolation) {
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source).split(".").at(-1);
      if (headers.has(tag)) {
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
