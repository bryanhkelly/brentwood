import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import ts from "typescript";
import { dispositionFor } from "./foundation-dispositions.mjs";
import {
  foundationClassConflict,
  isFoundationTypeUtility,
  isFoundationGapUtility,
  isFoundationPaddingUtility,
  normalizeFoundationUtility,
} from "../src/lib/foundation-style.ts";

const gap = /(?:^|:)(?:gap(?:-[xy])?|space-[xy])-(?!\[var\(--space-).*$/;
const padding = /(?:^|:)-?p(?:[xysetblr])?-(?!\[var\(--space-).*$/;
const margin = /(?:^|:)-?m(?:[xysetblr])?-(?!auto$|\[var\(--space-).*$/;
const nativeText = /^(?:h[1-6]|p|span|label|legend|dt|dd|caption|small|strong|em|th|td|li)$/;
const textOwner = new Set(["Typography", "Label", "PageTitle", "Button"]);
const layouts = new Set(["Stack", "Inline", "Grid"]);
const spacingProperty =
  /^(?:gap|rowGap|columnGap|gridGap|gridRowGap|gridColumnGap|padding(?:[A-Z].*)?|margin(?:[A-Z].*)?)$/;
const typeProperty = /^(?:font(?:[A-Z].*)?|lineHeight|letterSpacing)$/;
// Colors come from semantic tokens in the canonical stylesheet. A palette utility, white/black,
// or a literal hex/rgb/hsl value in a component bypasses theming (dark, forced colors, brand).
const colorUtility =
  /(?:^|:)(?:text|bg|border(?:-[xysetblr])?|from|via|to|fill|stroke|ring|outline|decoration|divide|placeholder|caret|accent|shadow)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}|\[(?:#|rgba?\(|hsla?\(|oklch\(|color:#).*\])(?:\/\d+)?$/;
const literalColorValue = /^(?:#[0-9a-fA-F]{3,8}|(?:rgba?|hsla?|oklch)\(.*\))$/;

const unknownToken = "\u0000";
const presentationProps = new Set(["className", "style", "class", "css", "sx"]);

function joinClassParts(parts) {
  let values = [""];
  let unresolved = false;
  for (const part of parts) {
    const alternatives = part.unresolved ? [...part.values, unknownToken] : part.values;
    const next = values.flatMap((left) => (alternatives.length ? alternatives : [""]).map((right) => left + right));
    unresolved ||= part.unresolved || next.length > 64;
    values = next.slice(0, 64);
  }
  return { values, unresolved };
}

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

function objectPropertyValues(node, key, bindings, seen) {
  node = unwrap(node);
  if (!node) return { nodes: [], unresolved: true };
  if (ts.isIdentifier(node)) {
    const candidates = bindings.get(node.text) ?? [];
    if (candidates.length !== 1 || seen.has(node.text)) return { nodes: [], unresolved: true };
    return objectPropertyValues(candidates[0], key, bindings, new Set([...seen, node.text]));
  }
  if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
    const parentKey = ts.isPropertyAccessExpression(node)
      ? node.name.text
      : node.argumentExpression && ts.isStringLiteralLike(unwrap(node.argumentExpression))
        ? unwrap(node.argumentExpression).text
        : undefined;
    const parents = objectPropertyValues(node.expression, parentKey, bindings, seen);
    const selected = parents.nodes.map((parent) => objectPropertyValues(parent, key, bindings, seen));
    return {
      nodes: selected.flatMap((item) => item.nodes),
      unresolved: parents.unresolved || selected.some((item) => item.unresolved),
    };
  }
  if (!ts.isObjectLiteralExpression(node)) return { nodes: [], unresolved: true };
  const properties = node.properties;
  if (
    properties.some(
      (property) =>
        !ts.isPropertyAssignment(property) ||
        ts.isComputedPropertyName(property.name) ||
        (!ts.isIdentifier(property.name) && !ts.isStringLiteralLike(property.name)),
    )
  ) {
    return { nodes: [], unresolved: true };
  }
  const selected = key ? properties.filter((property) => property.name.text === key) : properties;
  return { nodes: selected.map((property) => property.initializer), unresolved: selected.length === 0 };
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
  if (ts.isTemplateExpression(node)) {
    const literal = (text) => ({ values: [text], unresolved: false });
    return joinClassParts([
      literal(node.head.text),
      ...node.templateSpans.flatMap((span) => [visit(span.expression), literal(span.literal.text)]),
    ]);
  }
  if (ts.isBinaryExpression(node)) {
    if (node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      return joinClassParts([visit(node.left), visit(node.right)]);
    }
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
  if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
    const key = ts.isPropertyAccessExpression(node)
      ? node.name.text
      : node.argumentExpression && ts.isStringLiteralLike(unwrap(node.argumentExpression))
        ? unwrap(node.argumentExpression).text
        : undefined;
    const selected = objectPropertyValues(node.expression, key, bindings, seen);
    const resolved = selected.nodes.map((property) => classValues(property, bindings, seen));
    return {
      values: resolved.flatMap((item) => item.values),
      unresolved: selected.unresolved || resolved.some((item) => item.unresolved),
    };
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

// Recover presentation props from known object literals without guessing unknown object shapes.
function spreadProperties(node, bindings, seen = new Set()) {
  node = unwrap(node);
  if (node && ts.isIdentifier(node)) {
    const candidates = bindings.get(node.text) ?? [];
    if (candidates.length === 1 && candidates[0] && !seen.has(node.text)) {
      return spreadProperties(candidates[0], bindings, new Set([...seen, node.text]));
    }
  }
  if (!node || !ts.isObjectLiteralExpression(node)) return { properties: [], unresolved: true };
  const properties = [];
  let unresolved = false;
  for (const property of node.properties) {
    if (ts.isSpreadAssignment(property)) {
      const nested = spreadProperties(property.expression, bindings, seen);
      properties.push(...nested.properties);
      unresolved ||= nested.unresolved;
      continue;
    }
    if (!property.name || ts.isComputedPropertyName(property.name)) {
      unresolved = true;
      continue;
    }
    const name = property.name.getText().replace(/^['"]|['"]$/g, "");
    if (!presentationProps.has(name)) continue;
    if (ts.isPropertyAssignment(property)) properties.push({ name, value: property.initializer });
    else if (ts.isShorthandPropertyAssignment(property)) properties.push({ name, value: property.name });
    else unresolved = true;
  }
  return { properties, unresolved };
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
  // Do not resolve a name if another lexical declaration could shadow it. This is
  // deliberately conservative; it is not a full cross-file type checker.
  function bind(name, initializer) {
    if (!name) return;
    if (ts.isIdentifier(name)) {
      const values = bindings.get(name.text) ?? [];
      values.push(initializer);
      bindings.set(name.text, values);
    } else if (ts.isObjectBindingPattern(name) || ts.isArrayBindingPattern(name)) {
      for (const element of name.elements) {
        if (ts.isBindingElement(element)) bind(element.name, undefined);
      }
    }
  }
  function collect(node) {
    if (ts.isVariableDeclaration(node)) {
      const isConst = (node.parent.flags & ts.NodeFlags.Const) !== 0;
      bind(node.name, isConst ? node.initializer : undefined);
    } else if (
      ts.isParameter(node) ||
      ts.isFunctionDeclaration(node) ||
      ts.isFunctionExpression(node) ||
      ts.isClassDeclaration(node) ||
      ts.isClassExpression(node) ||
      ts.isImportSpecifier(node) ||
      ts.isImportClause(node) ||
      ts.isNamespaceImport(node)
    ) {
      bind(node.name, undefined);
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
      const spreadValues = [];
      for (const spread of attributes.filter(ts.isJsxSpreadAttribute)) {
        const review = spreadProperties(spread.expression, bindings);
        const expression = spread.expression.getText(ast);
        add(review.unresolved || review.properties.length ? "spread-review" : "spread-data-only", expression);
        spreadValues.push(...review.properties);
      }
      const inputs = (name) => [
        ...spreadValues.filter((property) => property.name === name).map((property) => property.value),
        ...attributes
          .filter((property) => ts.isJsxAttribute(property) && property.name.getText(ast) === name)
          .map((property) => property.initializer)
          .filter(Boolean),
      ];
      const classes = inputs("className").map((input) => ({ input, ...classValues(input, bindings) }));
      const tokens = [
        ...new Set(
          classes
            .flatMap((entry) => entry.values)
            .flatMap((value) => value.split(/\s+/))
            .filter((value) => value && !value.includes(unknownToken)),
        ),
      ];
      for (const token of tokens) {
        const utility = normalizeFoundationUtility(token);
        const conflict = foundationClassConflict(tag, token);
        if (conflict) {
          add(conflict, token);
        } else if (colorUtility.test(utility)) {
          add("literal-color", token);
        } else if (isFoundationTypeUtility(utility)) {
          add(nativeText.test(tag) ? "native-text-candidate" : "type-candidate", token);
        } else if (
          gap.test(utility) ||
          padding.test(utility) ||
          margin.test(utility) ||
          (isFoundationGapUtility(utility) && !utility.includes("[var(--space-")) ||
          (isFoundationPaddingUtility(utility) && !utility.includes("[var(--space-"))
        ) {
          add("spacing-candidate", token);
        }
      }
      for (const entry of classes) {
        if (entry.unresolved) add("unresolved-class-expression", entry.input.getText(ast));
      }
      for (const name of ["class", "css", "sx"]) {
        for (const input of inputs(name)) add("alternate-presentation-prop", name + ": " + input.getText(ast));
      }
      for (const input of inputs("style")) {
        const style = unwrap(ts.isJsxExpression(input) ? input.expression : input);
        if (!style) continue;
        if (ts.isObjectLiteralExpression(style)) {
          for (const property of style.properties) {
            if (
              (!ts.isPropertyAssignment(property) && !ts.isShorthandPropertyAssignment(property)) ||
              ts.isComputedPropertyName(property.name)
            ) {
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
          // A style routed through the shared guard is checked at render; the scanner records it as guarded.
          const guarded =
            ts.isCallExpression(style) &&
            ts.isIdentifier(style.expression) &&
            style.expression.text === "foundationStyle";
          add(guarded ? "foundation-guarded" : "unresolved-inline-style", style.getText(ast));
        }
      }
      if (/^(?:h[1-6]|label|legend|dt|dd)$/.test(tag) && !attr("data-type")) {
        const literal = attr("className");
        if (literal && ts.isStringLiteral(literal) && literal.text === "sr-only") {
          add("native-semantic-owned", "Visually hidden accessible name or heading: sr-only");
        } else if (
          ts.isJsxElement(node.parent) &&
          node.parent.children.some(
            (child) => ts.isJsxElement(child) && child.openingElement.tagName.getText(ast) === "Typography",
          )
        ) {
          add("native-semantic-owned", "Native semantic element contains canonical Typography");
        } else {
          add("native-semantic-review", "Check canonical role or intentional inherited typography");
        }
      }
    }
    // A named color in an SVG color attribute (stroke="white") bypasses tokens like a hex value.
    const namedColorAttribute =
      ts.isStringLiteral(node) &&
      ts.isJsxAttribute(node.parent) &&
      /^(?:fill|stroke|color|stopColor|floodColor|lightingColor)$/.test(node.parent.name.getText(ast)) &&
      /^(?:white|black)$/i.test(node.text.trim());
    if (
      ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
        literalColorValue.test(node.text.trim())) ||
      namedColorAttribute
    ) {
      const line = ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1;
      findings.push({
        file,
        line,
        tag: "literal",
        kind: "literal-color",
        value: node.text,
        owner: owner(file, "literal"),
      });
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  return findings;
}

// The authored CSS inventory is intentionally separate from TSX counts. It reports
// declarations for review, including canonical owner rules; it does not infer cascade
// or classify a hardcoded value as a defect solely because it is a literal.
export function auditFoundationStylesheet(source, file = "fixture.css") {
  const findings = [];
  const masked = source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));
  const properties =
    /(?:^|[;{\n])\s*((?:--(?:type-|space-|text-|font-|control-height-|table-cell-|layout-gap)[\w-]*)|(?:font(?:-[\w-]+)?|line-height|letter-spacing|(?:row-|column-)?gap|padding(?:-[\w-]+)?|margin(?:-[\w-]+)?))\s*:\s*([^;{}]+)(?=;|})/g;
  for (const match of masked.matchAll(properties)) {
    const property = match[1];
    const value = match[2].trim();
    const offset = match.index + match[0].indexOf(property);
    const line = masked.slice(0, offset).split("\n").length;
    const token = property.startsWith("--");
    const kind = token
      ? "css-token-definition"
      : /^(?:font|line-height|letter-spacing)/.test(property)
        ? "css-typography-declaration"
        : "css-spacing-declaration";
    findings.push({ file, line, kind, property, value, owner: "FOUNDATIONS / component owner" });
  }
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
  const dispositions = {};
  for (const item of findings) {
    item.disposition = dispositionFor(item) ?? { status: "unclassified" };
    const key = item.disposition.status + " " + (item.disposition.owner ?? "none");
    dispositions[key] = (dispositions[key] ?? 0) + 1;
  }
  const stylesheetFiles = readdirSync(resolve(root, "src"), { recursive: true })
    .map((entry) => "src/" + String(entry).replaceAll("\\", "/"))
    .filter((file) => file.endsWith(".css"))
    .sort();
  const stylesheetFindings = stylesheetFiles.flatMap((file) =>
    auditFoundationStylesheet(readFileSync(resolve(root, file), "utf8"), file),
  );
  const stylesheetCounts = {};
  for (const item of stylesheetFindings) stylesheetCounts[item.kind] = (stylesheetCounts[item.kind] ?? 0) + 1;
  return {
    revision:
      process.env.PROVENANCE_REVISION ??
      execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
    files,
    counts,
    dispositions,
    findings,
    stylesheets: { files: stylesheetFiles, counts: stylesheetCounts, findings: stylesheetFindings },
    limitations: [
      "Source candidates are not verified visual defects. Native HTML and owner-specific geometry may be legitimate.",
      "Computed values, unresolved JSX spreads, external bindings and CSS cascade require additional review.",
      "Spread-data-only and native-semantic-owned are source-evidenced dispositions, not independent visual acceptance.",
      "Stories, tests and downstream package consumers are not included in this TSX inventory.",
      "The separate authored src CSS declaration inventory is lexical, not a CSS parser or computed cascade analysis.",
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
  console.log("Dispositions:", JSON.stringify(report.dispositions, null, 2));
  console.log("Authored stylesheet inventory:", report.stylesheets.files.length, "files");
  console.log(JSON.stringify(report.stylesheets.counts, null, 2));
}
