// Per-Class, per-learner instruction records for Program Classes: session attendance and completion.
// Rosters derive from the same registration evidence discovery writes; nothing here is a pilot singleton.
import { eligibleFaculty, type PilotState } from "./state.ts";
import { siteLocator } from "./institution-state.ts";

export const attendanceCodes = ["present", "late", "absent", "excused"] as const;
export type AttendanceCode = (typeof attendanceCodes)[number];
export type ClassInstruction = {
  /** sessionId → learnerId → code */
  attendance: Record<string, Record<string, AttendanceCode>>;
  /** learnerId → completion */
  completions: Record<string, "confirmed">;
};
export type ClassInstructionState = Record<string, ClassInstruction>;

/** Seeded learner workspaces that can register for Program Classes. */
export const classLearners = [
  { id: "dashboard", name: "Alex Morgan" },
  { id: "adult", name: "Danielle Mitchell" },
  { id: "olderAdult", name: "Evelyn Brooks" },
  { id: "teaching", name: "Jordan Williams" },
] as const;

const empty = (): ClassInstruction => ({ attendance: {}, completions: {} });

export function programClass(state: PilotState, classId: string) {
  const planned = state.programPlans.find((item) => item.id === classId);
  return planned?.classRecord ? { planned, record: planned.classRecord } : undefined;
}

/** A Program Class currently has one scheduled session: its first session. */
export function classSessions(state: PilotState, classId: string) {
  const record = programClass(state, classId)?.record;
  return record?.schedule
    ? [{ id: "session-1", label: record.schedule.date + " · " + record.schedule.start + "–" + record.schedule.end }]
    : [];
}

export function classRoster(state: PilotState, classId: string) {
  return classLearners.filter((learner) =>
    learner.id === "dashboard"
      ? Object.hasOwn(state.ecosystem, classId)
      : Object.hasOwn(state.personalLearning[learner.id] ?? {}, classId),
  );
}

/** Lead instructor of a published Program Class who still has active access at its site. */
export function canInstruct(state: PilotState, classId: string, actorId: string) {
  const found = programClass(state, classId);
  if (!found?.record.published || found.record.deployment.facultyId !== actorId) return false;
  return eligibleFaculty(state, found.record.deployment.site ?? "center").some((row) => row.id === actorId);
}

export function instructionFor(state: Pick<PilotState, "classInstruction">, classId: string) {
  return state.classInstruction[classId] ?? empty();
}

/** Records or clears (`null`) one learner's attendance for one session. Invalid commands change nothing. */
export function recordClassAttendance(
  state: PilotState,
  classId: string,
  sessionId: string,
  learnerId: string,
  code: AttendanceCode | null,
  actorId: string,
): PilotState {
  if (
    !canInstruct(state, classId, actorId) ||
    !classSessions(state, classId).some((session) => session.id === sessionId) ||
    !classRoster(state, classId).some((learner) => learner.id === learnerId) ||
    (code !== null && !attendanceCodes.includes(code))
  )
    return state;
  const current = instructionFor(state, classId);
  if ((current.attendance[sessionId]?.[learnerId] ?? null) === code) return state;
  if (code === null && current.completions[learnerId]) return state;
  const session = { ...current.attendance[sessionId] };
  if (code === null) delete session[learnerId];
  else session[learnerId] = code;
  return {
    ...state,
    classInstruction: {
      ...state.classInstruction,
      [classId]: { ...current, attendance: { ...current.attendance, [sessionId]: session } },
    },
  };
}

/** Attendance-based completion: every session attended (present or late). */
export function completionEligible(state: PilotState, classId: string, learnerId: string) {
  const sessions = classSessions(state, classId);
  const attendance = instructionFor(state, classId).attendance;
  return (
    sessions.length > 0 &&
    classRoster(state, classId).some((learner) => learner.id === learnerId) &&
    sessions.every((session) => ["present", "late"].includes(attendance[session.id]?.[learnerId] ?? ""))
  );
}

export function setClassCompletion(
  state: PilotState,
  classId: string,
  learnerId: string,
  confirmed: boolean,
  actorId: string,
): PilotState {
  if (!canInstruct(state, classId, actorId)) return state;
  const current = instructionFor(state, classId);
  if (Boolean(current.completions[learnerId]) === confirmed) return state;
  if (confirmed && !completionEligible(state, classId, learnerId)) return state;
  const completions = { ...current.completions };
  if (confirmed) completions[learnerId] = "confirmed";
  else delete completions[learnerId];
  return {
    ...state,
    classInstruction: { ...state.classInstruction, [classId]: { ...current, completions } },
  };
}

