// Guardian-requested enrollment changes for a minor's guardian-managed placement. The registrar completes the
// official exit; nothing is sent to another school and no records are released in this reference environment.
import type { AfterSchoolAdmission, EcosystemState } from "./ecosystem-state.ts";

export const guardianManagedOffering = "demo-after-school";

export type GuardianChangeDraft = {
  kind: "withdrawal" | "transfer";
  reason: string;
  lastDay: string;
  destination: string;
  recordsRelease: boolean;
};

export type GuardianEnrollmentChange = GuardianChangeDraft & {
  status: "submitted" | "completed";
  /** Activities completed before the official exit; retained as history. */
  completed?: string[];
};

type Placement = {
  afterSchoolAdmission: AfterSchoolAdmission;
  ecosystem: EcosystemState;
  guardianEnrollmentChanges: GuardianEnrollmentChange[];
};

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function validDate(value: string) {
  if (!datePattern.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function guardianChangeErrors(draft: GuardianChangeDraft) {
  const errors: Partial<Record<"reason" | "lastDay" | "destination" | "recordsRelease", string>> = {};
  if (!draft.reason.trim()) errors.reason = "Explain the reason for this change.";
  else if (draft.reason.trim().length > 500) errors.reason = "Use 500 characters or fewer.";
  if (!validDate(draft.lastDay)) errors.lastDay = "Enter the intended last day.";
  if (draft.kind === "transfer") {
    if (!draft.destination.trim()) errors.destination = "Enter the receiving school or program.";
    if (!draft.recordsRelease) errors.recordsRelease = "Authorize the records release to request a transfer.";
  }
  return errors;
}

/** The open request, if any. At most one request is open at a time and it is always the latest. */
export function openGuardianChange(changes: readonly GuardianEnrollmentChange[]) {
  const latest = changes.at(-1);
  return latest?.status === "submitted" ? latest : undefined;
}

function normalized(draft: GuardianChangeDraft): GuardianChangeDraft {
  const transfer = draft.kind === "transfer";
  return {
    kind: draft.kind,
    reason: draft.reason.trim(),
    lastDay: draft.lastDay,
    destination: transfer ? draft.destination.trim() : "",
    recordsRelease: transfer && draft.recordsRelease,
  };
}

export function requestGuardianChange<T extends Placement>(state: T, draft: GuardianChangeDraft): T {
  if (
    state.afterSchoolAdmission !== "approved" ||
    !Object.hasOwn(state.ecosystem, guardianManagedOffering) ||
    openGuardianChange(state.guardianEnrollmentChanges) ||
    Object.keys(guardianChangeErrors(draft)).length
  )
    return state;
  return {
    ...state,
    guardianEnrollmentChanges: [...state.guardianEnrollmentChanges, { ...normalized(draft), status: "submitted" }],
  };
}

export function cancelGuardianChange<T extends Placement>(state: T): T {
  if (!openGuardianChange(state.guardianEnrollmentChanges)) return state;
  return { ...state, guardianEnrollmentChanges: state.guardianEnrollmentChanges.slice(0, -1) };
}

/** Registrar completes the official exit: the placement ends and completed activity history is retained. */
export function completeGuardianChange<T extends Placement>(state: T): T {
  const request = openGuardianChange(state.guardianEnrollmentChanges);
  if (!request || !Object.hasOwn(state.ecosystem, guardianManagedOffering)) return state;
  const { [guardianManagedOffering]: completed, ...ecosystem } = state.ecosystem;
  return {
    ...state,
    ecosystem,
    afterSchoolAdmission: "not-started",
    guardianEnrollmentChanges: [
      ...state.guardianEnrollmentChanges.slice(0, -1),
      { ...request, status: "completed", completed: [...(completed ?? [])] },
    ],
  };
}

export function restoreGuardianChanges(
  raw: unknown,
  afterSchoolAdmission: AfterSchoolAdmission,
  lessons: readonly string[],
): GuardianEnrollmentChange[] {
  if (!Array.isArray(raw)) return [];
  const restored: GuardianEnrollmentChange[] = [];
  for (const item of raw.slice(0, 50)) {
    if (!item || typeof item !== "object") continue;
    const value = item as Partial<GuardianEnrollmentChange>;
    if (value.kind !== "withdrawal" && value.kind !== "transfer") continue;
    const draft = normalized({
      kind: value.kind,
      reason: String(value.reason ?? ""),
      lastDay: String(value.lastDay ?? ""),
      destination: String(value.destination ?? ""),
      recordsRelease: value.recordsRelease === true,
    });
    if (Object.keys(guardianChangeErrors(draft)).length) continue;
    if (value.status === "completed")
      restored.push({
        ...draft,
        status: "completed",
        completed: Array.isArray(value.completed) ? lessons.filter((lesson) => value.completed!.includes(lesson)) : [],
      });
    else if (value.status === "submitted") restored.push({ ...draft, status: "submitted" });
  }
  // Only the latest request may be open, and only while the placement it concerns is current.
  return restored.filter(
    (change, index) =>
      change.status === "completed" || (index === restored.length - 1 && afterSchoolAdmission === "approved"),
  );
}

/** Guardian-facing status of the guardian-managed placement, from consent through any completed exit. */
export function guardianRegistrationStatus(state: Placement) {
  const latest = state.guardianEnrollmentChanges.at(-1);
  if (state.afterSchoolAdmission === "approved" && Object.hasOwn(state.ecosystem, guardianManagedOffering)) {
    if (latest?.status === "submitted") return (latest.kind === "transfer" ? "Transfer" : "Withdrawal") + " requested";
    return "Enrolled";
  }
  if (state.afterSchoolAdmission === "consented") return "Awaiting registrar review";
  if (latest?.status === "completed")
    return (latest.kind === "transfer" ? "Transferred" : "Withdrawn") + " · new registration required";
  return "Guardian consent needed";
}
