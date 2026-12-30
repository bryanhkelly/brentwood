import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

/**
 * Checks the words people read. See docs/CONTENT-STANDARD.md.
 * It reads JSX text, visible props and other sentence-like strings, not code, comments or tests.
 */
const root = resolve(fileURLToPath(new URL("..", import.meta.url)));

/** System words, and what to write instead. */
export const systemWords = [
  [/\bcanonical\b/i, "leave it out, or name the source"],
  [/\bprojections?\b/i, "leave it out, or say 'list'"],
  [/\blineage\b/i, "history"],
  [/\breadbacks?\b/i, "leave it out"],
  [/\bimmutable\b/i, "say 'cannot be changed' when it matters"],
  [/\b(?:server|API)(?:-\w+)?\b/, "say what happened, not which system did it"],
  [/\bactors?\b/i, "person, or 'you'"],
  [/\bentitlements?\b/i, "access"],
  [/\bidempoten\w*/i, "leave it out"],
  [/\bcommand cent(?:er|re)\b/i, "home"],
  [/\brepresented (?:context|subject|learner|local|pilot|class|SHCU)/i, "name the person"],
  [/\bscoped\b/i, "leave it out, or name the place"],
  [/\bbounded (?:view|collection)\b/i, "say there are more"],
  [/\bstandalone facts?\b|\bseparate facts?\b|\bdistinct facts?\b/i, "say what the person needs to know"],
  [/\bauthori[sz]ed (?!by\b|for\b|to\b)/i, "approved, or leave it out"],
  [
    /\b(?:Person|Class|Launch|Tag|Learner|Student|Policy|Relationship|Recipient|Website|Evidence) ID\b/,
    "let people choose by name",
  ],
  [/\bJSON\b/, "use ordinary fields"],
];
/** Dates in the format machines use. Write them with formatDate. */
const machineDate = /\b\d{4}-\d{2}-\d{2}\b/;

const visibleProps =
  /^(?:title|label|description|detail|message|heading|notice|placeholder|hint|empty|help|summary|caption|subtitle|context|submitLabel|confirmLabel|aria-label|accessibleLabel|purpose|text|body|note|action|reason)$/;

/** Every visible string in one source file, as `{ line, text }`. */
export function visibleText(path, source) {
  const file = ts.createSourceFile(
    path,
    source,
    ts.ScriptTarget.Latest,
    true,
    path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const found = [];
  const add = (node, raw, always) => {
    const text = raw.replace(/\s+/g, " ").trim();
    // A label, or a sentence. Single tokens are identifiers.
    if (!text || !(always || (/^[A-Z.,]/.test(text) && / /.test(text)))) return;
    found.push({ line: file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1, text });
  };
  const visit = (node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || ts.isTypeNode(node)) return;
    if (ts.isThrowStatement(node)) return;
    if (ts.isJsxText(node)) add(node, node.text, true);
    else if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      const parent = node.parent;
      const name =
        ts.isPropertyAssignment(parent) || ts.isJsxAttribute(parent)
          ? parent.name.getText(file).replace(/["']/g, "")
          : "";
      if (!/^(?:className|href|src|id|key|value|name)$/.test(name))
        add(node, node.text, visibleProps.test(name) && / /.test(node.text));
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

/** Problems in one visible string. */
export function copyProblems(text) {
  const problems = [];
  for (const [pattern, advice] of systemWords) {
    const match = pattern.exec(text);
    if (match) problems.push(`"${match[0].trim()}": ${advice}`);
  }
  if (machineDate.test(text)) problems.push("machine date: use formatDate");
  return problems;
}

/** Owned by the analytics workstream, or developer-facing contract text that no page shows. */
const excluded = [
  /^src\/components\/workspace\/(?:report-|stat-card|geographic-evidence)/,
  /^src\/reference\/(?:analytical-report|geographic-reporting|institutional-reporting|executive-dashboard)/,
  /^src\/reference\/fixtures\/(?:analytical-report|geographic-reporting|institutional-reporting|executive-dashboard)-example/,
  // Developer documentation and component demonstrations, not product pages.
  /^src\/components\/.*\.stories\.tsx$/,
  /^src\/design-system\//,
  /^src\/reference\/(?:component-catalog|welcome|developer-guide)\.stories\.tsx$/,
  /\.test\.tsx?$|-test\.mjs$|\.d\.ts$/,
  /^apps\/reference\/(?:.*-operations\.ts|interaction-contract\.ts|sdk-.*|.*sdk.*)$/,
  /\/(?:dist|generated|node_modules)\//,
];

function sources(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === "node_modules" || entry.name === "dist" ? [] : sources(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const failures = [];
  let checked = 0;
  for (const path of ["src", "apps/reference"].flatMap((directory) => sources(join(root, directory)))) {
    const name = relative(root, path).replaceAll("\\", "/");
    if (excluded.some((pattern) => pattern.test(name))) continue;
    checked += 1;
    for (const { line, text } of visibleText(name, readFileSync(path, "utf8")))
      for (const problem of copyProblems(text)) failures.push(`${name}:${line} ${problem}\n    ${text.slice(0, 160)}`);
  }
  if (failures.length) {
    console.error(`${failures.join("\n")}\n\n${failures.length} copy problems. See docs/CONTENT-STANDARD.md.`);
    process.exit(1);
  }
  console.log(`Copy check passed: ${checked} files.`);
}
