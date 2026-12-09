import ts from "typescript";

const canonicalCards = new Set(["EntityCard", "PersonCard", "CardCollection", "SelectionCard", "DashboardMediaTile"]);
const forbiddenCardProps = new Set([
  "className",
  "style",
  "presentation",
  "density",
  "coverPresentation",
  "renderLink",
]);

/** Inspect statically resolvable card aliases and forbidden presentation props. */
export function checkCardProps(source, file, addViolation, addCandidate = () => {}) {
  const cardNames = new Set(canonicalCards);
  const namespaces = new Set();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    const bindings = statement.importClause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) {
      for (const item of bindings.elements) {
        if (canonicalCards.has((item.propertyName ?? item.name).text)) cardNames.add(item.name.text);
      }
    }
    if (bindings && ts.isNamespaceImport(bindings)) namespaces.add(bindings.name.text);
  }
  function isCard(expression) {
    return (
      (ts.isIdentifier(expression) && cardNames.has(expression.text)) ||
      (ts.isPropertyAccessExpression(expression) &&
        namespaces.has(expression.expression.getText(source)) &&
        canonicalCards.has(expression.name.text))
    );
  }
  // Resolve local aliases to a fixed point, including chains declared out of order.
  let previousSize;
  do {
    previousSize = cardNames.size;
    function collectAliases(node) {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && isCard(node.initializer))
        cardNames.add(node.name.text);
      ts.forEachChild(node, collectAliases);
    }
    collectAliases(source);
  } while (previousSize !== cardNames.size);
  // Resolve object literals and local bindings conservatively. Unknown spreads remain review candidates.
  const propBindings = new Map();
  function collectProps(node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer)
      propBindings.set(node.name.text, node.initializer);
    ts.forEachChild(node, collectProps);
  }
  collectProps(source);
  function spreadKeys(expression, seen = new Set()) {
    if (seen.has(expression)) return [];
    seen.add(expression);
    if (
      ts.isParenthesizedExpression(expression) ||
      ts.isAsExpression(expression) ||
      ts.isSatisfiesExpression(expression)
    )
      return spreadKeys(expression.expression, seen);
    if (ts.isIdentifier(expression) && propBindings.has(expression.text))
      return spreadKeys(propBindings.get(expression.text), seen);
    if (ts.isConditionalExpression(expression))
      return [...spreadKeys(expression.whenTrue, seen), ...spreadKeys(expression.whenFalse, seen)];
    if (!ts.isObjectLiteralExpression(expression)) return [null];
    return expression.properties.flatMap((property) => {
      if (ts.isSpreadAssignment(property)) return spreadKeys(property.expression, seen);
      const key = property.name;
      if (!key) return [];
      if (ts.isIdentifier(key) || ts.isStringLiteralLike(key)) return [key.text];
      if (ts.isComputedPropertyName(key) && ts.isStringLiteralLike(key.expression)) return [key.expression.text];
      return [null];
    });
  }
  function checkCards(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      if (file !== "src/components/workspace/record-layout.tsx") {
        for (const attribute of node.attributes.properties) {
          if (
            ts.isJsxAttribute(attribute) &&
            ["data-card-collection", "data-card-arrangement"].includes(attribute.name.getText(source))
          )
            addViolation(file, node.tagName.getText(source), "Card collection geometry belongs to CardCollection");
        }
      }
    }
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && isCard(node.tagName)) {
      const name = node.tagName.getText(source);
      for (const attribute of node.attributes.properties) {
        if (ts.isJsxAttribute(attribute) && forbiddenCardProps.has(attribute.name.getText(source))) {
          addViolation(file, name, "Card presentation override");
        }
        if (ts.isJsxSpreadAttribute(attribute)) {
          for (const key of new Set(spreadKeys(attribute.expression))) {
            if (forbiddenCardProps.has(key)) addViolation(file, name, "Card presentation override via spread: " + key);
            if (key === null) {
              const line = source.getLineAndCharacterOfPosition(attribute.getStart(source)).line + 1;
              addCandidate({ file, line, tag: name, reason: "Unresolved card prop spread requires review" });
            }
          }
        }
      }
    }
    ts.forEachChild(node, checkCards);
  }
  checkCards(source);
}
