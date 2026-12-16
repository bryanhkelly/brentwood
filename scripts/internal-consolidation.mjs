import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const slash = (file) => file.split(path.sep).join("/");

/** Cataloged internal ownership, also used to reject competing source declarations. */
export const INTERNAL_CAPABILITIES = [
  {
    name: "localization.string-override-merge",
    layer: "core",
    authoritativeImplementation: "src/components/ui/core-context.ts#mergeStringOverrides",
    declarations: ["mergeStringOverrides"],
    contract: "internal",
    supportedConsumers: ["mergeCoreStrings", "mergeStrings"],
    responsibilityBoundaries:
      "One-level namespace merging only; core and complete dictionaries retain separate caches and reachability.",
    relatedComponents: ["BrentwoodProvider"],
    prohibitedCompetingImplementations: ["Independent namespace-merge loops in localization contracts"],
    verificationAndEnforcement: ["tests/unit/core-logic.test.ts", "tests/internal-consolidation-boundaries.test.mjs"],
  },
  {
    name: "interaction.text-listbox-navigation",
    layer: "core",
    authoritativeImplementation: "src/components/ui/listbox.ts#useListboxNavigation",
    declarations: ["useListboxNavigation"],
    contract: "internal",
    supportedConsumers: ["Combobox", "MultiSelect"],
    responsibilityBoundaries:
      "Active-descendant identity and arrow navigation only; text editing, selection and commands stay with the control.",
    relatedComponents: ["Combobox", "MultiSelect"],
    prohibitedCompetingImplementations: ["Parallel active-option keyboard engines"],
    verificationAndEnforcement: ["tests/unit/core-logic.test.ts", "core-controls Storybook interactions"],
  },
  {
    name: "interaction.text-listbox-layer",
    layer: "core",
    authoritativeImplementation: "src/components/ui/listbox.ts#syncListboxLayer",
    declarations: ["syncListboxLayer"],
    contract: "internal",
    supportedConsumers: ["Combobox", "MultiSelect"],
    responsibilityBoundaries:
      "Native-popover visibility, positioning and outside dismissal for text-entry listboxes; selection and focus policy remain with the control.",
    relatedComponents: ["Combobox", "MultiSelect", "Popover"],
    prohibitedCompetingImplementations: [
      "Direct floating positioning or outside-dismissal engines in text-entry listboxes",
    ],
    verificationAndEnforcement: [
      "tests/internal-consolidation-boundaries.test.mjs",
      "core-controls Storybook interactions",
    ],
  },
];

const CAPABILITY_OWNERS = new Map(
  INTERNAL_CAPABILITIES.flatMap((capability) => {
    const [file] = capability.authoritativeImplementation.split("#");
    return capability.declarations.map((name) => [name, { file, capability: capability.name }]);
  }),
);

/** Enforce canonical composition by role and behavior, not by a consumer's filename. */
export function checkInternalConsolidationPractices(source, file, addViolation) {
  let listboxNavigation = false;
  let listboxLayer = false;
  let manualListboxLayer = false;
  const visit = (node) => {
    const ownedDeclaration =
      (ts.isFunctionDeclaration(node) ||
        (ts.isVariableDeclaration(node) &&
          node.initializer &&
          (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer)))) &&
      declarationName(node);
    const owner = ownedDeclaration && CAPABILITY_OWNERS.get(ownedDeclaration);
    if (owner && owner.file !== file)
      addViolation(file, ownedDeclaration, "Competing implementation of cataloged capability " + owner.capability);
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const name = node.expression.text;
      if (name === "useListboxNavigation") listboxNavigation = true;
      if (name === "syncListboxLayer") listboxLayer = true;
      if (["trackFloating", "onOutsideInteraction", "placeBelow"].includes(name)) manualListboxLayer = true;
    }
    if (
      ts.isFunctionDeclaration(node) &&
      node.body &&
      node.name &&
      ["mergeCoreStrings", "mergeStrings"].includes(node.name.text)
    ) {
      let canonicalMerge = false;
      const inspect = (child) => {
        if (
          ts.isCallExpression(child) &&
          ts.isIdentifier(child.expression) &&
          child.expression.text === "mergeStringOverrides"
        )
          canonicalMerge = true;
        ts.forEachChild(child, inspect);
      };
      inspect(node.body);
      if (!canonicalMerge)
        addViolation(file, node.name.text, "Localization overrides must delegate to mergeStringOverrides");
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  if (listboxNavigation && !listboxLayer)
    addViolation(file, "useListboxNavigation", "Text-entry listboxes must compose canonical syncListboxLayer");
  if (listboxNavigation && manualListboxLayer)
    addViolation(file, "syncListboxLayer", "Competing listbox positioning or outside-dismissal implementation");
}

