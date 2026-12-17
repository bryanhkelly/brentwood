import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import ts from "typescript";
import { buildTokens } from "./tokens.mjs";

// The approved artifact is verified by checksum before extraction in CI.
const baseline = resolve(process.argv[2] ?? "approved-package/package/dist");
const candidate = resolve(process.argv[3] ?? "dist");
const read = (dir, file) => readFileSync(resolve(dir, file), "utf8");
const oldCatalog = JSON.parse(read(baseline, "catalog.json"));
const newCatalog = JSON.parse(read(candidate, "catalog.json"));
const next = new Map(newCatalog.exports.map((entry) => [entry.name, entry]));
const missing = oldCatalog.exports
  .filter((entry) => next.get(entry.name)?.kind !== entry.kind)
  .map((entry) => entry.name);

const entries = [baseline, candidate].map((dir) => resolve(dir, "index.d.ts"));
const compilerOptions = {
  target: ts.ScriptTarget.ESNext,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  strict: true,
  skipLibCheck: true,
  jsx: ts.JsxEmit.ReactJSX,
};
const program = ts.createProgram(entries, compilerOptions);
const checker = program.getTypeChecker();
function publicSymbols(entry) {
  const source = program.getSourceFile(entry);
  const symbol = source && checker.getSymbolAtLocation(source);
  if (!symbol) throw new Error("Cannot resolve package declaration entry: " + entry);
  return new Map(
    checker
      .getExportsOfModule(symbol)
      .map((item) => [item.name, item.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(item) : item]),
  );
}
const [oldSymbols, newSymbols] = entries.map(publicSymbols);
const incompatible = [];
const genericChecks = [];
for (const entry of oldCatalog.exports) {
  const a = oldSymbols.get(entry.name);
  const b = newSymbols.get(entry.name);
  if (!a || !b) {
    incompatible.push({ name: entry.name, reason: "Unresolved declaration" });
    continue;
  }
  if (entry.kind === "value") {
    const oldType = checker.getTypeOfSymbolAtLocation(a, a.valueDeclaration ?? a.declarations[0]);
    const newType = checker.getTypeOfSymbolAtLocation(b, b.valueDeclaration ?? b.declarations[0]);
    if (!checker.isTypeAssignableTo(newType, oldType)) {
      incompatible.push({ name: entry.name, reason: "Candidate value is not assignable to approved value" });
    }
  } else {
    const parameters = a.declarations?.find((declaration) => declaration.typeParameters?.length)?.typeParameters;
    if (parameters) {
      genericChecks.push({
        name: entry.name,
        references: referencedTypes(parameters),
        parameters: parameters.map((parameter) => parameter.getText()).join(", "),
        arguments: parameters.map((parameter) => parameter.name.getText()).join(", "),
      });
      continue;
    }
    const oldType = checker.getDeclaredTypeOfSymbol(a);
    const newType = checker.getDeclaredTypeOfSymbol(b);
    if (!checker.isTypeAssignableTo(oldType, newType)) {
      incompatible.push({ name: entry.name, reason: "Approved type is not assignable to candidate type" });
    }
  }
}

function modulePath(entry) {
  const value = relative(resolve("artifacts"), entry)
    .replaceAll("\\", "/")
    .replace(/\.d\.ts$/, "");
  return value.startsWith(".") ? value : "./" + value;
}

// Named types used in type parameter constraints and defaults (`T extends EntityRow`) must be
// imported into the probe from the file that declares them. Library and dependency types are
// left as they are.
function referencedTypes(parameters) {
  const found = new Map();
  function visit(node) {
    if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName)) {
      const type = checker.getTypeFromTypeNode(node);
      const target = type.aliasSymbol ?? type.symbol;
      const declaration = target?.declarations?.[0];
      const file = declaration?.getSourceFile().fileName;
      if (declaration && !ts.isTypeParameterDeclaration(declaration) && file && !file.includes("/node_modules/")) {
        const exported = ts.getCombinedModifierFlags(declaration) & ts.ModifierFlags.Export;
        // A private helper type cannot be imported, so the probe declares its expanded structure.
        found.set(
          node.typeName.text,
          exported
            ? "import type { " + node.typeName.text + " } from " + JSON.stringify(modulePath(file)) + ";"
            : "type " +
                node.typeName.text +
                " = " +
                checker.typeToString(
                  type,
                  undefined,
                  ts.TypeFormatFlags.NoTruncation |
                    ts.TypeFormatFlags.InTypeAlias |
                    ts.TypeFormatFlags.UseFullyQualifiedType,
                ) +
                ";",
        );
      }
    }
    ts.forEachChild(node, visit);
  }
  for (const parameter of parameters) {
    if (parameter.constraint) visit(parameter.constraint);
    if (parameter.default) visit(parameter.default);
  }
  return [...found];
}

