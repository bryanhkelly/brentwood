/**
 * Maps a horizontal arrow key to its reading-order meaning. In right-to-left layouts
 * ArrowLeft moves forward and ArrowRight moves back (WAI-ARIA APG), so components
 * compare against the returned key instead of the physical one.
 */
export function logicalArrowKey(key: string, element: Element): string {
  if (key !== "ArrowLeft" && key !== "ArrowRight") return key;
  if (getComputedStyle(element).direction !== "rtl") return key;
  return key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
}
