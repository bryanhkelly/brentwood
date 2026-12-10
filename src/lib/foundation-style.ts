import type { CSSProperties } from "react";

type FoundationStyleOwner = "Typography" | "Label" | "Stack" | "Inline" | "Grid" | "Surface";

/** Guard only owned inline properties. Composition geometry and unrelated native styles remain available. */
export function foundationStyle(owner: FoundationStyleOwner, style: CSSProperties | undefined) {
  if (!style) return style;
  for (const property of Object.keys(style)) {
    const token = /^--(?:type-|space-|control-height-|table-cell-|layout-gap)/.test(property);
    const typography =
      (owner === "Typography" || owner === "Label") && /^(?:font(?:[A-Z].*)?|lineHeight|letterSpacing)$/.test(property);
    const gap =
      (owner === "Stack" || owner === "Inline" || owner === "Grid") &&
      /^(?:gap|rowGap|columnGap|gridGap|gridRowGap|gridColumnGap)$/.test(property);
    const padding = owner === "Surface" && /^padding(?:[A-Z].*)?$/.test(property);
    if (token || typography || gap || padding) {
      throw new Error(owner + ": inline " + property + " is owned by the Brentwood foundation contract.");
    }
  }
  return style;
}
