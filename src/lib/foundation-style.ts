import type { CSSProperties } from "react";

type FoundationStyleOwner =
  "Typography" | "Label" | "PageTitle" | "Button" | "ProductIcon" | "Stack" | "Inline" | "Grid" | "Surface";

// Shared with the AST audit. Recognize known competing utilities, not arbitrary
// user-defined class names or unrelated composition properties.
const typographyUtility =
  /(?:^|:)(?:font-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black|serif|sans|mono|\[.*\]|\(.*\))|text-(?:[23]xs|xs|sm|base|lg|xl|section|[2-9]xl|\[(?:\d|length:|size:|var\(--type-).*\]|\((?:length:|size:|--type-).*\))(?:\/.*)?|leading-.*|tracking-.*)$/;
const gapUtility = /(?:^|:)(?:gap(?:-[xy])?|space-[xy])-.*$/;
const paddingUtility = /(?:^|:)-?p(?:[xysetblr])?-.*$/;
const arbitraryType = /(?:^|:)\[(?:font(?:-[\w-]+)?|line-height|letter-spacing):.+\]$/;
const arbitraryGap = /(?:^|:)\[(?:(?:row-|column-)?gap|grid-(?:row-|column-)?gap):.+\]$/;
const arbitraryPadding = /(?:^|:)\[padding(?:-[\w-]+)?:.+\]$/;
const arbitraryToken = /(?:^|:)\[--(?:type-|space-|control-height-|table-cell-|layout-gap|icon-size-)[\w-]*:.+\]$/;
const sizeUtility =
  /(?:^|:)(?:size|w|h|min-w|min-h|max-w|max-h)-.+$|(?:^|:)\[(?:(?:min-|max-)?(?:width|height)|inline-size|block-size):.+\]$/;

export function normalizeFoundationUtility(token: string) {
  return token.replace(/(^|:)!/, "$1").replace(/!$/, "");
}

export function isFoundationTypeUtility(utility: string) {
  return typographyUtility.test(utility) || arbitraryType.test(utility);
}

export function isFoundationGapUtility(utility: string) {
  return gapUtility.test(utility) || arbitraryGap.test(utility);
}

export function isFoundationPaddingUtility(utility: string) {
  return paddingUtility.test(utility) || arbitraryPadding.test(utility);
}

/** Return the same conflict category for source auditing and actual component input. */
export function foundationClassConflict(owner: string, token: string) {
  const utility = normalizeFoundationUtility(token);
  if (arbitraryToken.test(utility)) return "local-token-definition";
  if (
    (owner === "Typography" || owner === "Label" || owner === "PageTitle" || owner === "Button") &&
    isFoundationTypeUtility(utility)
  ) {
    return "typography-override";
  }
  if (
    ((owner === "Stack" || owner === "Inline" || owner === "Grid") && isFoundationGapUtility(utility)) ||
    (owner === "Surface" && isFoundationPaddingUtility(utility))
  ) {
    return "canonical-spacing-override";
  }
  if (owner === "ProductIcon" && sizeUtility.test(utility)) return "canonical-icon-size-override";
  return undefined;
}

/** Reject known conflicts without stripping or rewriting permitted class names. */
export function foundationClassName(owner: FoundationStyleOwner, className: string | undefined) {
  if (className) {
    for (const token of className.split(/\s+/)) {
      if (foundationClassConflict(owner, token)) {
        throw new Error(owner + ": class " + token + " is owned by the Brentwood foundation contract.");
      }
    }
  }
  return className;
}

/** Guard only owned inline properties. Composition geometry and unrelated native styles remain available. */
export function foundationStyle(owner: FoundationStyleOwner, style: CSSProperties | undefined) {
  if (!style) return style;
  for (const property of Object.keys(style)) {
    const token = /^--(?:type-|space-|control-height-|table-cell-|layout-gap|icon-size-)/.test(property);
    const typography =
      (owner === "Typography" || owner === "Label" || owner === "PageTitle" || owner === "Button") &&
      /^(?:font(?:[A-Z].*)?|lineHeight|letterSpacing)$/.test(property);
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
