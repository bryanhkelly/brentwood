import { contractById } from "./reference-contracts.ts";

/** Becomuna's own-activity registry uses these same IDs. Reference-only actions are
 * deliberately separate: they do not authorize a production API write. */
export const sharedActivityActions = [
  "me.activity.previous",
  "me.activity.next",
  "me.activity.refresh",
  "me.activity.export",
  "me.activity.clear",
  "me.settings.sessions.show-activity",
] as const;

export const referenceOnlyActivityActions = [
  "calendar.appointment.create",
  "resource.preview",
  "credential.download",
  "launch.approval.request",
  "launch.approval.decide",
  "program.studio.create-plan",
] as const;

const explicit = new Set<string>([...sharedActivityActions, ...referenceOnlyActivityActions]);

export function isReferenceActivityAction(value: unknown): value is string {
  return (
    typeof value === "string" &&
    (explicit.has(value) || (value.startsWith("command.") && !!contractById(value.slice(8))))
  );
}
