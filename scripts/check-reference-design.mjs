import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const app = path.join(root, "apps/reference");
const fixtures = path.join(root, "src/reference/fixtures");
const publicStyles = new Set(["../../src/library.css", "../../src/fonts.css"]);
const overrides = new Set(["className", "style", "class", "css", "sx"]);
const nativeControls = new Set(["button", "input", "select", "textarea", "a", "h1", "h2", "h3", "h4", "h5", "h6"]);
const relative = (file) => path.relative(root, file).split(path.sep).join("/");
const direct = [];
const inherited = [];
const seen = new Set();

function resolveLocal(file, specifier) {
  if (!specifier.startsWith(".")) return undefined;
  const candidate = path.resolve(path.dirname(file), specifier);
  return [candidate, candidate + ".ts", candidate + ".tsx", path.join(candidate, "index.ts")].find(
    (item) => /\.tsx?$/.test(item) && existsSync(item),
  );
}

function scan(file, target) {
  if (seen.has(file)) return;
  seen.add(file);
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const add = (node, reason) => {
    const position = source.getLineAndCharacterOfPosition(node.getStart(source));
    target.push({ file: relative(file), line: position.line + 1, reason });
  };
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const module = node.moduleSpecifier;
      if (module && ts.isStringLiteralLike(module)) {
        const specifier = module.text;
        if (/\.css(?:\?|$)/.test(specifier) && !publicStyles.has(specifier)) {
          add(node, "Noncanonical stylesheet: " + specifier);
        }
        if (
          target === direct &&
          !node.importClause?.isTypeOnly &&
          (/src\/components\//.test(specifier) ||
            /src\/index(?:\.ts)?$/.test(specifier) ||
            (specifier.startsWith("@becomuna/brentwood/") &&
              !["@becomuna/brentwood/styles.css", "@becomuna/brentwood/fonts.css"].includes(specifier)))
        ) {
          add(node, "Private design-system import: " + specifier);
        }
        const resolved = resolveLocal(file, specifier);
        if (resolved?.startsWith(fixtures + path.sep)) scan(resolved, inherited);
      }
    }
    if (ts.isJsxAttribute(node) && overrides.has(node.name.getText(source))) {
      add(node, "Local visual override: " + node.name.getText(source));
    }
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      nativeControls.has(node.tagName.getText(source))
    ) {
      add(node, "Native presentation/control instead of canonical component: " + node.tagName.getText(source));
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

for (const entry of readdirSync(app, { recursive: true }).map(String).sort()) {
  if (entry.split(path.sep).some((part) => ["dist", "node_modules", ".wrangler"].includes(part))) continue;
  const file = path.join(app, entry);
  if (/\.tsx?$/.test(entry) && !/\.test\.ts$/.test(entry)) scan(file, direct);
  if (/\.css$/.test(entry)) direct.push({ file: relative(file), line: 1, reason: "Local reference stylesheet" });
}
mkdirSync("artifacts", { recursive: true });
writeFileSync(
  "artifacts/reference-design-compliance.json",
  JSON.stringify(
    {
      directViolations: direct,
      inheritedFixtureFindings: inherited,
      scannedFiles: [...seen].map(relative).sort(),
    },
    null,
    2,
  ) + "\n",
);
console.log("Reference design:", direct.length, "direct violations;", inherited.length, "inherited fixture findings.");
for (const finding of [...direct, ...inherited]) console.log(finding.file + ":" + finding.line + " " + finding.reason);
if (direct.length || (process.argv.includes("--strict") && inherited.length)) process.exitCode = 1;
