import { useEffect, useRef } from "react";
import { activityActionEvent, activityChangedEvent, referenceActivity } from "./reference-activity";
import { referenceSession } from "./reference-session";
import type { Workspace } from "./persona";
import type { resolveRoute } from "./routes";

/** Shell-level tracking covers new routed pages automatically. Action events represent attempted
 * interactions, not successful business commands. Only explicitly tagged controls are recorded. */
export function useReferenceActivity(
  workspace: Workspace,
  page: ReturnType<typeof resolveRoute>["kind"],
  path: string,
) {
  const lastArrival = useRef("");
  useEffect(() => {
    if (page === "missing") {
      lastArrival.current = "";
      return;
    }
    const record = (action?: string) => {
      try {
        const session = referenceSession.id();
        if (!session) return;
        const now = Date.now();
        referenceActivity.record(workspace, session, page, action, now);
        try {
          referenceSession.touch(now);
        } finally {
          window.dispatchEvent(new Event(activityChangedEvent));
        }
      } catch {
        // Optional observation must not block an actual workflow or report a successful write.
      }
    };
    // Use the path for in-memory navigation detection only; never put it in the log.
    const arrival = workspace + "\n" + path;
    if (lastArrival.current !== arrival) {
      lastArrival.current = arrival;
      record();
    }
    const click = (event: MouseEvent) => {
      if (!event.isTrusted || event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element))
        return;
      const control = event.target.closest("[data-activity-action]");
      if (!control || control.closest('[disabled], [aria-disabled="true"], [hidden], [inert]')) return;
      const action = control.getAttribute("data-activity-action");
      if (action) record(action);
    };
    const command = (event: Event) => {
      if (event instanceof CustomEvent && typeof event.detail === "string") record(event.detail);
    };
    document.addEventListener("click", click);
    window.addEventListener(activityActionEvent, command);
    return () => {
      document.removeEventListener("click", click);
      window.removeEventListener(activityActionEvent, command);
    };
  }, [workspace, page, path]);
}
