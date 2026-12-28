import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { layerOf } from "./catalog-classification.mjs";
import { publicEntryOwners } from "./page-entry-modules.mjs";
import { checkCardProps } from "./card-prop-boundaries.mjs";
import { checkHeaderProps } from "./header-prop-boundaries.mjs";
import { checkFormPractices, FORM_PRACTICE_GAPS } from "./form-practice-boundaries.mjs";
import { checkSectionPractices, SECTION_PRACTICE_GAPS } from "./section-practice-boundaries.mjs";
import { checkNavigationPractices, NAVIGATION_PRACTICE_GAPS } from "./navigation-practice-boundaries.mjs";
import { checkDiscoveryPractices } from "./discovery-boundaries.mjs";
import { checkQuestionnaireDelegates, checkQuestionnairePractices } from "./questionnaire-boundaries.mjs";
import { checkAsyncStateProps } from "./async-state-boundaries.mjs";
import { checkOverlayOwners, checkOverlayPractices } from "./overlay-boundaries.mjs";
import { analyzeInternalConsolidation, checkInternalConsolidationPractices } from "./internal-consolidation.mjs";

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
// Layer entry points, in dependency order. Each exports only modules of its own layer.
export const entryPoints = { core: "core", pattern: "patterns", domain: "domain", analytics: "analytics" };

