import { useLayoutEffect, useRef } from "react";
import { pageArrivalKey } from "./page-arrival-key";

type Arrival = { key: string; id: string };
type ScrollPosition = { top: number; left: number };
const historyField = "brentwoodArrival";

let returnPath: string | undefined;
export function returnToVisitedPage(path: string) {
  returnPath = path;
  window.location.hash = path;
}

/** New route arrivals start at the top. History entries and explicit profile
 * returns restore their previous role-scoped, in-memory position. */
export function usePageArrival(path: string, enabled = true, context = "") {
  const key = enabled ? context + ":" + pageArrivalKey(path) : null;
  const previous = useRef<string | null>(null);
  const positions = useRef(new Map<string, ScrollPosition>());
  const recent = useRef(new Map<string, ScrollPosition>());
  const serial = useRef(0);
  const currentPath = useRef(path);
  useLayoutEffect(() => {
    currentPath.current = path;
  }, [path]);
  useLayoutEffect(() => {
    const prior = previous.current;
    previous.current = key;
    if (key === null) {
      positions.current.clear();
      recent.current.clear();
      return;
    }
    const marker = window.history.state?.[historyField] as Arrival | undefined;
    const id = marker?.key === key ? marker.id : key + ":" + ++serial.current;
    const requested = returnPath === currentPath.current;
    returnPath = undefined;
    const position = (marker?.key === key && positions.current.get(id)) ||
      (requested && recent.current.get(key)) || { top: 0, left: 0 };
    window.history.replaceState({ ...window.history.state, [historyField]: { key, id } }, "");
    if (prior !== null && prior !== key) {
      const main = document.querySelector<HTMLElement>("main");
      const heading = Array.from(main?.querySelectorAll<HTMLElement>("[data-arrival-focus]") ?? []).find(
        (element) => element.getClientRects().length > 0 && !element.closest("[hidden]"),
      );
      (heading ?? main)?.focus({ preventScroll: true });
    }
    window.scrollTo({ ...position, behavior: "instant" });
    function remember() {
      if (context + ":" + pageArrivalKey(window.location.hash.slice(1) || "/") !== key) return;
      const next = { top: window.scrollY, left: window.scrollX };
      positions.current.set(id, next);
      recent.current.set(key!, next);
      for (const cache of [positions.current, recent.current]) {
        if (cache.size > 100) cache.delete(cache.keys().next().value!);
      }
    }
    remember();
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [key, context]);
}

export function useManualRouteScrollRestoration() {
  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);
}