/**
 * Completion certificates derive from instructor-confirmed completion; reopening the completion withdraws
 * the credential. Issued by the Class's organization.
 */
export function classCompletionCredentials(state: PilotState, learnerId: string) {
  const locate = siteLocator(state.institutions, state.launch.savedName || "Community Learning Center");
  return state.programPlans.flatMap((plan) => {
    if (!plan.classRecord || state.classInstruction[plan.id]?.completions[learnerId] !== "confirmed") return [];
    const issuer = locate(plan.classRecord.deployment.site).organization;
    return [
      {
        id: "class-completion-" + plan.id,
        offeringId: plan.id,
        kind: "completion_certificate" as const,
        motif: "learning" as const,
        title: plan.title + " · Certificate of completion",
        detail: "Noncredit certificate",
        issuer,
        period: plan.classRecord.schedule
          ? new Date(plan.classRecord.schedule.date + "T12:00:00Z").toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })
          : "",
        status: { label: "Confirmed", tone: "success" as const },
      },
    ];
  });
}

/** Evidence-backed totals for the Program Classes hosted at the given sites. */
export function classEvidence(state: PilotState, siteIds: ReadonlySet<string>) {
  const classes = state.programPlans.filter(
    (plan) => plan.classRecord?.published && siteIds.has(plan.classRecord.deployment.site ?? "center"),
  );
  let enrolled = 0;
  let attendanceRecords = 0;
  let attended = 0;
  let completions = 0;
  for (const plan of classes) {
    const roster = classRoster(state, plan.id);
    const instruction = instructionFor(state, plan.id);
    enrolled += roster.length;
    for (const rows of Object.values(instruction.attendance)) {
      for (const learner of roster) {
        const code = rows[learner.id];
        if (!code) continue;
        attendanceRecords += 1;
        if (code === "present" || code === "late") attended += 1;
      }
    }
    completions += roster.filter((learner) => instruction.completions[learner.id]).length;
  }
  return { classes: classes.length, enrolled, attendanceRecords, attended, completions };
}

/** Facts for a site or organization record; attendance stays "Not recorded" until evidence exists. */
export function classEvidenceFacts(state: PilotState, siteIds: ReadonlySet<string>) {
  const evidence = classEvidence(state, siteIds);
  return [
    { label: "Published Classes", value: String(evidence.classes) },
    { label: "Enrolled learners", value: String(evidence.enrolled) },
    {
      label: "Session attendance",
      value: evidence.attendanceRecords
        ? evidence.attended + " of " + evidence.attendanceRecords + " recorded attended"
        : "Not recorded",
    },
    { label: "Completions", value: String(evidence.completions) },
  ];
}

/** Learner-facing completion status for one Class. */
export function learnerCompletion(state: PilotState, classId: string, learnerId: string) {
  return instructionFor(state, classId).completions[learnerId] === "confirmed";
}

/** Keeps only records for existing Program Classes, rostered learners, real sessions and valid codes. */
export function restoreClassInstruction(raw: unknown, state: PilotState): ClassInstructionState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const restored: ClassInstructionState = {};
  for (const [classId, value] of Object.entries(raw as Record<string, Partial<ClassInstruction>>)) {
    if (!programClass(state, classId) || !value || typeof value !== "object") continue;
    const roster = new Set<string>(classRoster(state, classId).map((learner) => learner.id));
    const sessions = new Set(classSessions(state, classId).map((session) => session.id));
    const attendance: ClassInstruction["attendance"] = {};
    for (const [sessionId, rows] of Object.entries(value.attendance ?? {})) {
      if (!sessions.has(sessionId) || !rows || typeof rows !== "object") continue;
      const kept = Object.fromEntries(
        Object.entries(rows).filter(
          ([learnerId, code]) => roster.has(learnerId) && attendanceCodes.includes(code as AttendanceCode),
        ),
      ) as Record<string, AttendanceCode>;
      if (Object.keys(kept).length) attendance[sessionId] = kept;
    }
    const next: ClassInstruction = { attendance, completions: {} };
    const probe = { ...state, classInstruction: { ...restored, [classId]: next } };
    for (const [learnerId, status] of Object.entries(value.completions ?? {})) {
      if (status === "confirmed" && completionEligible(probe, classId, learnerId)) next.completions[learnerId] = status;
    }
    if (Object.keys(attendance).length || Object.keys(next.completions).length) restored[classId] = next;
  }
  return restored;
}
