import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { layerOf, stabilityOf } from "./catalog-classification.mjs";
import { publicEntryOwners } from "./page-entry-modules.mjs";
import { canonicalName, categoryOf, LEGACY_NAMES } from "./component-names.mjs";
import { checkUsageCoverage, guidanceFor } from "./component-guidance.mjs";
import { INTERNAL_CAPABILITIES } from "./internal-consolidation.mjs";

const cwd = process.cwd();
const entry = path.join(cwd, "src/index.ts");
const configFile = ts.readConfigFile(path.join(cwd, "tsconfig.json"), ts.sys.readFile);
if (configFile.error) throw new Error(ts.flattenDiagnosticMessageText(configFile.error.messageText, "\n"));
const config = ts.parseJsonConfigFileContent(configFile.config, ts.sys, cwd);
const program = ts.createProgram([entry], config.options);
const checker = program.getTypeChecker();
const source = program.getSourceFile(entry);
const moduleSymbol = source && checker.getSymbolAtLocation(source);
if (!moduleSymbol) throw new Error("Cannot resolve design system public entry");
const entryOwners = publicEntryOwners(program, checker);
const storyPaths = readdirSync("src", { recursive: true })
  .map(String)
  .filter((file) => file.endsWith(".stories.tsx"))
  .map((file) => "src/" + file.split(path.sep).join("/"))
  .sort();
