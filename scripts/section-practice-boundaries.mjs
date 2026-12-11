import ts from "typescript";
import { ANALYTICS_SOURCE } from "./public-api-freeze.mjs";

// Pages compose sections from PageSection (open), Panel (framed) and DisclosureSection (expandable).
// A heading hand-built from Typography at the top of a Stack, section or div, followed by content, is a
// second section implementation. Component internals (dialogs, cards, fields) are not pages and are out of scope.

/** Page compositions: library page modules, the reference application and its fixtures. */
export function isPageComposition(file) {
  return (
    !/\.stories\.tsx$/.test(file) &&
    !ANALYTICS_SOURCE.test(file) &&
    !/intelligence-pages/.test(file) &&
    (/^src\/components\/workspace\/[^/]*-pages?\.tsx$/.test(file) ||
      file.startsWith("apps/reference/") ||
      file.startsWith("src/reference/fixtures/"))
  );
}

/** Known gaps, shrink only: sections whose heading is not plain text or whose container carries its own labelling. */
export const SECTION_PRACTICE_GAPS = new Map([
  ["apps/reference/assignment-workflow.tsx", 2],
  ["apps/reference/class-materials.tsx", 1],
  ["apps/reference/class-proposal-setup.tsx", 1],
  ["src/components/workspace/assistant-workspace-page.tsx", 2],
  ["src/components/workspace/campaign-detail-page.tsx", 1],
  ["src/components/workspace/curriculum-page.tsx", 1],
  ["src/components/workspace/teaching-dashboard-page.tsx", 2],
  // Domain entry modules: under 0.1 kB left, and PageSection costs about 0.2 kB there.
  ["src/components/workspace/learner-class-page.tsx", 1],
  ["src/components/workspace/staff-instruction-pages.tsx", 2],
  ["src/reference/fixtures/facilitated-learning-example.tsx", 1],
  ["src/reference/fixtures/instructional-workspace-example.tsx", 4],
  ["src/reference/fixtures/relationship-example.tsx", 1],
]);

const containers = new Set(["Stack", "section", "div"]);

/** Reports each hand-built page section in one file; counts gap occurrences instead of reporting them. */
export function checkSectionPractices(source, file, addViolation, countGap = () => {}) {
  if (!isPageComposition(file)) return;
  const tag = (node) =>
    ts.isJsxElement(node)
      ? node.openingElement.tagName.getText(source)
      : ts.isJsxSelfClosingElement(node)
        ? node.tagName.getText(source)
        : undefined;
  const headingLevel = (node) => {
    const attributes = (ts.isJsxElement(node) ? node.openingElement : node).attributes.properties;
    const as = attributes.find((attribute) => attribute.name?.getText(source) === "as");
    return as?.initializer?.getText(source);
  };
  function visit(node) {
    // A title block inside a row (heading and its description beside status or commands) is a header, not a section.
    const inRow = !!node.parent && ts.isJsxElement(node.parent) && tag(node.parent) === "Inline";
    // The root of a layout slot (navigation={...}, inspector={...}) is that pane; the layout already names its region.
    const paneRoot =
      !!node.parent && ts.isJsxExpression(node.parent) && !!node.parent.parent && ts.isJsxAttribute(node.parent.parent);
    if (ts.isJsxElement(node) && containers.has(tag(node)) && !inRow && !paneRoot) {
      const children = node.children.filter((child) => tag(child) || (ts.isJsxExpression(child) && child.expression));
      const [first, ...content] = children;
      if (first && tag(first) === "Typography" && /^"h[23]"$/.test(headingLevel(first) ?? "") && content.length) {
        if (SECTION_PRACTICE_GAPS.has(file)) countGap(file);
        else
          addViolation(
            file,
            "line " + (source.getLineAndCharacterOfPosition(first.getStart(source)).line + 1),
            "A section heading is hand-built from Typography. Use PageSection (open), Panel (framed) or DisclosureSection (expandable).",
          );
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
