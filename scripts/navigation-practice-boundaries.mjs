import ts from "typescript";
import { ANALYTICS_SOURCE } from "./public-api-freeze.mjs";

// Navigation has one implementation per job: ContentTabs switches in-page views, ProductNavigation and
// RelatedNavigation link to destinations, Breadcrumbs and BackNavigation return, PreviousNextNavigation pages
// through a sequence, and GuidedSetupShell steps through a flow. Two hand-built patterns duplicate them:
//   - a raw ARIA tab strip (role="tablist" or role="tab") outside the shared TabList;
//   - a <nav> whose buttons mark the current item with aria-current, which is a view switcher without tab
//     semantics or keyboard support.

/** The navigation components themselves, which own these patterns. */
const OWNERS = /src\/components\/(?:workspace\/tab-list|ui\/pagination)\.tsx$/;

/** Known gaps, shrink only. */
export const NAVIGATION_PRACTICE_GAPS = new Map([
  // A gated step sequence (later steps unlock as earlier ones finish) inside a panel; it belongs with guided setup.
  ["src/components/workspace/outreach-workspace-content.tsx", 1],
]);

export function isNavigationScope(file) {
  return (
    !/\.stories\.tsx$/.test(file) &&
    !ANALYTICS_SOURCE.test(file) &&
    !OWNERS.test(file) &&
    (file.startsWith("src/components/") || file.startsWith("apps/reference/") || file.startsWith("src/reference/"))
  );
}

/** Reports each hand-built navigation pattern in one file; counts gap occurrences instead of reporting them. */
export function checkNavigationPractices(source, file, addViolation, countGap = () => {}) {
  if (!isNavigationScope(file)) return;
  const tag = (node) =>
    ts.isJsxElement(node)
      ? node.openingElement.tagName.getText(source)
      : ts.isJsxSelfClosingElement(node)
        ? node.tagName.getText(source)
        : undefined;
  const attributes = (node) => (ts.isJsxElement(node) ? node.openingElement : node).attributes.properties;
  const attribute = (node, name) => attributes(node).find((item) => item.name?.getText(source) === name);
  const report = (node, message) => {
    if (NAVIGATION_PRACTICE_GAPS.has(file)) return countGap(file);
    addViolation(file, "line " + (source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1), message);
  };
  function isViewSwitch(node) {
    const current = attribute(node, "aria-current");
    if (!current) return false;
    const value = current.initializer?.getText(source) ?? '"true"';
    // Playback position and calendar dates are not in-page view switches.
    if (/"time"|"date"/.test(value) && !/"step"|"page"|"true"|"location"/.test(value)) return false;
    return true;
  }
  function hasCurrentButton(node) {
    let found = false;
    (function walk(child) {
      if (found) return;
      if ((ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) && tag(child) === "Button")
        if (isViewSwitch(child)) found = true;
      ts.forEachChild(child, walk);
    })(node);
    return found;
  }
  function visit(node) {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const role = attribute(node, "role")?.initializer?.getText(source);
      if (role === '"tablist"' || role === '"tab"')
        report(node, "A hand-built tab strip. Use ContentTabs, which owns tab semantics and arrow-key movement.");
      else if (tag(node) === "nav" && hasCurrentButton(node))
        report(
          node,
          "Buttons marked aria-current inside <nav> switch views without tab semantics. Use ContentTabs for in-page views or GuidedSetupShell for steps.",
        );
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
