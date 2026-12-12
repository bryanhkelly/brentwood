import ts from "typescript";

const forbiddenProps = new Map([
  ["QueryState", new Set(["restricted", "loading", "error", "isEmpty", "retained"])],
  ["DirectoryTable", new Set(["restricted", "loading", "error"])],
  ["EmptyState", new Set(["className"])],
  ["Skeleton", new Set(["className"])],
]);
const canonicalSkeleton = "src/components/ui/skeleton.tsx";

/** Enforce the single async-state JSX contract; rendered semantics still require browser evidence. */
export function checkAsyncStateProps(source, file, addViolation) {
  const componentNames = new Map();
  const namespaces = new Set();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    const bindings = statement.importClause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) {
      for (const item of bindings.elements) {
        const imported = (item.propertyName ?? item.name).text;
        if (forbiddenProps.has(imported)) componentNames.set(item.name.text, imported);
      }
    }
    if (bindings && ts.isNamespaceImport(bindings)) namespaces.add(bindings.name.text);
  }
  function canonicalName(expression) {
    if (ts.isIdentifier(expression)) return componentNames.get(expression.text);
    if (ts.isPropertyAccessExpression(expression) && namespaces.has(expression.expression.getText(source)))
      return forbiddenProps.has(expression.name.text) ? expression.name.text : undefined;
    return undefined;
  }
  for (const name of forbiddenProps.keys()) componentNames.set(name, name);
  let previousSize;
  do {
    previousSize = componentNames.size;
    function collectAliases(node) {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
        const canonical = canonicalName(node.initializer);
        if (canonical) componentNames.set(node.name.text, canonical);
      }
      ts.forEachChild(node, collectAliases);
    }
    collectAliases(source);
  } while (previousSize !== componentNames.size);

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
    if (!ts.isObjectLiteralExpression(expression)) return [];
    return expression.properties.flatMap((property) => {
      if (ts.isSpreadAssignment(property)) return spreadKeys(property.expression, seen);
      const key = property.name;
      if (!key) return [];
      if (ts.isIdentifier(key) || ts.isStringLiteralLike(key)) return [key.text];
      if (ts.isComputedPropertyName(key) && ts.isStringLiteralLike(key.expression)) return [key.expression.text];
      return [];
    });
  }

  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const canonical = canonicalName(node.tagName);
      if (canonical) {
        const removed = forbiddenProps.get(canonical);
        for (const attribute of node.attributes.properties) {
          if (ts.isJsxAttribute(attribute) && removed.has(attribute.name.getText(source)))
            addViolation(file, canonical, "Removed async-state prop: " + attribute.name.getText(source));
          if (ts.isJsxSpreadAttribute(attribute)) {
            for (const key of new Set(spreadKeys(attribute.expression)))
              if (removed.has(key)) addViolation(file, canonical, "Removed async-state prop via spread: " + key);
          }
        }
      }
    }
    if (
      file !== canonicalSkeleton &&
      (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) &&
      node.getText(source).includes("animate-pulse")
    )
      addViolation(file, "Skeleton", "Use the canonical Skeleton instead of a one-off animate-pulse placeholder");
    ts.forEachChild(node, visit);
  }
  visit(source);
}
