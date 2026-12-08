import { useLayoutEffect, useRef } from "react";
import { pageArrivalKey } from "./page-arrival-key";

/** Apply the same arrival policy to signed-in workspaces and public profiles.
 * Runs after the destination DOM commits, not before the route changes.
 */
export function usePageArrival(path: string, enabled = true, context = "") {
  const key = enabled ? context + ":" + pageArrivalKey(path) : null;
  const previous = useRef<string | null>(null);
  useLayoutEffect(() => {
    const prior = previous.current;
    previous.current = key;
    if (key === null || prior === key) return;
    // PageFrame owns the main landmark. Focus only on a subsequent navigation,
    // not on initial sign-in or hydration, and never scroll to the focus target.
    if (prior !== null) document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [key]);
}

/** The application owns route arrival; prevent native hash-history restoration
 * from reapplying the previous document offset after a new page commits.
 */
export function useManualRouteScrollRestoration() {
  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);
}
