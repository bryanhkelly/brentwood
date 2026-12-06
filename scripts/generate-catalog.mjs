import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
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
const exports = checker
  .getExportsOfModule(moduleSymbol)
  .map((symbol) => {
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const declaration = target.valueDeclaration ?? target.declarations?.[0];
    if (!declaration) throw new Error("Unresolved public export: " + symbol.name);
    const file = path.relative(cwd, declaration.getSourceFile().fileName).split(path.sep).join("/");
    const value = Boolean(target.flags & ts.SymbolFlags.Value);
    const modulePath = file.replace(/^src\/components\//, "").replace(/\.tsx?$/, "");
    return {
      name: symbol.name,
      source: file,
      kind: value ? "value" : "type",
      layer: layerOf(modulePath, symbol.name),
      stability: stabilityOf(modulePath, symbol.name),
      description: ts.displayPartsToString(target.getDocumentationComment(checker)),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, "en"));
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const catalog = { schemaVersion: 2, package: pkg.name, version: pkg.version, status: "candidate", exports };
mkdirSync("dist", { recursive: true });
writeFileSync("dist/catalog.json", JSON.stringify(catalog, null, 2) + "\n");
console.log("Generated catalog for " + exports.length + " named public exports.");
