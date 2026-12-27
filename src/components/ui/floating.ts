import type { CSSProperties } from "react";

/**
 * Shared positioning for every anchored layer (menus, listboxes, popovers, tooltips).
 * Layers render in the native top layer (popover attribute), so they are never clipped by
 * scroll containers, tables or dialogs; this module only decides where they sit.
 * Internal: not part of the public package API.
 */
export const floatingStyle: CSSProperties = { position: "fixed", inset: "auto", margin: 0 };

const GAP = 4,
  MARGIN = 8;

type Box = { left: number; top: number; width: number; height: number };
function viewportOf(win: Window): Box {
  const viewport = win.visualViewport;
  return {
    left: viewport?.offsetLeft ?? 0,
    top: viewport?.offsetTop ?? 0,
    width: viewport?.width ?? win.innerWidth,
    height: viewport?.height ?? win.innerHeight,
  };
}
function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

export type BelowOptions = {
  /** Width of the layer: "anchor" matches the anchor (at least minWidth), a number caps it. */
  width?: "anchor" | "content";
  minWidth?: number;
  maxWidth?: number;
  /** Caps the layer height to the viewport. Leave off when CSS sets a smaller max height. */
  fitHeight?: boolean;
  gap?: number;
  align?: "start" | "end";
};

/** Below the anchor, start-aligned; flips above when there is not room below. */
export function placeBelow(
  anchor: HTMLElement,
  popup: HTMLElement,
  { width = "content", minWidth = 0, maxWidth = 320, fitHeight = false, gap = GAP, align = "start" }: BelowOptions = {},
) {
  const win = anchor.ownerDocument.defaultView;
  if (!win) return;
  const view = viewportOf(win);
  const a = anchor.getBoundingClientRect();
  const cap = Math.max(0, Math.min(maxWidth, view.width - 2 * MARGIN));
  popup.style.maxWidth = cap + "px";
  if (width === "anchor") popup.style.width = Math.min(cap, Math.max(a.width, minWidth)) + "px";
  if (fitHeight) popup.style.maxHeight = Math.max(0, view.height - 2 * MARGIN) + "px";
  const p = popup.getBoundingClientRect();
  const below = a.bottom + gap,
    above = a.top - gap - p.height;
  const fitsBelow = below + p.height <= view.top + view.height - MARGIN;
  const top = fitsBelow || above < view.top + MARGIN ? below : above;
  const rtl = win.getComputedStyle(anchor).direction === "rtl";
  const start = (align === "start" ? rtl : !rtl) ? a.right - p.width : a.left;
  popup.style.left = clamp(start, view.left + MARGIN, view.left + view.width - MARGIN - p.width) + "px";
  popup.style.top = clamp(top, view.top + MARGIN, view.top + view.height - MARGIN - p.height) + "px";
}

/** Beside the anchor (inline end), vertically centred; falls back to below. */
export function placeBeside(anchor: HTMLElement, popup: HTMLElement, options: BelowOptions = {}) {
  const win = anchor.ownerDocument.defaultView;
  if (!win) return;
  const view = viewportOf(win);
  const gap = options.gap ?? 8;
  popup.style.maxWidth = Math.max(0, Math.min(options.maxWidth ?? 320, view.width - 2 * MARGIN)) + "px";
  const a = anchor.getBoundingClientRect();
  popup.style.maxHeight = Math.max(0, view.height - 2 * MARGIN) + "px";
  const p = popup.getBoundingClientRect();
  const rtl = win.getComputedStyle(anchor).direction === "rtl";
  const end = rtl ? a.left - gap - p.width : a.right + gap;
  if (end >= view.left + MARGIN && end + p.width <= view.left + view.width - MARGIN) {
    popup.style.left = end + "px";
    popup.style.top =
      clamp(a.top + (a.height - p.height) / 2, view.top + MARGIN, view.top + view.height - MARGIN - p.height) + "px";
    return;
  }
  placeBelow(anchor, popup, { ...options, gap });
}

function intersects(a: Box, b: DOMRect) {
  return a.left < b.right && a.left + a.width > b.left && a.top < b.bottom && a.top + a.height > b.top;
}