const stories = storyPaths.map((file) => ({ file, content: readFileSync(file, "utf8") }));
const canonical = {
  Drawer: { purpose: "Contextual record editing and drawers", avoid: ["Custom drawer", "Parallel side panel"] },
  ActionDialog: { purpose: "Confirmation and task dialogs", avoid: ["Browser confirm", "Local dialog implementation"] },
  QueryState: { purpose: "Loading, empty and error states", avoid: ["Local query-state variants"] },
  ProductShell: { purpose: "Product navigation and shell", avoid: ["Parallel application shell"] },
  RecordMatrix: { purpose: "Structured record editing", avoid: ["Custom editable matrix"] },
  Button: { purpose: "Action activation", avoid: ["Locally styled action buttons"] },
  Field: { purpose: "Field labels, hints and validation", avoid: ["Unassociated form labels"] },
  Popover: { purpose: "Anchored interactive supplementary content", avoid: ["Custom floating panel"] },
};
const revision = process.env.PROVENANCE_REVISION ?? process.env.GITHUB_SHA ?? null;
function publicProps(target, declaration) {
  const type = checker.getTypeOfSymbolAtLocation(target, declaration);
  const signature = type.getCallSignatures()[0];
  const parameter = signature?.parameters[0];
  if (!parameter)
    return { signature: checker.typeToString(type, declaration, ts.TypeFormatFlags.NoTruncation), props: [] };
  const propsType = checker.getTypeOfSymbolAtLocation(parameter, declaration);
  return {
    signature: checker.signatureToString(signature, declaration, ts.TypeFormatFlags.NoTruncation),
    props: checker.getPropertiesOfType(propsType).map((prop) => ({
      name: prop.name,
      required: !(prop.flags & ts.SymbolFlags.Optional),
      type: checker.typeToString(checker.getTypeOfSymbolAtLocation(prop, declaration), declaration),
      description: ts.displayPartsToString(prop.getDocumentationComment(checker)),
    })),
  };
}
const exports = checker
  .getExportsOfModule(moduleSymbol)
  .map((symbol) => {
    if (!entryOwners.has(symbol.name)) throw new Error("Missing public entry for " + symbol.name);
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const declaration = target.valueDeclaration ?? target.declarations?.[0];
    if (!declaration) throw new Error("Unresolved public export: " + symbol.name);
    const file = path.relative(cwd, declaration.getSourceFile().fileName).split(path.sep).join("/");
    const value = Boolean(target.flags & ts.SymbolFlags.Value);
    const modulePath = file.replace(/^src\/components\//, "").replace(/\.tsx?$/, "");
    const preferredName = canonicalName(symbol.name);
    const deprecated = preferredName !== symbol.name;
    const description = ts.displayPartsToString(target.getDocumentationComment(checker));
    const component = value && /^[A-Z]/.test(symbol.name) && file.endsWith(".tsx");
    const storyNames = [
      preferredName,
      ...Object.keys(LEGACY_NAMES).filter((name) => canonicalName(name) === preferredName),
    ];
    const storyPattern = new RegExp("<(?:" + storyNames.join("|") + ")(?:\\s|/|>)");
    const matchingStories = stories.filter((story) => storyPattern.test(story.content));
    const references = component ? matchingStories.map((story) => story.file) : [];
    return {
      name: symbol.name,
      canonicalName: preferredName,
      deprecated,
      source: file,
      kind: value ? "value" : "type",
      layer: layerOf(modulePath, symbol.name),
      entryPoint: "@becomuna/brentwood/" + entryOwners.get(symbol.name),
      category: categoryOf(modulePath, preferredName),
      owner: layerOf(modulePath, symbol.name) === "analytics" ? "intelligence" : "shared-foundations",
      stability: stabilityOf(modulePath, symbol.name),
      description,
      ...(component && !deprecated
        ? {
            governance: {
              ...guidanceFor(modulePath, preferredName, description),
              publicContract: publicProps(target, declaration),
              firstKnownPackageVersion: "1.0.0-alpha.1",
              compositionExamples: references,
              testEvidence: { revision, status: "source-references-only", storySources: references },
              prohibitedAlternatives: canonical[preferredName]?.avoid ?? [],
              storySources: references,
              adaptationRequirements: ["light", "dark", "compact", "rtl", "keyboard", "touch", "reduced-motion"],
              evidenceStatus: "requires-exact-revision-verification",
            },
          }
        : {}),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, "en"));
const byName = new Map(exports.map((item) => [item.name, item]));
const approvedBreaks = JSON.parse(
  readFileSync(path.join(cwd, "scripts/baselines/approved-breaks.json"), "utf8"),
).breaks;
for (const [legacy, preferred] of Object.entries(LEGACY_NAMES)) {
  const old = byName.get(legacy);
  const next = byName.get(preferred);
  const approvedRemoval = approvedBreaks.some(
    (item) =>
      item.export === legacy &&
      item.finding === "missing" &&
      new RegExp("^" + preferred + "\\b").test(item.replacement),
  );
  if (!next || next.deprecated || (old ? old.kind !== next.kind || old.source !== next.source : !approvedRemoval)) {
    throw new Error("Invalid canonical naming contract: " + legacy + " -> " + preferred);
  }
}
for (const item of exports) {
  if (item.governance && !/^[A-Z][A-Za-z0-9]*$/.test(item.name)) {
    throw new Error("Public component must use PascalCase: " + item.name);
  }
}
for (const item of exports.filter((entry) => entry.governance)) {
  const g = item.governance;
  if (!g.purpose || !g.whenToUse || !g.whenNotToUse || !g.accessibilityContract || !g.publicContract.signature) {
    throw new Error("Incomplete registry contract: " + item.name);
  }
  g.relatedComponents = [
    ...new Set([
      ...g.relatedComponents,
      ...exports
        .filter((other) => other.governance && other.name !== item.name && other.source === item.source)
        .map((other) => other.name),
    ]),
  ]
    .filter((name) => byName.get(name)?.governance)
    .sort();
}
checkUsageCoverage(exports.filter((entry) => entry.governance));
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const components = exports.filter((entry) => entry.governance);
const registryCoverage = {
  canonicalComponents: components.length,
  componentSpecificGuidance: components.filter((entry) => entry.governance.guidanceLevel === "component").length,
  missingStorySources: components.filter((entry) => !entry.governance.storySources.length).map((entry) => entry.name),
};
const publicCapabilities = components.map((item) => ({
  name: item.canonicalName,
  layer: item.layer,
  authoritativeImplementation: item.source,
  contract: "public",
  supportedConsumers: item.governance.compositionExamples,
  responsibilityBoundaries: item.governance.whenNotToUse,
  relatedComponents: item.governance.relatedComponents,
  prohibitedCompetingImplementations: item.governance.prohibitedAlternatives,
  verificationAndEnforcement: item.governance.testEvidence,
}));
const catalog = {
  schemaVersion: 2,
  package: pkg.name,
  version: pkg.version,
  status: "candidate",
  registryCoverage,
  capabilities: [...publicCapabilities, ...INTERNAL_CAPABILITIES].sort((a, b) => a.name.localeCompare(b.name, "en")),
  exports,
};
mkdirSync("dist", { recursive: true });
// Types name the module they come from, not the folder this checkout happens to be in.
const text = JSON.stringify(catalog, null, 2).replace(
  /import\(\\"[^"]*?\/node_modules\/(?:@types\/)?((?:@[^/"\\]+\/)?[^/"\\]+)[^"\\]*\\"\)/g,
  'import(\\"$1\\")',
);
if (text.includes(cwd.split(path.sep).join("/"))) throw new Error("The catalog names this checkout's folder");
writeFileSync("dist/catalog.json", text + "\n");
console.log("Generated catalog for " + exports.length + " named public exports.");
