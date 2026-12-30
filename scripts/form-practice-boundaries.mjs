import ts from "typescript";

// Forms keep their commands available and explain problems on the field (see Form and useFormValidation).
// A command may still be unavailable for permission, workflow state, "nothing changed" or work in progress.

/** Message composers keep Send unavailable until there is text, as chat products do. */
const composerSend = new Set([
  "src/components/workspace/communication-composer-content.tsx",
  "src/components/workspace/assistant-workspace-page.tsx",
  "apps/reference/virtual-meeting.tsx",
]);

/**
 * Known gaps, shrink only: domain components whose callers pass `valid` today. Migrating them needs
 * Domain entry headroom (68 kB budget, under 0.1 kB left) and a caller-owned error contract.
 */
export const FORM_PRACTICE_GAPS = new Map([
  ["src/components/workspace/facilitated-learning.tsx", 2],
  ["src/components/workspace/facilitated-learning-content.tsx", 1],
  ["src/components/workspace/staff-instruction-pages.tsx", 1],
]);

// A negated emptiness or validity test on input. Double negation ("already has text") and readiness of a
// saved record (a function call) are state, not input.
const inputCondition =
  /(?<!!)!\s*[\w.?[\]"']+\.trim\(\)|\.trim\(\)\.length\s*<|(?<!!)!\s*\w*(?:valid|Valid|ready|Ready)\b(?!\s*\()/;

/** Reports each form-practice violation in one file; counts gap occurrences instead of reporting them. */
export function checkFormPractices(source, file, addViolation, countGap = () => {}) {
  const flag = (node, reason) => {
    if (FORM_PRACTICE_GAPS.has(file)) return countGap(file);
    addViolation(file, "line " + (source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1), reason);
  };
  function tag(node) {
    return ts.isJsxElement(node)
      ? node.openingElement.tagName.getText(source)
      : ts.isJsxSelfClosingElement(node)
        ? node.tagName.getText(source)
        : undefined;
  }
  function visit(node) {
    const opening = ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : undefined;
    const name = tag(node);
    if (opening && name === "Button" && !composerSend.has(file)) {
      for (const attribute of opening.attributes.properties) {
        if (
          ts.isJsxAttribute(attribute) &&
          attribute.name.getText(source) === "disabled" &&
          attribute.initializer &&
          inputCondition.test(attribute.initializer.getText(source))
        )
          flag(
            attribute,
            "A command is unavailable because of missing or invalid input. Keep it available and use useFormValidation to explain the problem on the field.",
          );
      }
    }
    if (ts.isJsxElement(node) && (name === "Field" || name === "label")) {
      const child = node.children.find((item) => tag(item));
      // The library owns checkbox-group anatomy (swatches, icons, 44px rows); consumers use CheckboxField.
      const library = file.startsWith("src/components/");
      if (
        child &&
        tag(child) === "Checkbox" &&
        !(name === "label" && (library || /aria-label=/.test(child.getText(source))))
      )
        flag(
          node,
          (name === "Field" ? "Field puts a checkbox label above the box" : "A raw label wraps a checkbox") +
            ". Use CheckboxField, which places the label beside the box.",
        );
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