/**
 * Structural candidate detection only. Identifiers and literals are deliberately erased so
 * equivalent mechanics with different local names can be reviewed together. These candidates
 * are not violations: semantic ownership always requires source and rendered review.
 */
function fingerprint(body, source) {
  const parts = [];
  const visit = (node) => {
    parts.push(ts.SyntaxKind[node.kind]);
    if (node.operatorToken) parts.push(node.operatorToken.getText(source));
    ts.forEachChild(node, visit);
  };
  visit(body);
  return parts.join(",");
}

function declarationName(node) {
  if (node.name && ts.isIdentifier(node.name)) return node.name.text;
  if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) return node.name.text;
  return null;
}

function isExported(node) {
  return Boolean(ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Export);
}

/** Extend the existing component-boundary audit with a revision-bindable source inventory. */
export function analyzeInternalConsolidation({ sourceRoot, edges, options }) {
  const cwd = process.cwd();
  const files = readdirSync(sourceRoot, { recursive: true })
    .map(String)
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => path.join(sourceRoot, file))
    .sort();
  const publicProgram = ts.createProgram([path.join(sourceRoot, "index.ts")], options);
  const checker = publicProgram.getTypeChecker();
  const publicSource = publicProgram.getSourceFile(path.join(sourceRoot, "index.ts"));
  const publicSymbol = publicSource && checker.getSymbolAtLocation(publicSource);
  const publicDeclarations = new Map();
  if (publicSymbol) {
    for (const symbol of checker.getExportsOfModule(publicSymbol)) {
      const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
      const declaration = target.valueDeclaration ?? target.declarations?.[0];
      if (!declaration) continue;
      const file = slash(path.relative(cwd, declaration.getSourceFile().fileName));
      const key = file + ":" + declarationName(declaration);
      const entry = publicDeclarations.get(key) ?? [];
      entry.push(symbol.name);
      publicDeclarations.set(key, entry);
    }
  }

  const fanIn = new Map();
  const fanOut = new Map();
  for (const edge of edges) {
    const from = "src/" + edge.from;
    const to = "src/" + edge.to;
    fanOut.set(from, (fanOut.get(from) ?? 0) + 1);
    fanIn.set(to, (fanIn.get(to) ?? 0) + 1);
  }

  const modules = [];
  const duplicateCandidates = new Map();
  const behaviors = new Map();
  const behavior = (kind, file, name) => {
    const key = kind + ":" + name;
    const current = behaviors.get(key) ?? { kind, name, occurrences: 0, modules: new Set() };
    current.occurrences += 1;
    current.modules.add(file);
    behaviors.set(key, current);
  };

  for (const full of files) {
    const file = slash(path.relative(cwd, full));
    const text = readFileSync(full, "utf8");
    const source = ts.createSourceFile(full, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const declarations = [];
    let complexity = 1;
    let functionCount = 0;
    const visit = (node) => {
      if (
        ts.isIfStatement(node) ||
        ts.isForStatement(node) ||
        ts.isForOfStatement(node) ||
        ts.isForInStatement(node) ||
        ts.isWhileStatement(node) ||
        ts.isDoStatement(node) ||
        ts.isConditionalExpression(node) ||
        ts.isCaseClause(node) ||
        ts.isCatchClause(node)
      )
        complexity += 1;
      if (
        ts.isBinaryExpression(node) &&
        [
          ts.SyntaxKind.AmpersandAmpersandToken,
          ts.SyntaxKind.BarBarToken,
          ts.SyntaxKind.QuestionQuestionToken,
        ].includes(node.operatorToken.kind)
      )
        complexity += 1;

      const functionLike =
        ts.isFunctionDeclaration(node) ||
        ts.isFunctionExpression(node) ||
        ts.isArrowFunction(node) ||
        ts.isMethodDeclaration(node);
      if (functionLike && node.body) {
        functionCount += 1;
        const parent = ts.isVariableDeclaration(node.parent) ? node.parent : node;
        const name = declarationName(parent) ?? declarationName(node) ?? "<anonymous>";
        const exported = isExported(parent) || isExported(node.parent) || isExported(node);
        declarations.push({
          name,
          kind: name.startsWith("use") ? "hook" : /^[A-Z]/.test(name) ? "component" : "utility",
          exported,
        });
        if (node.body.getText(source).length >= 120) {
          const key = fingerprint(node.body, source);
          const candidate = duplicateCandidates.get(key) ?? [];
          candidate.push({ file, name, bytes: node.body.getText(source).length });
          duplicateCandidates.set(key, candidate);
        }
      }

      if (ts.isStringLiteralLike(node) && node.text === "Escape") behavior("interaction", file, "escape-dismissal");
      if (ts.isCallExpression(node)) {
        const called = node.expression.getText(source);
        if (called.endsWith(".focus")) behavior("interaction", file, "focus-command");
        if (called.endsWith(".toLocaleLowerCase") || called.endsWith(".toLowerCase"))
          behavior("localization", file, "case-normalization");
        if (called === "onOutsideInteraction") behavior("interaction", file, "canonical-outside-dismissal");
        if (called === "useListboxNavigation") behavior("interaction", file, "canonical-listbox-navigation");
        if (called === "formatTimestamp") behavior("date-time", file, "canonical-timestamp-formatting");
      }
      if (ts.isNewExpression(node)) {
        const constructed = node.expression.getText(source);
        if (constructed === "Intl.DateTimeFormat") behavior("date-time", file, "date-time-format");
        if (constructed === "Intl.NumberFormat") behavior("localization", file, "number-format");
        if (constructed === "Intl.RelativeTimeFormat") behavior("date-time", file, "relative-time-format");
      }
      ts.forEachChild(node, visit);
    };
    visit(source);

    const exportedNames = declarations.filter((item) => item.exported).map((item) => item.name);
    modules.push({
      file,
      kind: file.includes("/reference/") ? "reference" : file.endsWith(".stories.tsx") ? "story" : "production",
      bytes: Buffer.byteLength(text),
      lines: source.getLineAndCharacterOfPosition(text.length).line + 1,
      complexity,
      functions: functionCount,
      exports: exportedNames,
      publicNames: exportedNames.flatMap((name) => publicDeclarations.get(file + ":" + name) ?? []),
      privateDeclarations: declarations.filter((item) => !item.exported).map((item) => item.name),
      fanIn: fanIn.get(file) ?? 0,
      fanOut: fanOut.get(file) ?? 0,
    });
  }

  return {
    methodology: {
      modules: "Every TypeScript source module below src, including production, reference and story modules.",
      publicNames: "Names resolved from src/index.ts through the TypeScript checker to their source declarations.",
      complexity:
        "One plus AST branches, loops, cases, catches, conditional expressions and &&/||/?? expressions; a review signal, not a quality score.",
      duplicates:
        "Function bodies of at least 120 source bytes grouped by AST node-kind shape after erasing identifiers and literals. Candidates require semantic review and are not violations.",
      fanIn: "Resolved static, dynamic and type-only internal dependency edges from check-component-boundaries.mjs.",
      fanOut: "Resolved static, dynamic and type-only internal dependency edges from check-component-boundaries.mjs.",
    },
    totals: {
      modules: modules.length,
      productionModules: modules.filter((item) => item.kind === "production").length,
      publicExports: new Set([...publicDeclarations.values()].flat()).size,
      publicComponents: modules.reduce(
        (sum, item) => sum + item.publicNames.filter((name) => /^[A-Z]/.test(name)).length,
        0,
      ),
      internalHooks: modules.reduce(
        (sum, item) => sum + item.exports.filter((name) => name.startsWith("use")).length,
        0,
      ),
      circularDependencies: 0,
      prohibitedDependencyEdges: 0,
    },
    modules,
    oversizedModules: modules
      .filter((item) => item.kind === "production" && (item.lines >= 400 || item.complexity >= 50))
      .sort((a, b) => b.complexity - a.complexity || b.lines - a.lines),
    duplicateCandidates: [...duplicateCandidates.values()]
      .filter((group) => new Set(group.map((item) => item.file)).size > 1)
      .sort((a, b) => b.length - a.length),
    repeatedBehaviors: [...behaviors.values()]
      .map((item) => ({ ...item, modules: [...item.modules].sort() }))
      .sort((a, b) => b.occurrences - a.occurrences || a.name.localeCompare(b.name)),
  };
}
