import { isReferenceActivityAction } from "./activity-actions.ts";
import { referenceStorage } from "./reference-storage.ts";

/** Only synthetic route types and explicitly governed action identifiers are kept. Never store URLs,
 * record IDs, text, form values, file names, or credentials. This is not the production audit log. */
export type ReferenceActivityEvent = {
  id: string;
  sessionId: string;
  pageId: string;
  actionId?: string;
  recordedAt: string;
};
const maxAge = 90 * 24 * 60 * 60 * 1000;
const maxEvents = 1000;
const validIdentifier = (value: unknown): value is string =>
  typeof value === "string" && /^[a-zA-Z][a-zA-Z0-9.-]{0,119}$/.test(value);
const storageKey = (workspace: string) => "brentwood-reference:activity:" + workspace;

export function createReferenceActivityStore(storage: Pick<Storage, "getItem" | "setItem" | "removeItem">) {
  function read(workspace: string, now = Date.now()): ReferenceActivityEvent[] {
    const data: unknown = JSON.parse(storage.getItem(storageKey(workspace)) ?? "[]");
    if (!Array.isArray(data)) throw new Error("Invalid activity history");
    return data
      .filter(
        (row): row is ReferenceActivityEvent =>
          !!row &&
          typeof row === "object" &&
          validIdentifier(row.id) &&
          validIdentifier(row.sessionId) &&
          validIdentifier(row.pageId) &&
          (row.actionId === undefined || isReferenceActivityAction(row.actionId)) &&
          typeof row.recordedAt === "string" &&
          Date.parse(row.recordedAt) >= now - maxAge &&
          Date.parse(row.recordedAt) <= now,
      )
      .map(({ id, sessionId, pageId, actionId, recordedAt }) => ({ id, sessionId, pageId, actionId, recordedAt }))
      .slice(0, maxEvents);
  }
  return {
    read,
    record(workspace: string, sessionId: string, pageId: string, actionId?: string, now = Date.now()) {
      if (
        !validIdentifier(sessionId) ||
        !validIdentifier(pageId) ||
        (actionId !== undefined && !isReferenceActivityAction(actionId))
      )
        throw new Error("Invalid activity identifier");
      const row: ReferenceActivityEvent = {
        id: "activity-" + crypto.randomUUID(),
        sessionId,
        pageId,
        actionId,
        recordedAt: new Date(now).toISOString(),
      };
      storage.setItem(storageKey(workspace), JSON.stringify([row, ...read(workspace, now)].slice(0, maxEvents)));
      return row;
    },
    clear(workspace: string) {
      const count = read(workspace).length;
      storage.removeItem(storageKey(workspace));
      return count;
    },
  };
}
export const referenceActivity = createReferenceActivityStore(referenceStorage.local);
export const activityChangedEvent = "brentwood-reference:activity-changed";

/** Reference UI adapters report safe action identifiers at the point of user intent. */
export const activityActionEvent = "brentwood-reference:activity-action";
export function reportReferenceAction(actionId: string) {
  if (typeof window !== "undefined" && isReferenceActivityAction(actionId)) {
    window.dispatchEvent(new CustomEvent(activityActionEvent, { detail: actionId }));
  }
}