const barrel = new Set([
  "index.ts",
  "package-entry.ts",
  "entries/pages.ts",
  ...Object.values(entryPoints).map((name) => "entries/" + name + ".ts"),
]);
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
// Ordinary card presentation has a single owner, including library and story consumers.
const referenceRoot = path.resolve("apps/reference");
const cardInventory = [];
const cardCandidates = [];
const formGapCounts = new Map();
const sectionGapCounts = new Map();
const navigationGapCounts = new Map();
for (const base of [root, referenceRoot]) {
  for (const entry of readdirSync(base, { recursive: true }).map(String)) {
    if (
      !/\.tsx$/.test(entry) ||
      entry.split(path.sep).some((part) => ["dist", "node_modules", ".wrangler"].includes(part))
    )
      continue;
    const full = path.join(base, entry);
    const text = readFileSync(full, "utf8");
    const source = ts.createSourceFile(full, text, ts.ScriptTarget.Latest, true);
    const file = path.relative(process.cwd(), full).split(path.sep).join("/");
    checkQuestionnairePractices(source, file, addViolation);
    checkQuestionnaireDelegates(file, text, addViolation);
    checkCardProps(source, file, addViolation, (candidate) => cardCandidates.push(candidate));
    checkHeaderProps(source, file, addViolation);
    checkOverlayPractices(source, file, addViolation);
    if (!/\.stories\.tsx$/.test(file))
      checkFormPractices(source, file, addViolation, (gap) =>
        formGapCounts.set(gap, (formGapCounts.get(gap) ?? 0) + 1),
      );
    checkSectionPractices(source, file, addViolation, (gap) =>
      sectionGapCounts.set(gap, (sectionGapCounts.get(gap) ?? 0) + 1),
    );
    checkNavigationPractices(source, file, addViolation, (gap) =>
      navigationGapCounts.set(gap, (navigationGapCounts.get(gap) ?? 0) + 1),
    );
    checkAsyncStateProps(source, file, addViolation);
  }
}
for (const [file, expected] of NAVIGATION_PRACTICE_GAPS) {
  const actual = navigationGapCounts.get(file) ?? 0;
  if (actual !== expected)
    addViolation(
      file,
      "NAVIGATION_PRACTICE_GAPS",
      "Known navigation-practice gaps changed from " + expected + " to " + actual + "; update the shrink-only list.",
    );
}
for (const [file, expected] of SECTION_PRACTICE_GAPS) {
  const actual = sectionGapCounts.get(file) ?? 0;
  if (actual !== expected)
    addViolation(
      file,
      "SECTION_PRACTICE_GAPS",
      "Known section-practice gaps changed from " + expected + " to " + actual + "; update the shrink-only list.",
    );
}
for (const [file, expected] of FORM_PRACTICE_GAPS) {
  const actual = formGapCounts.get(file) ?? 0;
  if (actual !== expected)
    addViolation(
      file,
      "FORM_PRACTICE_GAPS",
      "Known form-practice gaps changed from " + expected + " to " + actual + "; update the shrink-only list.",
    );
}
// Inventory named card implementations, including non-exported helpers.
const cardOwners = new Set(["EntityCard", "CredentialCard", "SelectionCard", "MetricCardLayout", "DashboardMediaTile"]);
const cardDelegates = new Set([
  ...cardOwners,
  "PersonCard",
  "MetricCard",
  "OperationalMetricCard",
  "CurriculumCard",
  "ProgramCard",
  "OpportunityCard",
]);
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
      if (
        declarationBody &&
        node.name &&
        ts.isIdentifier(node.name) &&
        /(?:Card|CardLayout|MediaTile)$/.test(node.name.text)
      ) {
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
// Discovery and editorial presentation have one canonical owner in library and reference consumers.
for (const base of [root, referenceRoot]) {
  for (const entry of readdirSync(base, { recursive: true }).map(String)) {
    if (!/\.tsx?$/.test(entry)) continue;
    if (entry.split(path.sep).some((part) => ["dist", "node_modules", ".wrangler"].includes(part))) continue;
    const full = path.join(base, entry);
    const file = path.relative(process.cwd(), full).split(path.sep).join("/");
    const source = ts.createSourceFile(full, readFileSync(full, "utf8"), ts.ScriptTarget.Latest, true);
    checkDiscoveryPractices(source, file, addViolation);
    checkInternalConsolidationPractices(source, file, addViolation);
  }
}
checkOverlayOwners((file) => readFileSync(file, "utf8"), addViolation);
const consumerExample = "scripts/consumer-example.tsx";
checkOverlayPractices(
  ts.createSourceFile(consumerExample, readFileSync(consumerExample, "utf8"), ts.ScriptTarget.Latest, true),
  consumerExample,
  addViolation,
);
for (const [entryLayer, name] of Object.entries(entryPoints)) {
  const entry = "entries/" + name + ".ts";
  const text = readFileSync(path.join(root, entry), "utf8");
  for (const [, specifier] of text.matchAll(/export\s+(?:type\s+)?(?:\*|\{[\s\S]*?\})\s+from\s+"([^"]+)"/g)) {
    const target = relative(path.resolve(root, "entries", specifier)) + ".ts";
    if (layer(target) !== entryLayer)
      addViolation(entry, target, "The " + name + " entry point exports a module from the " + layer(target) + " layer");
  }
}
{
  const entry = "entries/pages.ts";
  const text = readFileSync(path.join(root, entry), "utf8");
  const catalog = JSON.parse(readFileSync("docs/product/page-catalog.json", "utf8"));
  const canonicalSources = new Set(
    catalog.pages.filter((page) => page.productionExport).map((page) => page.productionSource?.replace(/\.tsx?$/, "")),
  );
  for (const [, specifier] of text.matchAll(/export\s+(?:type\s+)?(?:\*|\{[\s\S]*?\})\s+from\s+"([^"]+)"/g)) {
    const target = relative(path.resolve(root, "entries", specifier)) + ".ts";
    if (layer(target) !== "pattern" && !canonicalSources.has("src/" + target.replace(/\.tsx?$/, "")))
      addViolation(entry, target, "Pages may only re-export pattern compositions or catalogued domain/analytics pages");
  }
  try {
    const program = ts.createProgram([path.join(root, "index.ts")], options);
    const owners = publicEntryOwners(program, program.getTypeChecker());
    for (const page of catalog.pages) {
      if (page.productionExport && owners.get(page.productionExport) !== "pages")
        addViolation(entry, page.productionExport, "Canonical page must ship exclusively from /pages");
    }
  } catch (error) {
    addViolation(entry, entry, String(error));
  }
}
const aggregate = readFileSync(path.join(root, "index.ts"), "utf8");
for (const name of [...Object.values(entryPoints), "pages"])
  if (!aggregate.includes('"./entries/' + name + '"'))
    addViolation(
      "index.ts",
      "entries/" + name + ".ts",
      "The in-repo aggregate must re-export every published entry point",
    );
const publishedRoot = readFileSync(path.join(root, "package-entry.ts"), "utf8");
for (const name of Object.values(entryPoints))
  if (!publishedRoot.includes('"./entries/' + name + '"'))
    addViolation(
      "package-entry.ts",
      "entries/" + name + ".ts",
      "The published root must re-export every layer entry point",
    );
if (publishedRoot.includes('"./entries/pages"') || publishedRoot.includes('"./index"'))
  addViolation("package-entry.ts", "entries/pages.ts", "The published root must not re-export page compositions");
mkdirSync("artifacts", { recursive: true });
writeFileSync("artifacts/card-conformance.json", JSON.stringify(cardInventory, null, 2) + "\n");
writeFileSync("artifacts/card-surface-candidates.json", JSON.stringify(cardCandidates, null, 2) + "\n");
writeFileSync("artifacts/component-boundaries.json", JSON.stringify({ edges, cycles, violations }, null, 2) + "\n");
const internalConsolidation = analyzeInternalConsolidation({ sourceRoot: root, edges, options });
internalConsolidation.totals.circularDependencies = cycles.length;
internalConsolidation.totals.prohibitedDependencyEdges = violations.length;
writeFileSync("artifacts/internal-consolidation.json", JSON.stringify(internalConsolidation, null, 2) + "\n");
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
