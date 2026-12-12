import ts from "typescript";

const nativePopoverOwners = new Set([
  "src/components/ui/popover.tsx",
  "src/components/ui/menu.tsx",
  "src/components/ui/tooltip.tsx",
  "src/components/ui/combobox.tsx",
  "src/components/ui/multiselect.tsx",
]);
const removedModalProps = new Set(["className", "label", "labelledBy", "describedBy"]);

/** Enforce the single native-overlay engine and the structured public contracts. */
export function checkOverlayPractices(source, file, addViolation) {
  function visit(node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteralLike(node.moduleSpecifier)) {
      const specifier = node.moduleSpecifier.text;
      if (specifier.includes("context-tray"))
        addViolation(
          file,
          specifier,
          "The removed ContextTray module path is not available; import Drawer from drawer.",
        );
      const named = node.importClause?.namedBindings;
      if (named && ts.isNamedImports(named)) {
        for (const element of named.elements) {
          const imported = element.propertyName?.text ?? element.name.text;
          if (imported === "ContextTray")
            addViolation(file, imported, "ContextTray was removed; migrate the consumer to Drawer.");
          if (
            imported === "ModalFrame" &&
            file !== "src/components/workspace/drawer.tsx" &&
            file !== "src/components/ui/modal.tsx"
          )
            addViolation(file, imported, "ModalFrame is internal; consumers must use Modal or Drawer.");
        }
      }
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source);
      const attributes = node.attributes.properties.filter(ts.isJsxAttribute);
      const names = new Set(attributes.map((attribute) => attribute.name.getText(source)));
      if (tag === "dialog" && file !== "src/components/ui/modal-frame.tsx")
        addViolation(file, tag, "Only Modal owns native dialog markup and modality.");
      if (names.has("popover") && !nativePopoverOwners.has(file))
        addViolation(
          file,
          "popover",
          "Only canonical anchored-overlay primitives may own the native popover attribute.",
        );
      if (tag === "Modal") {
        for (const name of names)
          if (removedModalProps.has(name))
            addViolation(
              file,
              `Modal ${name}`,
              "Use the structured title/description anatomy; presentation overrides are not public.",
            );
      }
      if ((tag === "Drawer" || tag === "SupplementalPanel") && names.has("className"))
        addViolation(
          file,
          `${tag} className`,
          "Overlay and supplemental-panel presentation is owned by the canonical component.",
        );
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

/** Positive checks prevent enforcement from passing merely because implementations were deleted. */
export function checkOverlayOwners(readFile, addViolation) {
  const expectations = [
    ["src/components/ui/modal-frame.tsx", /<dialog[\s>]/, "Modal owns the native dialog."],
    ["src/components/ui/modal-frame.tsx", /aria-labelledby=\{titleId\}/, "Modal links its visible title."],
    ["src/components/ui/modal-frame.tsx", /overflow-y-auto overscroll-contain/, "Modal owns the scrollable body."],
    ["src/components/workspace/drawer.tsx", /<ModalFrame/, "Drawer delegates to the canonical dialog engine."],
    ["src/components/workspace/guidance-patterns.tsx", /<SupplementalPanel/, "Guidance uses shared dock chrome."],
    [
      "src/components/workspace/assistant-workspace-page.tsx",
      /<SupplementalPanel/,
      "Docked Ask uses shared dock chrome.",
    ],
    [
      "apps/reference/instructor-message-panel.tsx",
      /<SupplementalPanel/,
      "Instructor messaging uses shared dock chrome.",
    ],
  ];
  for (const [file, pattern, requirement] of expectations) {
    if (!pattern.test(readFile(file))) addViolation(file, "OVERLAY_OWNERS", requirement);
  }
}
