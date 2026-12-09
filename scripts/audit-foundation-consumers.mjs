import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import ts from "typescript";

const typography =
  /(?:^|:)(?:font-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black|serif|sans|mono|\[.*\])|text-(?:xs|sm|base|lg|xl|[2-9]xl|\[(?:\d|length:|size:|var\(--type-).*\])(?:\/.*)?|leading-.*|tracking-.*)$/;
const gap = /(?:^|:)(?:gap(?:-[xy])?|space-[xy])-(?!\[var\(--space-).*$/;
const padding = /(?:^|:)-?p(?:[xysetblr])?-(?!\[var\(--space-).*$/;
const margin = /(?:^|:)-?m(?:[xysetblr])?-(?!auto$|\[var\(--space-).*$/;
const nativeText = /^(?:h[1-6]|p|span|label|legend|dt|dd|caption|small|strong|em|th|td|li)$/;
const textOwner = new Set(["Typography", "Label", "PageTitle"]);
const layouts = new Set(["Stack", "Inline", "Grid"]);
const spacingProperty = /^(?:gap|rowGap|columnGap|padding(?:[A-Z].*)?|margin(?:[A-Z].*)?)$/;
const typeProperty = /^(?:font(?:Family|Size|Weight|Style|VariantNumeric)?|lineHeight|letterSpacing)$/;

function unwrap(node) {
  while (
    node &&
    (ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node) ||
      ts.isNonNullExpression(node))
  ) {
    node = node.expression;
  }
  return node;
}

// Enumerate possible class values, not condition operands. Never execute source or assume
// a computed expression is harmless. Ambiguous and external bindings remain unresolved.
function classValues(node, bindings, seen = new Set()) {
  node = unwrap(node);
  if (!node) return { values: [], unresolved: false };
  const merge = (...parts) => ({
    values: parts.flatMap((part) => part.values),
    unresolved: parts.some((part) => part.unresolved),
  });
  const visit = (child) => classValues(child, bindings, seen);
  if (ts.isJsxExpression(node)) return visit(node.expression);
  if (ts.isStringLiteralLike(node)) return { values: [node.text], unresolved: false };
  if (ts.isConditionalExpression(node)) return merge(visit(node.whenTrue), visit(node.whenFalse));
  if (ts.isBinaryExpression(node)) {
    if (node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return visit(node.right);
    if (
      node.operatorToken.kind === ts.SyntaxKind.BarBarToken ||
      node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken
    ) {
      return merge(visit(node.left), visit(node.right));
    }
  }
  if (ts.isArrayLiteralExpression(node)) return merge(...node.elements.map(visit));
  if (ts.isCallExpression(node) && /^(?:cn|clsx|classNames|twMerge)$/.test(node.expression.getText())) {
    return merge(...node.arguments.map(visit));
  }
  if (ts.isObjectLiteralExpression(node)) {
    return merge(
      ...node.properties.map((property) =>
        ts.isPropertyAssignment(property) && !ts.isComputedPropertyName(property.name)
          ? { values: [property.name.getText().replace(/^['"]|['"]$/g, "")], unresolved: false }
          : { values: [], unresolved: true },
      ),
    );
  }
  if (ts.isIdentifier(node)) {
    if (node.text === "undefined") return { values: [], unresolved: false };
    const candidates = bindings.get(node.text) ?? [];
    if (candidates.length === 1 && candidates[0] && !seen.has(node.text)) {
      return classValues(candidates[0], bindings, new Set([...seen, node.text]));
    }
  }
  if (node.kind === ts.SyntaxKind.FalseKeyword || node.kind === ts.SyntaxKind.NullKeyword) {
    return { values: [], unresolved: false };
  }
  return { values: [], unresolved: true };
}

function owner(file, tag) {
  if (/workspace\/(?:report-|stat-card|geographic-evidence|intelligence-pages)/.test(file)) return "INTELLIGENCE";
  if (/^apps\/reference\//.test(file)) return "REFERENCE-ACCEPTANCE";
  if (/\/(?:card-|.*-card|record-layout|metric-card-layout)\./.test(file)) return "CARD-CLOSURE / FOUNDATIONS";
  if (/\/(?:page-frame|panel-frame)\./.test(file) || tag === "PageTitle") return "HEADERS / FOUNDATIONS";
  if (/field|questionnaire|rubric/.test(file) || tag === "legend" || tag === "label") return "FORMS / FOUNDATIONS";
  if (/table|matrix/.test(file)) return "LISTS-TABLES / FOUNDATIONS";
  if (/button|toolbar|menu|action/.test(file)) return "ACTIONS / FOUNDATIONS";
  if (layouts.has(tag) || tag === "Surface") return "PHYSICAL-LAYOUT / FOUNDATIONS";
  return "FOUNDATIONS";
}

export function auditFoundationSource(source, file = "fixture.tsx") {
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const findings = [];
  const bindings = new Map();
  // File-local const aliases only. Multiple declarations remain unresolved; no cross-file guessing.
  function collect(node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const isConst = (node.parent.flags & ts.NodeFlags.Const) !== 0;
      const values = bindings.get(node.name.text) ?? [];
      values.push(isConst ? node.initializer : undefined);
      bindings.set(node.name.text, values);
    }
    ts.forEachChild(node, collect);
  }
  collect(ast);

  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(ast);
      const attributes = node.attributes.properties;
      const attr = (name) =>
        attributes.find((property) => ts.isJsxAttribute(property) && property.name.getText(ast) === name)?.initializer;
      const line = ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1;
      const add = (kind, value) => findings.push({ file, line, tag, kind, value, owner: owner(file, tag) });
      const classes = classValues(attr("className"), bindings);
      const tokens = [...new Set(classes.values.flatMap((value) => value.split(/\s+/).filter(Boolean)))];
      for (const token of tokens) {
        if (typography.test(token)) {
          add(
            textOwner.has(tag)
              ? "typography-override"
              : nativeText.test(tag)
                ? "native-text-candidate"
                : "type-candidate",
            token,
          );
        }
        if (gap.test(token) || padding.test(token) || margin.test(token)) {
          const conflict = (layouts.has(tag) && gap.test(token)) || (tag === "Surface" && padding.test(token));
          add(conflict ? "canonical-spacing-override" : "spacing-candidate", token);
        }
      }
      if (classes.unresolved) add("unresolved-class-expression", attr("className").getText(ast));
      if (attributes.some(ts.isJsxSpreadAttribute)) add("spread-review", "JSX spread may supply presentation props");
      const style = unwrap(attr("style")?.expression);
      if (style) {
        if (ts.isObjectLiteralExpression(style)) {
          for (const property of style.properties) {
            if (!ts.isPropertyAssignment(property) || ts.isComputedPropertyName(property.name)) {
              add("unresolved-inline-style", property.getText(ast));
              continue;
            }
            const name = property.name.getText(ast).replace(/^['"]|['"]$/g, "");
            if (/^--(?:type-|space-|control-height-|table-cell-|layout-gap)/.test(name)) {
              add("local-token-definition", property.getText(ast));
            } else if (typeProperty.test(name)) {
              add(textOwner.has(tag) ? "typography-override" : "inline-type-candidate", property.getText(ast));
            } else if (spacingProperty.test(name)) {
              const conflict = (layouts.has(tag) && /gap/i.test(name)) || (tag === "Surface" && /^padding/.test(name));
              add(conflict ? "canonical-spacing-override" : "inline-spacing-candidate", property.getText(ast));
            }
          }
        } else {
          add("unresolved-inline-style", style.getText(ast));
        }
      }
      if (/^(?:h[1-6]|label|legend|dt|dd)$/.test(tag) && !attr("data-type")) {
        // Native markup is not inherently a defect. Confirm the owner and inherited semantic role.
        add("native-semantic-review", "Check canonical role or intentional inherited typography");
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  return findings;
}

export function auditFoundationRepository(root = process.cwd()) {
  const scopes = ["src/components", "src/reference/fixtures", "apps/reference"];
  const files = [];
  const findings = [];
  for (const scope of scopes) {
    if (!existsSync(resolve(root, scope))) throw new Error("Missing audit scope: " + scope);
    for (const entry of readdirSync(resolve(root, scope), { recursive: true }).map(String).sort()) {
      const file = scope + "/" + entry.replaceAll("\\", "/");
      if (/(?:^|\/)(?:dist|node_modules|\.wrangler)(?:\/|$)/.test(file)) continue;
      if (!file.endsWith(".tsx") || /\.(?:stories|test|spec)\.tsx$/.test(file)) continue;
      files.push(file);
      findings.push(...auditFoundationSource(readFileSync(resolve(root, file), "utf8"), file));
    }
  }
  const counts = {};
  for (const item of findings) counts[item.kind] = (counts[item.kind] ?? 0) + 1;
  return {
    revision:
      process.env.PROVENANCE_REVISION ??
      execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
    files,
    counts,
    findings,
    limitations: [
      "Source candidates are not verified visual defects. Native HTML and owner-specific geometry may be legitimate.",
      "Computed values, JSX spreads, external bindings and CSS cascade require additional review.",
      "Stories, tests, CSS rules and downstream package consumers are not included in this TSX inventory.",
      "Zero candidates is not integrated or independent acceptance.",
    ],
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const report = auditFoundationRepository();
  mkdirSync("artifacts", { recursive: true });
  writeFileSync("artifacts/foundation-consumers.json", JSON.stringify(report, null, 2) + "\n");
  console.log("Foundation consumer audit:", report.revision, report.files.length, "files");
  console.log(JSON.stringify(report.counts, null, 2));
}
