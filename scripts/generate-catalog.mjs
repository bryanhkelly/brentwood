import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { layerOf, stabilityOf } from "./catalog-classification.mjs";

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
const storyPaths = readdirSync("src", { recursive: true })
  .map(String)
  .filter((file) => file.endsWith(".stories.tsx"))
  .map((file) => "src/" + file.split(path.sep).join("/"));
const stories = storyPaths.map((file) => ({ file, content: readFileSync(file, "utf8") }));
const canonical = {
  ContextTray: { purpose: "Contextual record editing and drawers", avoid: ["Custom drawer", "Parallel side panel"] },
  ActionDialog: { purpose: "Confirmation and task dialogs", avoid: ["Browser confirm", "Local dialog implementation"] },
  QueryState: { purpose: "Loading, empty and error states", avoid: ["Local query-state variants"] },
  ProductShell: { purpose: "Product navigation and shell", avoid: ["Parallel application shell"] },
  RecordMatrix: { purpose: "Structured record editing", avoid: ["Custom editable matrix"] },
  Button: { purpose: "Action activation", avoid: ["Locally styled action buttons"] },
  Field: { purpose: "Field labels, hints and validation", avoid: ["Unassociated form labels"] },
  Popover: { purpose: "Anchored interactive supplementary content", avoid: ["Custom floating panel"] },
};
const exports = checker
  .getExportsOfModule(moduleSymbol)
  .map((symbol) => {
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const declaration = target.valueDeclaration ?? target.declarations?.[0];
    if (!declaration) throw new Error("Unresolved public export: " + symbol.name);
    const file = path.relative(cwd, declaration.getSourceFile().fileName).split(path.sep).join("/");
    const value = Boolean(target.flags & ts.SymbolFlags.Value);
    const modulePath = file.replace(/^src\/components\//, "").replace(/\.tsx?$/, "");
    const description = ts.displayPartsToString(target.getDocumentationComment(checker));
    const component = value && /^[A-Z]/.test(symbol.name) && file.endsWith(".tsx");
    const references = component
      ? stories
          .filter((story) => new RegExp("<" + symbol.name + "(?:\\s|/|>)").test(story.content))
          .map((story) => story.file)
      : [];
    return {
      name: symbol.name,
      source: file,
      kind: value ? "value" : "type",
      layer: layerOf(modulePath, symbol.name),
      stability: stabilityOf(modulePath, symbol.name),
      description,
      ...(component
        ? {
            governance: {
              purpose: canonical[symbol.name]?.purpose ?? (description || null),
              prohibitedAlternatives: canonical[symbol.name]?.avoid ?? [],
              storySources: references,
              adaptationRequirements: ["light", "dark", "compact", "rtl", "keyboard", "touch", "reduced-motion"],
              evidenceStatus: "requires-exact-revision-verification",
            },
          }
        : {}),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, "en"));
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const catalog = { schemaVersion: 2, package: pkg.name, version: pkg.version, status: "candidate", exports };
mkdirSync("dist", { recursive: true });
writeFileSync("dist/catalog.json", JSON.stringify(catalog, null, 2) + "\n");
console.log("Generated catalog for " + exports.length + " named public exports.");
