/**
 * Story-test helper: the computed rgb() of a color token in the element's current theme.
 * Assertions compare against the token, not a literal, so they hold in light and dark.
 */
export function tokenColor(context: Element, token: string): string {
  const doc = context.ownerDocument;
  const probe = doc.createElement("span");
  probe.style.color = "var(" + token + ")";
  context.appendChild(probe);
  const value = doc.defaultView!.getComputedStyle(probe).color;
  probe.remove();
  return value;
}
