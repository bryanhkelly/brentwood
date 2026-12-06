import { useEffect, useState, type KeyboardEvent } from "react";

/**
 * Active-option state for a combobox listbox (aria-activedescendant pattern).
 * Internal: shared by Combobox and Multiselect so their keyboard behaviour cannot drift.
 *
 * - Option ids come from the option's position, never from caller values, so values with
 *   spaces or punctuation still produce valid IDREFs.
 * - Arrow keys skip disabled options and stop at the ends (no wrap, matching native select).
 * - Home/End are left to the text field so people can edit their search text.
 * - The active option is scrolled into view inside the listbox.
 */
export function useListboxNavigation(items: readonly { disabled?: boolean }[], listId: string, open: boolean) {
  const [requested, setRequested] = useState(-1);
  const firstEnabled = items.findIndex((item) => !item.disabled);
  const active = requested >= 0 && requested < items.length && !items[requested]?.disabled ? requested : firstEnabled;
  const optionId = (index: number) => listId + "-option-" + index;
  const activeId = open && active >= 0 ? optionId(active) : undefined;
  function step(direction: 1 | -1) {
    for (let index = active + direction; index >= 0 && index < items.length; index += direction) {
      if (!items[index]?.disabled) {
        setRequested(index);
        return;
      }
    }
  }
  useEffect(() => {
    if (!activeId) return;
    const node = document.getElementById(activeId);
    // Element.scrollIntoView with "nearest" keeps the list still when the option is visible.
    node?.scrollIntoView?.({ block: "nearest" });
  }, [activeId]);
  return {
    active,
    activeId,
    optionId,
    /** Resets the active option to the first enabled one (after the query changes). */
    reset: () => setRequested(-1),
    setActive: setRequested,
    /** Handles ArrowUp/ArrowDown. Returns true when the key was consumed. */
    onArrow(event: KeyboardEvent<HTMLElement>): boolean {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return false;
      event.preventDefault();
      step(event.key === "ArrowDown" ? 1 : -1);
      return true;
    },
  };
}
