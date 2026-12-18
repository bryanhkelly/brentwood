import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

/** Values imported from the public package and the JSX tags rendered in one reference source file. */
export function packageRenders(fileName, text) {
  const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const imported = new Map();
  const tags = new Set();
  const visit = (node) => {
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      node.moduleSpecifier.text === "@becomuna/brentwood" &&
      !node.importClause?.isTypeOnly
    ) {
      const bindings = node.importClause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings))
        for (const element of bindings.elements)
          if (!element.isTypeOnly) imported.set(element.name.text, (element.propertyName ?? element.name).text);
    }
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName))
      tags.add(node.tagName.text);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return new Set([...tags].filter((tag) => imported.has(tag)).map((tag) => imported.get(tag)));
}

/** Route catalog ids declared in apps/reference/routes.ts (`catalogId: "<page id>"`). */
export function routedPageIds(routesText) {
  return new Set([...routesText.matchAll(/catalogId:\s*"([^"]+)"/g)].map((match) => match[1]));
}

/**
 * Every catalog page with a production export must be rendered by the reference application at a route
 * registered for that page. `exemptions` maps page id to a reason; it may only shrink.
 */
export function referencePageCoverageFailures({ pages, rendered, routed, exemptions }) {
  const failures = [];
  const ids = new Set(pages.map((page) => page.id));
  for (const page of pages) {
    if (!page.productionExport) continue;
    const missing = [];
    if (!rendered.has(page.productionExport)) missing.push("renders " + page.productionExport);
    if (!routed.has(page.id)) missing.push('declares a route with catalogId "' + page.id + '"');
    const reason = exemptions[page.id];
    if (missing.length && !reason)
      failures.push(`${page.id}: the reference application never ${missing.join(" or ")}.`);
    if (!missing.length && reason !== undefined)
      failures.push(`${page.id}: now covered by the reference application; remove its exemption.`);
  }
  for (const [id, reason] of Object.entries(exemptions)) {
    if (!ids.has(id)) failures.push(`${id}: exemption names no catalog page.`);
    else if (typeof reason !== "string" || !reason.trim()) failures.push(`${id}: exemption needs a reason.`);
  }
  return failures;
}

function sourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === "dist" || entry.name === "node_modules" ? [] : sourceFiles(file);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [file] : [];
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = process.cwd();
  const app = path.join(root, "apps/reference");
  const { pages } = JSON.parse(readFileSync(path.join(root, "docs/product/page-catalog.json"), "utf8"));
  const { exemptions } = JSON.parse(readFileSync(path.join(app, "page-coverage.json"), "utf8"));
  const rendered = new Set();
  for (const file of sourceFiles(app))
    for (const name of packageRenders(file, readFileSync(file, "utf8"))) rendered.add(name);
  const routed = routedPageIds(readFileSync(path.join(app, "routes.ts"), "utf8"));
  const failures = referencePageCoverageFailures({ pages, rendered, routed, exemptions });
  if (failures.length) {
    console.error("Reference page coverage:\n" + failures.map((line) => "- " + line).join("\n"));
    process.exit(1);
  }
  const total = pages.filter((page) => page.productionExport).length;
  console.log(
    `Reference page coverage passed: ${total - Object.keys(exemptions).length} of ${total} catalog pages routed and rendered; ${Object.keys(exemptions).length} exempt.`,
  );
}
