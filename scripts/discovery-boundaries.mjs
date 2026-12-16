import ts from "typescript";

const RETIRED_EDITORIAL_NAMES = new Set(["RotatingDashboardBanner", "DashboardBannerItem"]);
const DISCOVERY_FILES = /(?:discovery-page\.stories\.tsx|learning-discovery\.tsx)$/;

/** Enforce one editorial owner and canonical delegation for the reference discovery composition. */
export function checkDiscoveryPractices(source, file, addViolation) {
  const line = (node) => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  function visit(node) {
    if (ts.isIdentifier(node) && RETIRED_EDITORIAL_NAMES.has(node.text)) {
      addViolation(
        file,
        "line " + line(node),
        "Use EditorialFeature and EditorialFeatureItem; retired discovery/editorial names must not return.",
      );
    }
    if (ts.isFunctionDeclaration(node) && node.name?.text === "LearningDiscovery" && node.body) {
      if (!/<DiscoveryCollection\b/.test(node.body.getText(source))) {
        addViolation(
          file,
          "line " + line(node),
          "LearningDiscovery must delegate presentation to DiscoveryCollection.",
        );
      }
    }
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && DISCOVERY_FILES.test(file)) {
      if (node.tagName.getText(source) === "EditorialFeature") {
        const automatic = node.attributes.properties.some(
          (attribute) => ts.isJsxAttribute(attribute) && attribute.name.getText(source) === "autoAdvance",
        );
        if (automatic) {
          addViolation(
            file,
            "line " + line(node),
            "Discovery editorial features use intentional navigation, never automatic rotation.",
          );
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
