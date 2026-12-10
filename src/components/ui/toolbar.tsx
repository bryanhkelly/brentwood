import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { logicalArrowKey } from "../../lib/direction";

const focusable = "button,a[href],[role='checkbox'],[role='radio'],select";
const textEntry = "input:not([type=checkbox]):not([type=radio]):not([type=button]),textarea,[contenteditable='true']";

/**
 * Group of related controls with a single Tab stop (APG toolbar). Arrow keys move between
 * controls (Left/Right, or Up/Down when vertical), Home/End jump to the ends, and the last
 * focused control is restored when Tab returns. Text fields inside keep their arrow keys.
 */
export function Toolbar({
  label,
  children,
  orientation = "horizontal",
  className,
}: {
  label: string;
  children: ReactNode;
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const current = useRef<HTMLElement | null>(null);
  const controls = () =>
    Array.from(root.current?.querySelectorAll<HTMLElement>(focusable + "," + textEntry) ?? []).filter(
      (item) => {
        if (item.closest('[role="toolbar"]') !== root.current) return false;
        // Anchored controls own the keyboard behavior inside their popup, even
        // when the popup is a DOM descendant of the toolbar.
        const layer = item.closest("[popover],[role='menu'],[role='listbox'],[role='dialog']");
        return !layer || !root.current?.contains(layer);
      },
    );
  const available = (item: HTMLElement) =>
    !item.matches(":disabled") && !item.closest("[hidden],[inert],[aria-disabled='true']");
  const items = () => controls().filter(available);
  function sync() {
    const all = controls();
    const enabled = all.filter(available);
    if (!current.current || !enabled.includes(current.current)) current.current = enabled[0] ?? null;
    all.forEach((item) => {
      item.tabIndex = item === current.current ? 0 : -1;
    });
  }
  useEffect(() => {
    sync();
    const node = root.current;
    if (!node || typeof MutationObserver !== "function") return;
    const observer = new MutationObserver(sync);
    observer.observe(node, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "hidden", "inert", "aria-disabled", "href"],
    });
    return () => observer.disconnect();
  });
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const all = items();
    const index = all.indexOf(event.target as HTMLElement);
    if (index < 0) return;
    const inText = (event.target as HTMLElement).matches(textEntry);
    const key = logicalArrowKey(event.key, event.currentTarget);
    const next = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
    const previous = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
    let target = -1;
    if (key === next && !inText) target = (index + 1) % all.length;
    else if (key === previous && !inText) target = (index - 1 + all.length) % all.length;
    else if (event.key === "Home" && !inText) target = 0;
    else if (event.key === "End" && !inText) target = all.length - 1;
    if (target < 0) return;
    event.preventDefault();
    current.current = all[target] ?? null;
    sync();
    current.current?.focus();
  }
  return (
    <div
      ref={root}
      role="toolbar"
      aria-label={label}
      aria-orientation={orientation}
      onKeyDown={onKeyDown}
      onFocus={(event) => {
        const item = event.target as HTMLElement;
        if (items().includes(item) && item !== current.current) {
          current.current = item;
          sync();
        }
      }}
      className={cn(
        "flex min-w-0 gap-2",
        orientation === "vertical" ? "flex-col items-stretch" : "flex-wrap items-center",
        className,
      )}
    >
      {children}
    </div>
  );
}