/** Prefers a side that leaves `avoid` (for example the control the help explains) uncovered. */
export function placeAvoiding(
  anchor: HTMLElement,
  popup: HTMLElement,
  avoid: HTMLElement | null,
  { maxWidth = 320, gap = 8 }: { maxWidth?: number; gap?: number } = {},
) {
  const win = anchor.ownerDocument.defaultView;
  if (!win) return;
  const view = viewportOf(win);
  const cap = Math.max(0, Math.min(maxWidth, view.width - 2 * MARGIN));
  popup.style.maxWidth = cap + "px";
  popup.style.width = cap + "px";
  popup.style.maxHeight = Math.max(0, view.height - 2 * MARGIN) + "px";
  const a = anchor.getBoundingClientRect();
  const p = popup.getBoundingClientRect();
  const block = avoid?.getBoundingClientRect();
  const blocks = (c: { left: number; top: number }) =>
    !!block && block.width > 0 && block.height > 0 && intersects({ ...c, width: p.width, height: p.height }, block);
  const inView = (c: { left: number; top: number }) =>
    c.left >= view.left + MARGIN &&
    c.top >= view.top + MARGIN &&
    c.left + p.width <= view.left + view.width - MARGIN &&
    c.top + p.height <= view.top + view.height - MARGIN;
  const fit = (c: { left: number; top: number }) => ({
    left: clamp(c.left, view.left + MARGIN, view.left + view.width - MARGIN - p.width),
    top: clamp(c.top, view.top + MARGIN, view.top + view.height - MARGIN - p.height),
  });
  const rtl = win.getComputedStyle(anchor).direction === "rtl";
  const start = rtl ? a.right - p.width : a.left;
  const endSide = rtl ? a.left - gap - p.width : a.right + gap;
  const startSide = rtl ? a.right + gap : a.left - gap - p.width;
  const candidates = [
    { left: start, top: a.top - gap - p.height },
    { left: endSide, top: a.top + (a.height - p.height) / 2 },
    { left: startSide, top: a.top + (a.height - p.height) / 2 },
    { left: start, top: a.bottom + gap },
  ];
  const fitted = candidates.map(fit);
  const choice = candidates.find((c) => inView(c) && !blocks(c)) ?? fitted.find((c) => !blocks(c)) ?? fitted[0]!;
  popup.style.left = choice.left + "px";
  popup.style.top = choice.top + "px";
}

/**
 * Keeps a trigger-opened layer hidden from the moment it opens until `trackFloating` has placed it.
 * The browser shows a popover at once but reports it in a later `toggle` event, so without this a
 * frame can be painted with the layer still unplaced, in the corner of the viewport.
 * Uses `display`, not `visibility`: reduced motion gives every element a brief transition, during
 * which a just-revealed `visibility` still computes as hidden and focus cannot enter the layer.
 */
export function hideUntilPlaced(popup: HTMLElement) {
  const beforeToggle = (event: Event) => {
    if ((event as ToggleEvent).newState === "open") popup.style.display = "none";
  };
  popup.addEventListener("beforetoggle", beforeToggle);
  return () => popup.removeEventListener("beforetoggle", beforeToggle);
}

/** Reveals and places the layer in one step, then re-runs `place` while the anchor or layer resizes,
 * the page scrolls or the viewport zooms. */
export function trackFloating(anchor: HTMLElement, popup: HTMLElement, place: () => void) {
  const win = anchor.ownerDocument.defaultView;
  popup.style.display = "";
  place();
  if (!win) return () => {};
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(place) : null;
  observer?.observe(anchor);
  observer?.observe(popup);
  win.addEventListener("scroll", place, true);
  win.addEventListener("resize", place);
  win.visualViewport?.addEventListener("resize", place);
  win.visualViewport?.addEventListener("scroll", place);
  return () => {
    observer?.disconnect();
    win.removeEventListener("scroll", place, true);
    win.removeEventListener("resize", place);
    win.visualViewport?.removeEventListener("resize", place);
    win.visualViewport?.removeEventListener("scroll", place);
  };
}

/** Calls `onOutside` when a pointer press or focus lands outside every given node. */
export function onOutsideInteraction(
  doc: Document,
  nodes: () => Array<Node | null | undefined>,
  onOutside: () => void,
) {
  const handler = (event: Event) => {
    const path = event.composedPath();
    if (nodes().some((node) => node && path.includes(node))) return;
    onOutside();
  };
  doc.addEventListener("pointerdown", handler, true);
  doc.addEventListener("focusin", handler, true);
  return () => {
    doc.removeEventListener("pointerdown", handler, true);
    doc.removeEventListener("focusin", handler, true);
  };
}

export function showLayer(popup: HTMLElement | null) {
  if (popup && typeof popup.showPopover === "function" && !popup.matches(":popover-open")) popup.showPopover();
}
export function hideLayer(popup: HTMLElement | null) {
  if (popup?.matches(":popover-open")) popup.hidePopover();
}
