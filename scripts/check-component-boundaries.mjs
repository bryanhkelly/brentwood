import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { layerOf } from "./catalog-classification.mjs";

const root = path.resolve("src");
const relative = (file) => path.relative(root, file).split(path.sep).join("/");
const layer = (file) =>
  file.startsWith("components/") ? layerOf(file.slice(11).replace(/\.tsx?$/, ""), "") : "shared";
const configFile = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
if (configFile.error) throw new Error("Cannot read tsconfig");
const options = ts.parseJsonConfigFileContent(configFile.config, ts.sys, process.cwd()).options;
const files = readdirSync(root, { recursive: true })
  .map(String)
  .filter(
    (file) =>
      /\.tsx?$/.test(file) &&
      !/\.stories\.tsx$/.test(file) &&
      /^(components|lib)\//.test(file.split(path.sep).join("/")),
  );
const graph = new Map();
const edges = [];
const violations = [];
const addViolation = (from, to, reason) => violations.push({ from, to, reason });
const barrel = new Set(["index.ts", "package-entry.ts"]);
const allowed = {
  shared: new Set(["shared"]),
  core: new Set(["shared", "core"]),
  pattern: new Set(["shared", "core", "pattern"]),
  domain: new Set(["shared", "core", "pattern", "domain"]),
  analytics: new Set(["shared", "core", "pattern", "analytics"]),
};
for (const file of files) {
  const full = path.join(root, file);
  const from = relative(full);
  const source = ts.createSourceFile(full, readFileSync(full, "utf8"), ts.ScriptTarget.Latest, true);
  const references = [];
  const visit = (node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier && ts.isStringLiteralLike(node.moduleSpecifier)) {
        const clause = node.importClause;
        const named = clause?.namedBindings;
        const typeOnly =
          node.isTypeOnly ||
          clause?.isTypeOnly ||
          (!clause?.name &&
            named &&
            ts.isNamedImports(named) &&
            named.elements.length > 0 &&
            named.elements.every((item) => item.isTypeOnly)) ||
          (node.exportClause &&
            ts.isNamedExports(node.exportClause) &&
            node.exportClause.elements.length > 0 &&
            node.exportClause.elements.every((item) => item.isTypeOnly));
        references.push({ specifier: node.moduleSpecifier.text, kind: typeOnly ? "type" : "static" });
      }
    } else if (
      ts.isImportTypeNode(node) &&
      ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteralLike(node.argument.literal)
    ) {
      references.push({ specifier: node.argument.literal.text, kind: "type" });
    } else if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text === "require"))
    ) {
      const arg = node.arguments[0];
      if (!arg || !ts.isStringLiteralLike(arg))
        addViolation(from, "<computed>", "Computed module import prevents architecture verification");
      else
        references.push({
          specifier: arg.text,
          kind: node.expression.kind === ts.SyntaxKind.ImportKeyword ? "dynamic" : "static",
        });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  for (const { specifier, kind } of references) {
    if (specifier === "@becomuna/brentwood" || specifier.startsWith("@becomuna/brentwood/")) {
      addViolation(from, specifier, "Internal source cannot import the public package or private package paths");
      continue;
    }
    const resolved = ts.resolveModuleName(specifier, full, options, ts.sys).resolvedModule?.resolvedFileName;
    if (!resolved) {
      if (specifier.startsWith(".")) addViolation(from, specifier, "Unresolved internal import");
      continue;
    }
    if (!path.resolve(resolved).startsWith(root + path.sep)) continue;
    const to = relative(path.resolve(resolved));
    if (barrel.has(to)) {
      addViolation(from, to, "Internal source cannot import the public barrel");
      continue;
    }
    if (!/^(components|lib)\//.test(to)) {
      addViolation(from, to, "Production components cannot depend on stories, tests or application internals");
      continue;
    }
    const edge = { from, to, layer: layer(from), targetLayer: layer(to), kind };
    edges.push(edge);
    if (kind !== "type") {
      const list = graph.get(from) ?? [];
      list.push(to);
      graph.set(from, list);
    }
    if (!allowed[edge.layer]?.has(edge.targetLayer))
      addViolation(from, to, "Forbidden " + edge.layer + " -> " + edge.targetLayer + " dependency (" + kind + ")");
  }
}
const visited = new Set();
const active = new Set();
const stack = [];
const cycles = [];
function visitGraph(node) {
  if (active.has(node)) {
    const cycle = [...stack.slice(stack.indexOf(node)), node];
    cycles.push(cycle);
    addViolation(node, cycle.join(" -> "), "Runtime dependency cycle");
    return;
  }
  if (visited.has(node)) return;
  active.add(node);
  stack.push(node);
  for (const next of graph.get(node) ?? []) visitGraph(next);
  stack.pop();
  active.delete(node);
  visited.add(node);
}
for (const node of graph.keys()) visitGraph(node);
for (const node of graph.keys()) {
  const seen = new Set([node]);
  const queue = [...(graph.get(node) ?? [])].map((to) => [node, to]);
  for (const route of queue) {
    const to = route.at(-1);
    if (seen.has(to)) continue;
    seen.add(to);
    if (route.length > 2 && !allowed[layer(node)]?.has(layer(to)))
      addViolation(node, route.join(" -> "), "Forbidden transitive dependency");
    for (const next of graph.get(to) ?? []) if (!seen.has(next)) queue.push([...route, next]);
  }
}
// Ordinary card presentation has a single owner. Semantic adapters must not override it.
const referenceRoot = path.resolve("apps/reference");
const canonicalCards = new Set(["EntityCard", "PersonCard", "CardCollection"]);
const forbiddenCardProps = new Set(["className", "style", "presentation", "density", "coverPresentation"]);
for (const entry of readdirSync(referenceRoot, { recursive: true }).map(String)) {
  if (!/\.tsx$/.test(entry) || entry.split(path.sep).some((part) => ["dist", "node_modules"].includes(part))) continue;
  const full = path.join(referenceRoot, entry);
  const source = ts.createSourceFile(full, readFileSync(full, "utf8"), ts.ScriptTarget.Latest, true);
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
    if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression) || ts.isSatisfiesExpression(expression))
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
  function checkCards(node) {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && isCard(node.tagName)) {
      const name = node.tagName.getText(source);
      for (const attribute of node.attributes.properties) {
        if (ts.isJsxAttribute(attribute) && forbiddenCardProps.has(attribute.name.getText(source))) {
          addViolation("apps/reference/" + entry, name, "Card presentation override");
        }
        if (ts.isJsxSpreadAttribute(attribute)) {
          for (const key of new Set(spreadKeys(attribute.expression))) {
            if (forbiddenCardProps.has(key))
              addViolation("apps/reference/" + entry, name, "Card presentation override via spread: " + key);
          }
        }
      }
    }
    ts.forEachChild(node, checkCards);
  }
  checkCards(source);
}
// Inventory named card implementations, including non-exported helpers.
const cardInventory = [];
const cardCandidates = [];
const cardOwners = new Set(["EntityCard", "CredentialCard", "SelectionCard", "MetricCardLayout", "DashboardMediaTile"]);
const cardDelegates = new Set([...cardOwners, "PersonCard", "MetricCard", "OperationalMetricCard"]);
for (const base of [root, referenceRoot]) {
  for (const entry of readdirSync(base, { recursive: true }).map(String)) {
    if (!/\.tsx$/.test(entry) || /\.stories\.tsx$/.test(entry)) continue;
    if (entry.split(path.sep).some((part) => ["dist", "node_modules", "fixtures", ".wrangler"].includes(part)))
      continue;
    if (base === root && !entry.startsWith("components" + path.sep)) continue;
    const full = path.join(base, entry);
    const source = ts.createSourceFile(full, readFileSync(full, "utf8"), ts.ScriptTarget.Latest, true);
    function inspect(node) {
      const declarationBody = ts.isFunctionDeclaration(node)
        ? node.body
        : ts.isVariableDeclaration(node) &&
            node.initializer &&
            (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))
          ? node.initializer.body
          : undefined;
      if (declarationBody && node.name && ts.isIdentifier(node.name) && /(?:Card|MediaTile)$/.test(node.name.text)) {
        const name = node.name.text;
        const body = declarationBody.getText(source);
        const shared = cardOwners.has(name)
          ? /\bcardSurfaceClass\s*\(/.test(body)
          : [...cardDelegates].some((delegate) => new RegExp("<" + delegate + "\\b").test(body));
        const file = path.relative(process.cwd(), full).split(path.sep).join("/");
        cardInventory.push({ file, name, shared });
        if (!shared) addViolation(file, name, "Named card lacks canonical presentation delegation");
      }
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(source);
        const attributes = node.attributes.properties.filter(ts.isJsxAttribute);
        const classes = attributes.find((attribute) => attribute.name.getText(source) === "className");
        const classText = classes?.initializer?.getText(source) ?? "";
        const panelTone = attributes.some(
          (attribute) =>
            attribute.name.getText(source) === "tone" && attribute.initializer?.getText(source) === '"panel"',
        );
        if ((/\bborder\b/.test(classText) && /\bbg-card\b/.test(classText)) || (tag === "Surface" && panelTone)) {
          const file = path.relative(process.cwd(), full).split(path.sep).join("/");
          const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
          cardCandidates.push({ file, line, tag, reason: "Review card-like surface; panels may be legitimate" });
        }
      }
      ts.forEachChild(node, inspect);
    }
    inspect(source);
  }
}
mkdirSync("artifacts", { recursive: true });
writeFileSync("artifacts/card-conformance.json", JSON.stringify(cardInventory, null, 2) + "\n");
writeFileSync("artifacts/card-surface-candidates.json", JSON.stringify(cardCandidates, null, 2) + "\n");
writeFileSync("artifacts/component-boundaries.json", JSON.stringify({ edges, cycles, violations }, null, 2) + "\n");
console.log(
  "Component dependency edges:",
  edges.length,
  "runtime cycles:",
  cycles.length,
  "violations:",
  violations.length,
);
if (violations.length) {
  console.error(JSON.stringify(violations, null, 2));
  process.exitCode = 1;
}
