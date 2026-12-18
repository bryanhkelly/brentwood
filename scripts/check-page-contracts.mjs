import { readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

/**
 * The page frame contract: every catalog `productionExport` accepts an optional `frameId?: string` and
 * renders it as the id of its `PageFrame` `<main>`, so hosts can point a skip link at it.
 *
 * The only exception is a contextual section that renders no frame of its own. Its catalog entry names
 * the public host that frames it in `surface.frameHost` (for example `ContextualReportPage`), and the
 * host must accept `frameId` instead.
 *
 * `inspections` maps export name to what the TypeScript checker found:
 * `{ exported: false }`, `{ exported: true, frameId: "missing" | "required" | "not-string" | "ok" }`.
 */
export function pageContractFailures({ pages, inspections }) {
  const failures = [];
  const problem = (name) => {
    const found = inspections.get(name);
    if (!found?.exported) return `${name} is not exported by src/index.ts`;
    if (found.frameId === "missing") return `${name} does not accept frameId (extend PageFrameOptions)`;
    if (found.frameId === "required") return `${name} requires frameId; it must be optional`;
    if (found.frameId === "not-string") return `${name} declares a frameId that does not accept a string`;
    return undefined;
  };
  for (const page of pages) {
    const name = page.productionExport;
    if (!name) continue;
    const host = page.surface?.frameHost;
    if (host === undefined) {
      const found = problem(name);
      if (found) failures.push(`${page.id}: ${found}.`);
      continue;
    }
    if (page.surface.kind !== "contextual") {
      failures.push(`${page.id}: only contextual sections may name a surface.frameHost.`);
      continue;
    }
    if (typeof host !== "string" || !host) {
      failures.push(`${page.id}: surface.frameHost must name a public host export.`);
      continue;
    }
    const exported = inspections.get(name);
    if (!exported?.exported) failures.push(`${page.id}: ${name} is not exported by src/index.ts.`);
    const found = problem(host);
    if (found) failures.push(`${page.id}: frame host ${found}.`);
  }
  return failures;
}

/** Every export name the contract inspects: page exports and the hosts of contextual sections. */
export function inspectedNames(pages) {
  return [
    ...new Set(
      pages.flatMap((page) =>
        page.productionExport
          ? [page.productionExport, ...(page.surface?.frameHost ? [page.surface.frameHost] : [])]
          : [],
      ),
    ),
  ].filter((name) => typeof name === "string" && name);
}

/** How the first parameter of a component type declares `frameId`. */
export function frameIdStatus(checker, componentType) {
  const signatures = componentType.getCallSignatures();
  if (!signatures.length) return "missing";
  let status = "missing";
  for (const signature of signatures) {
    const [props] = signature.getParameters();
    if (!props) return "missing";
    const propsType = checker.getTypeOfSymbol(props);
    const frameId = checker.getPropertyOfType(propsType, "frameId");
    if (!frameId) return "missing";
    if (!(frameId.flags & ts.SymbolFlags.Optional)) return "required";
    const frameIdType = checker.getNonNullableType(checker.getTypeOfSymbol(frameId));
    if (!checker.isTypeAssignableTo(checker.getStringType(), frameIdType)) return "not-string";
    status = "ok";
  }
  return status;
}

/** Inspect `names` as exported from `entry` with the source TypeScript program. */
export function inspectExports({ entry, tsconfig, names, files }) {
  const options = tsconfig
    ? ts.getParsedCommandLineOfConfigFile(tsconfig, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic() {} }).options
    : { strict: true, jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 };
  const host = ts.createCompilerHost(options);
  if (files) {
    // In-memory sources for tests; library files still come from disk.
    const read = host.readFile;
    host.readFile = (file) => (file in files ? files[file] : read(file));
    host.fileExists = (
      (exists) => (file) =>
        file in files || exists(file)
    )(host.fileExists);
    host.getSourceFile = (
      (get) =>
      (file, version, ...rest) =>
        file in files ? ts.createSourceFile(file, files[file], version, true) : get(file, version, ...rest)
    )(host.getSourceFile);
  }
  const program = ts.createProgram({ rootNames: [entry], options: { ...options, noEmit: true }, host });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(entry);
  const moduleSymbol = source && checker.getSymbolAtLocation(source);
  const exported = new Map(
    (moduleSymbol ? checker.getExportsOfModule(moduleSymbol) : []).map((symbol) => [symbol.getName(), symbol]),
  );
  const inspections = new Map();
  for (const name of names) {
    const symbol = exported.get(name);
    if (!symbol) {
      inspections.set(name, { exported: false });
      continue;
    }
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const declaration = target.valueDeclaration ?? target.declarations?.[0];
    const type = declaration ? checker.getTypeOfSymbolAtLocation(target, declaration) : checker.getTypeOfSymbol(target);
    inspections.set(name, { exported: true, frameId: frameIdStatus(checker, type) });
  }
  return inspections;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = process.cwd();
  const { pages } = JSON.parse(readFileSync(path.join(root, "docs/product/page-catalog.json"), "utf8"));
  const names = inspectedNames(pages);
  const inspections = inspectExports({
    entry: path.join(root, "src/index.ts"),
    tsconfig: path.join(root, "tsconfig.json"),
    names,
  });
  const failures = pageContractFailures({ pages, inspections });
  if (failures.length) {
    console.error("Page contracts:\n" + failures.map((line) => "- " + line).join("\n"));
    process.exit(1);
  }
  const hosted = pages.filter((page) => page.productionExport && page.surface?.frameHost).length;
  const framed = pages.filter((page) => page.productionExport).length - hosted;
  console.log(`Page contracts: ${framed} page exports accept frameId; ${hosted} contextual sections use a frame host.`);
}
