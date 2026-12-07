import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const relative = (file) => path.relative(root, file).split(path.sep).join("/");
const catalog = JSON.parse(readFileSync("dist/catalog.json", "utf8"));
const components = catalog.exports.filter((entry) => entry.governance);
const entries = new Map(components.map((entry) => [entry.name, entry]));
const aliases = new Map(catalog.exports.map((entry) => [entry.name, entry.canonicalName]));
const configFile = path.join(root, "apps/reference/tsconfig.json");
const config = ts.readConfigFile(configFile, ts.sys.readFile);
if (config.error) throw new Error("Cannot read reference tsconfig");
const options = ts.parseJsonConfigFileContent(config.config, ts.sys, path.dirname(configFile)).options;
const entry = path.join(root, "src/index.ts");
const program = ts.createProgram([entry, path.join(root, "apps/reference/main.tsx")], options);
const checker = program.getTypeChecker();
const source = program.getSourceFile(entry);
const moduleSymbol = source && checker.getSymbolAtLocation(source);
if (!moduleSymbol) throw new Error("Cannot resolve public exports");
const identity = (symbol) => {
  const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  const declaration = target.valueDeclaration ?? target.declarations?.[0];
  return declaration ? target.name + ":" + relative(declaration.getSourceFile().fileName) : "";
};
const identities = new Map();
for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
  const name = aliases.get(symbol.name);
  if (entries.has(name)) identities.set(identity(symbol), name);
}
const usage = new Map(
  components.map((item) => [item.name, { reference: new Set(), composition: new Set(), consumer: new Set() }]),
);
for (const file of program.getSourceFiles()) {
  const filename = relative(file.fileName);
  const kind =
    filename.startsWith("apps/reference/") || filename.startsWith("src/reference/")
      ? "reference"
      : filename.startsWith("src/components/")
        ? "composition"
        : null;
  if (!kind || /\.(stories|test|spec)\.tsx?$/.test(filename)) continue;
  const visit = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const symbol = checker.getSymbolAtLocation(node.tagName);
      const name = symbol && identities.get(identity(symbol));
      if (name) usage.get(name)[kind].add(filename);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
}

const consumerRoot = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (consumerRoot) {
  const files = ts.sys.readDirectory(
    path.join(consumerRoot, "apps/web"),
    [".ts", ".tsx", ".js", ".jsx"],
    ["**/node_modules/**", "**/dist/**", "**/vendor/**", "**/.git/**"],
  );
  if (!files.length) throw new Error("No Becomuna application source found");
  for (const file of files) {
    const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    for (const node of source.statements) {
      if (
        !ts.isImportDeclaration(node) ||
        !ts.isStringLiteralLike(node.moduleSpecifier) ||
        node.moduleSpecifier.text !== catalog.package ||
        node.importClause?.isTypeOnly
      )
        continue;
      const named = node.importClause?.namedBindings;
      if (!named || !ts.isNamedImports(named)) continue;
      for (const item of named.elements) {
        if (item.isTypeOnly) continue;
        const name = aliases.get((item.propertyName ?? item.name).text);
        if (entries.has(name))
          usage.get(name).consumer.add(path.relative(consumerRoot, file).split(path.sep).join("/"));
      }
    }
  }
}
const results = components.map((item) => {
  const found = usage.get(item.name);
  return {
    name: item.name,
    exported: true,
    documentation: item.governance.guidanceLevel,
    storySources: item.governance.storySources,
    referenceJsxSources: [...found.reference].sort(),
    libraryCompositionSources: [...found.composition].sort(),
    becomunaNamedImportSources: consumerRoot ? [...found.consumer].sort() : null,
    runtimeVerification: "not-assessed-by-source-audit",
  };
});
const report = {
  revision: process.env.PROVENANCE_REVISION ?? process.env.GITHUB_SHA ?? null,
  consumerRevision: process.env.BECOMUNA_REVISION ?? null,
  evidence: "Source references only; not proof of route reachability, rendering, test success, or production adoption.",
  totals: {
    components: results.length,
    withStory: results.filter((item) => item.storySources.length).length,
    withReferenceJsx: results.filter((item) => item.referenceJsxSources.length).length,
    withLibraryComposition: results.filter((item) => item.libraryCompositionSources.length).length,
    withBecomunaImport: consumerRoot ? results.filter((item) => item.becomunaNamedImportSources.length).length : null,
  },
  components: results,
};
mkdirSync("artifacts", { recursive: true });
writeFileSync("artifacts/component-utilization.json", JSON.stringify(report, null, 2) + "\n");
console.log("Wrote component-utilization source audit for " + results.length + " canonical components.");
