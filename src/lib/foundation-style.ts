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
const arbitraryGap = /(?:^|:)\[(?:grid-)?(?:row-|column-)?gap:.+\]$/;
const arbitraryPadding = /(?:^|:)\[padding(?:-[\w-]+)?:.+\]$/;
const ownedToken = /^--(?:type-|space-|control-height-|table-cell-|layout-gap|icon-size-)/;
const arbitraryToken = /(?:^|:)\[(--[\w-]+):.+\]$/;
const sizeUtility =
  /(?:^|:)(?:size-.+|(?:min-|max-)?[wh]-.+|\[(?:min-|max-)?(?:width|height|inline-size|block-size):.+\])$/;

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

const ownsType = (owner: string) => /^(?:Typography|Label|PageTitle|Button)$/.test(owner);
const ownsGap = (owner: string) => /^(?:Stack|Inline|Grid)$/.test(owner);

/** Return the same conflict category for source auditing and actual component input. */
export function foundationClassConflict(owner: string, token: string) {
  const utility = normalizeFoundationUtility(token);
  if (ownedToken.test(arbitraryToken.exec(utility)?.[1] ?? "")) return "local-token-definition";
  if (ownsType(owner) && isFoundationTypeUtility(utility)) {
    return "typography-override";
  }
  if (
    (ownsGap(owner) && isFoundationGapUtility(utility)) ||
    (owner === "Surface" && isFoundationPaddingUtility(utility))
  ) {
    return "canonical-spacing-override";
  }
  if (owner === "ProductIcon" && sizeUtility.test(utility)) return "canonical-icon-size-override";
  return undefined;
}

function reject(owner: string, conflict: string): never {
  throw new Error(owner + ": " + conflict + " is owned by the Brentwood foundation contract.");
}

/** Reject known conflicts without stripping or rewriting permitted class names. */
export function foundationClassName(owner: FoundationStyleOwner, className: string | undefined) {
  if (className) {
    for (const token of className.split(/\s+/)) {
      if (foundationClassConflict(owner, token)) {
        reject(owner, "class " + token);
      }
    }
  }
  return className;
}

/** Guard only owned inline properties. Composition geometry and unrelated native styles remain available. */
export function foundationStyle(owner: FoundationStyleOwner, style: CSSProperties | undefined) {
  for (const property of Object.keys(style ?? {})) {
    if (
      ownedToken.test(property) ||
      (ownsType(owner) && /^(?:font|lineHeight|letterSpacing)/.test(property)) ||
      (ownsGap(owner) && /^\w*gap$/i.test(property)) ||
      (owner === "Surface" && /^padding/.test(property))
    ) {
      reject(owner, "inline " + property);
    }
  }
  return style;
}