// Generic aliases must be instantiated with the same type parameters. Comparing their
// uninstantiated compiler symbols treats identical DirectoryColumn<T> types as distinct.
mkdirSync("artifacts", { recursive: true });
if (genericChecks.length) {
  const probe = resolve("artifacts/package-compatibility-probe.ts");
  const lines = [
    "import type * as Approved from " + JSON.stringify(modulePath(entries[0])) + ";",
    "import type * as Candidate from " + JSON.stringify(modulePath(entries[1])) + ";",
    ...genericChecks.map(
      ({ name, parameters, arguments: args }, index) =>
        `export function check${index}<${parameters}>(value: Approved.${name}<${args}>): Candidate.${name}<${args}> { return value; }`,
    ),
    // After the checks so that a diagnostic's line still maps to its export.
    ...new Map(genericChecks.flatMap((check) => check.references)).values(),
  ];
  writeFileSync(probe, lines.join("\n") + "\n");
  const probeProgram = ts.createProgram([probe], compilerOptions);
  for (const diagnostic of ts.getPreEmitDiagnostics(probeProgram)) {
    if (diagnostic.file?.fileName !== probe) continue;
    const line = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start ?? 0).line;
    incompatible.push({
      name: genericChecks[line - 2]?.name ?? "generic compatibility probe",
      reason: ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
    });
  }
}

// Inventory compiled selector candidates and custom-property names. Utility classes are
// not a public API: their removals are review evidence for the consuming application.
function inventory(dir) {
  const css = read(dir, "styles.css")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/url\([^)]*\)/g, "");
  return {
    classes: new Set([...css.matchAll(/\.((?:[a-zA-Z_][\w-]*|\\.)[\w\\:-]*)/g)].map((match) => match[1])),
    tokens: new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1])),
  };
}
const before = inventory(baseline);
const after = inventory(candidate);
const removed = (a, b) => [...a].filter((name) => !b.has(name)).sort();
function tokenContract(dir, legacySource) {
  const document = existsSync(resolve(dir, "tokens.json"))
    ? JSON.parse(read(dir, "tokens.json"))
    : legacySource
      ? buildTokens(readFileSync(legacySource, "utf8") + '\n[data-theme="dark"] {}\n', {
          version: "approved-pre-token-export",
        })
      : (() => {
          throw new Error("Missing published token contract: " + dir);
        })();
  const extension = "com.becomuna.brentwood";
  const result = new Map();
  for (const [group, values] of Object.entries(document)) {
    if (group.startsWith("$")) continue;
    for (const [name, token] of Object.entries(values)) {
      const meta = token.$extensions?.[extension];
      result.set(group + "." + name, {
        type: token.$type,
        variable: meta?.cssVariable,
        modes: Object.keys(meta?.modes ?? {}),
      });
    }
  }
  for (const name of document.$extensions?.[extension]?.cssOnly ?? [])
    result.set("css." + name, { type: "css", variable: "--" + name, modes: [] });
  return result;
}
const legacySource = process.argv[4];
const oldTokens = tokenContract(baseline, legacySource);
const newTokens = tokenContract(candidate);
const tokenBreaks = [];
for (const [name, token] of oldTokens) {
  const updated = newTokens.get(name);
  if (
    !updated ||
    updated.type !== token.type ||
    updated.variable !== token.variable ||
    token.modes.some((mode) => !updated.modes.includes(mode))
  )
    tokenBreaks.push(name);
}
// Reviewed intentional breaks against this exact baseline. Anything unlisted fails, and so
// does a listed break that no longer occurs, so the list cannot silently grow stale.
const ledgerPath = resolve(process.argv[5] ?? "scripts/baselines/approved-breaks.json");
const ledger = JSON.parse(readFileSync(ledgerPath, "utf8"));
const findings = [
  ...missing.map((name) => ({ name, finding: "missing" })),
  ...incompatible.map(({ name }) => ({ name, finding: "incompatible" })),
];
const listed = (item) => ledger.breaks.some((entry) => entry.export === item.name && entry.finding === item.finding);
const unapproved = findings.filter((item) => !listed(item));
const stale = ledger.breaks
  .filter((entry) => !findings.some((item) => item.name === entry.export && item.finding === entry.finding))
  .map((entry) => entry.export + " (" + entry.finding + ")");
const report = {
  baseline: oldCatalog.version,
  candidate: newCatalog.version,
  baselineSha256: ledger.baseline.sha256,
  unapproved,
  staleApprovals: stale,
  approvedBreaks: ledger.breaks.map((entry) => entry.export + " (" + entry.finding + ")"),
  missing,
  incompatible,
  removedClasses: removed(before.classes, after.classes),
  removedTokens: removed(before.tokens, after.tokens),
  tokenBreaks,
  tokenBaseline: existsSync(resolve(baseline, "tokens.json")) ? "published-token-json" : legacySource,
};
mkdirSync("artifacts", { recursive: true });
writeFileSync("artifacts/package-compatibility.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (unapproved.length || stale.length || tokenBreaks.length) process.exitCode = 1;
