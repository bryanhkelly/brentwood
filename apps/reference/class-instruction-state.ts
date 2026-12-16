// Per-Class, per-learner instruction records for Program Classes: session attendance and completion.
// Rosters derive from the same registration evidence discovery writes; nothing here is a pilot singleton.
import {
  credentialProjection,
  eligibleFaculty,
  enrolledPeople,
  facultyName,
  offeringCompletion,
  type PilotState,
} from "./state.ts";
import {
  canAccessThread,
  conversationMember,
  type ConversationScope,
  type MessageParticipant,
} from "./message-state.ts";
import { meetings } from "../../src/reference/fixtures/pilot-teaching.ts";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning.ts";
import { siteLocator } from "./institution-state.ts";
import { staffWorkspace, type Workspace } from "./persona.ts";
import { networkDeliveryReady, networkOffering } from "./ecosystem-state.ts";
import { executeCommand } from "./interaction-contract.ts";
import { enrollmentOperations } from "./enrollment-operations.ts";
import { programSeatsTaken, referenceOfferings } from "./reference-offerings.ts";
import { restoreProgramClassSchedule } from "./program-plan-state.ts";

export const attendanceCodes = ["present", "late", "absent", "excused"] as const;
export type AttendanceCode = (typeof attendanceCodes)[number];
export type ClassInstruction = {
  /** sessionId → learnerId → code */
  attendance: Record<string, Record<string, AttendanceCode>>;
  /** learnerId → completion */
  completions: Record<string, "confirmed">;
  /** Sessions added after the first; cancelled sessions stay in the schedule history. */
  sessions?: ScheduledSession[];
  /** Learners waiting for a seat, in order. */
  waitlist?: string[];
  /** Waitlisted learners offered a freed seat; an offer holds the seat until accepted or declined. */
  seatOffers?: string[];
  /** Lead instructor changes after publication, oldest first. */
  instructorChanges?: { from: string; to: string }[];
  /** One instructor-defined assessment; when present, completion also requires a passing score. */
  assessment?: ClassAssessment;
  /** learnerId → points */
  scores?: Record<string, number>;
  /**
   * Every completion decision, oldest first. Reopening a confirmed completion revokes its certificate, so it
   * records who reopened it and why; the revoked certificate stays visible with that reason.
   */
  completionHistory?: CompletionEvent[];
};
export type CompletionEvent =
  | { learnerId: string; action: "confirmed"; actorId: string; at: string }
  | { learnerId: string; action: "reopened"; actorId: string; at: string; reason: string };

/** A UTC ISO instant, as recorded for completion decisions. */
function validInstant(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value) &&
    Number.isFinite(Date.parse(value))
  );
}

/** Field error for the reason a confirmed completion is reopened; empty when valid. */
export function completionReopenError(reason: string) {
  const text = reason.trim();
  return !text
    ? "Enter why the completion is being reopened."
    : text.length > 500
      ? "Use 500 characters or fewer."
      : "";
}
export type ClassAssessment = { title: string; maxPoints: number; passing: number };

function validAssessment(value: unknown): ClassAssessment | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Partial<ClassAssessment>;
  const title = typeof row.title === "string" ? row.title.trim() : "";
  if (
    !title ||
    title.length > 80 ||
    !Number.isSafeInteger(row.maxPoints) ||
    row.maxPoints! < 1 ||
    row.maxPoints! > 100 ||
    !Number.isSafeInteger(row.passing) ||
    row.passing! < 0 ||
    row.passing! > row.maxPoints!
  )
    return null;
  return { title, maxPoints: row.maxPoints!, passing: row.passing! };
}
export type ScheduledSession = { id: string; date: string; start: string; end: string; cancelled?: true };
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

const sessionLabel = (row: { date: string; start: string; end: string }) =>
  row.date + " · " + row.start + "–" + row.end;

/** The full schedule: the first session from Class setup, then added sessions (including cancelled ones). */
export function scheduledSessions(state: PilotState, classId: string) {
  const record = programClass(state, classId)?.record;
  if (!record?.schedule) return [];
  return [
    { id: "session-1", ...record.schedule, label: sessionLabel(record.schedule), cancelled: false },
    ...(state.classInstruction[classId]?.sessions ?? []).map((row) => ({
      ...row,
      label: sessionLabel(row),
      cancelled: row.cancelled === true,
    })),
  ];
}

/** Sessions that count for attendance and completion: every session that has not been cancelled. */
/** The locally distributed Class delivered by a facilitator at its local site. */
export const distributedClassId = "network-local";
export const distributedSessionId = "local-session";
export const distributedAssessment: ClassAssessment = { title: "Local assessment", maxPoints: 5, passing: 0 };

export function classSessions(state: PilotState, classId: string) {
  if (classId === pilotClass.id)
    return meetings.map((meeting) => ({ id: meeting.id, label: meeting.label + " · " + meeting.detail }));
  if (classId === distributedClassId) return [{ id: distributedSessionId, label: "Local session" }];
  return scheduledSessions(state, classId)
    .filter((row) => !row.cancelled)
    .map(({ id, label }) => ({ id, label }));
}

/** Why the schedule cannot change now, or `null`. Completion depends on attending every session. */
export function scheduleChangeBlocked(state: PilotState, classId: string) {
  return Object.keys(instructionFor(state, classId).completions).length
    ? "Reopen confirmed completions before changing the schedule."
    : null;
}

/** Adds a session. Invalid times, duplicate slots or a blocked schedule change nothing. */
export function addClassSession(
  state: PilotState,
  classId: string,
  draft: { date: string; start: string; end: string },
  actorId: string,
): PilotState {
  const valid = restoreProgramClassSchedule(draft);
  if (!valid || !canInstruct(state, classId, actorId) || scheduleChangeBlocked(state, classId)) return state;
  const all = scheduledSessions(state, classId);
  if (all.some((row) => !row.cancelled && row.date === valid.date && row.start === valid.start)) return state;
  const current = instructionFor(state, classId);
  const added = current.sessions ?? [];
  const id = "session-" + (Math.max(1, ...added.map((row) => Number(row.id.slice(8)) || 0)) + 1);
  return {
    ...state,
    classInstruction: {
      ...state.classInstruction,
      [classId]: { ...current, sessions: [...added, { id, ...valid }] },
    },
  };
}

/** Cancels an added session that has no recorded attendance. The first session is changed in Class setup. */
export function cancelClassSession(state: PilotState, classId: string, sessionId: string, actorId: string): PilotState {
  const current = instructionFor(state, classId);
  const session = current.sessions?.find((row) => row.id === sessionId);
  if (
    !session ||
    session.cancelled ||
    !canInstruct(state, classId, actorId) ||
    scheduleChangeBlocked(state, classId) ||
    Object.keys(current.attendance[sessionId] ?? {}).length
  )
    return state;
  return {
    ...state,
    classInstruction: {
      ...state.classInstruction,
      [classId]: {
        ...current,
        sessions: current.sessions!.map((row) => (row.id === sessionId ? { ...row, cancelled: true as const } : row)),
      },
    },
  };
}

/** Learners on a Class roster. The pilot Class roster is its enrolled people. */
export function classRoster(state: PilotState, classId: string): readonly { id: string; name: string }[] {
  if (classId === pilotClass.id) return enrolledPeople(state).map((person) => ({ id: person.id, name: person.label }));
  return [...classLearners, ...state.learnerAccounts].filter((learner) =>
    learner.id === "dashboard"
      ? Object.hasOwn(state.ecosystem, classId)
      : Object.hasOwn(state.personalLearning[learner.id] ?? {}, classId),
  );
}

/** Seeded learner workspaces and learner records created in the application. */
function isLearner(state: PilotState, id: string) {
  return classLearners.some((learner) => learner.id === id) || state.learnerAccounts.some((row) => row.id === id);
}

export function classWaitlist(state: PilotState, classId: string) {
  return instructionFor(state, classId).waitlist ?? [];
}

export function classSeatOffers(state: PilotState, classId: string) {
  return instructionFor(state, classId).seatOffers ?? [];
}

/** Seats are full when registrations and open seat offers reach the Class capacity. */
export function classFull(state: PilotState, classId: string) {
  const record = programClass(state, classId)?.record;
  return (
    !!record &&
    classRoster(state, classId).length + classSeatOffers(state, classId).length >= record.deployment.capacity
  );
}

function withInstruction(state: PilotState, classId: string, change: Partial<ClassInstruction>): PilotState {
  return {
    ...state,
    classInstruction: { ...state.classInstruction, [classId]: { ...instructionFor(state, classId), ...change } },
  };
}

/** A learner may wait for a seat only while the open, published Class is full and they are not registered. */
export function joinClassWaitlist(state: PilotState, classId: string, learnerId: string): PilotState {
  const record = programClass(state, classId)?.record;
  const waitlist = classWaitlist(state, classId);
  if (
    !record?.published ||
    !record.registrationOpen ||
    !isLearner(state, learnerId) ||
    !classFull(state, classId) ||
    classRoster(state, classId).some((learner) => learner.id === learnerId) ||
    waitlist.includes(learnerId) ||
    classSeatOffers(state, classId).includes(learnerId)
  )
    return state;
  return withInstruction(state, classId, { waitlist: [...waitlist, learnerId] });
}

export function leaveClassWaitlist(state: PilotState, classId: string, learnerId: string): PilotState {
  const waitlist = classWaitlist(state, classId);
  if (!waitlist.includes(learnerId)) return state;
  return withInstruction(state, classId, { waitlist: waitlist.filter((id) => id !== learnerId) });
}

/** Offers freed seats to the waitlist in order; each offer holds its seat until the learner answers. */
export function offerWaitlistSeats(state: PilotState, classId: string): PilotState {
  let next = state;
  while (programClass(next, classId)?.record.published && !classFull(next, classId)) {
    const [learnerId, ...rest] = classWaitlist(next, classId);
    if (!learnerId) break;
    next = withInstruction(next, classId, {
      waitlist: rest,
      seatOffers: [...classSeatOffers(next, classId), learnerId],
    });
  }
  return next;
}

/** The offered learner takes the held seat and is registered. */
export function acceptSeatOffer(state: PilotState, classId: string, learnerId: string): PilotState {
  const offers = classSeatOffers(state, classId);
  if (!offers.includes(learnerId) || !programClass(state, classId)?.record.published) return state;
  const next = withInstruction(state, classId, { seatOffers: offers.filter((id) => id !== learnerId) });
  return learnerId === "dashboard"
    ? { ...next, ecosystem: { ...next.ecosystem, [classId]: [] } }
    : {
        ...next,
        personalLearning: {
          ...next.personalLearning,
          [learnerId]: { ...next.personalLearning[learnerId], [classId]: [] },
        },
      };
}

/** Declining releases the held seat to the next learner on the waitlist. */
export function declineSeatOffer(state: PilotState, classId: string, learnerId: string): PilotState {
  const offers = classSeatOffers(state, classId);
  if (!offers.includes(learnerId)) return state;
  return offerWaitlistSeats(
    withInstruction(state, classId, { seatOffers: offers.filter((id) => id !== learnerId) }),
    classId,
  );
}

/** A site administrator replaces the lead instructor of a published Class with another active Instructor at its site. */
export function substituteInstructor(state: PilotState, classId: string, facultyId: string): PilotState {
  const found = programClass(state, classId);
  if (!found?.record.published) return state;
  const current = found.record.deployment.facultyId;
  if (
    facultyId === current ||
    !eligibleFaculty(state, found.record.deployment.site ?? "center").some((row) => row.id === facultyId)
  )
    return state;
  const changed = withInstruction(state, classId, {
    instructorChanges: [...(instructionFor(state, classId).instructorChanges ?? []), { from: current, to: facultyId }],
  });
  return {
    ...changed,
    programPlans: changed.programPlans.map((plan) =>
      plan.id === classId && plan.classRecord
        ? { ...plan, classRecord: { ...plan.classRecord, deployment: { ...plan.classRecord.deployment, facultyId } } }
        : plan,
    ),
  };
}

/**
 * Assisted registration: site staff register a learner record into a Program Class through the same
 * direct-registration command learners use, so capacity, admission and closed registration apply.
 */
export function registerLearnerForClass(
  state: PilotState,
  classId: string,
  learnerId: string,
): { state: PilotState; message: string } {
  if (
    (!programClass(state, classId) && classId !== distributedClassId) ||
    !isLearner(state, learnerId) ||
    learnerId === "dashboard"
  )
    return { state, message: "Choose a learner and a Program Class." };
  const placements = state.personalLearning[learnerId] ?? {};
  const result = executeCommand(
    enrollmentOperations.registerDirect,
    placements,
    { offeringId: classId },
    { offerings: referenceOfferings(state), registeredCount: (id) => programSeatsTaken(state, id) },
  );
  if (result.status === "rejected") return { state, message: result.error.message };
  if (result.status === "unchanged") return { state, message: result.reason };
  return {
    state: { ...state, personalLearning: { ...state.personalLearning, [learnerId]: result.state } },
    message: "Registered.",
  };
}

/**
 * Lead instructor of a published Class who still has active access at its site. The pilot Class is led by the
 * seeded community instructor at the Community Learning Center.
 */
export function canInstruct(state: PilotState, classId: string, actorId: string) {
  if (classId === pilotClass.id)
    return actorId === "teacher" && eligibleFaculty(state, "center").some((row) => row.id === actorId);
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
  const { attendance, assessment, scores } = instructionFor(state, classId);
  return (
    sessions.length > 0 &&
    classRoster(state, classId).some((learner) => learner.id === learnerId) &&
    sessions.every((session) => ["present", "late"].includes(attendance[session.id]?.[learnerId] ?? "")) &&
    (!assessment || (scores?.[learnerId] ?? -1) >= assessment.passing)
  );
}

/** Why the assessment definition cannot change now, or `null`. */
export function assessmentChangeBlocked(state: PilotState, classId: string) {
  return Object.keys(instructionFor(state, classId).completions).length
    ? "Reopen confirmed completions before changing the assessment."
    : null;
}

/** Defines or revises the Class assessment. The maximum cannot fall below a recorded score. */
export function defineClassAssessment(
  state: PilotState,
  classId: string,
  draft: ClassAssessment,
  actorId: string,
): PilotState {
  const assessment = validAssessment(draft);
  const current = instructionFor(state, classId);
  if (!assessment || !canInstruct(state, classId, actorId) || assessmentChangeBlocked(state, classId)) return state;
  if (Object.values(current.scores ?? {}).some((points) => points > assessment.maxPoints)) return state;
  if (JSON.stringify(current.assessment) === JSON.stringify(assessment)) return state;
  return {
    ...state,
    classInstruction: { ...state.classInstruction, [classId]: { ...current, assessment } },
  };
}

/** Records (whole points within the maximum) or clears (`null`) a learner's score. Completed learners are locked. */
export function recordClassScore(
  state: PilotState,
  classId: string,
  learnerId: string,
  points: number | null,
  actorId: string,
): PilotState {
  const current = instructionFor(state, classId);
  if (
    !current.assessment ||
    !canInstruct(state, classId, actorId) ||
    !classRoster(state, classId).some((learner) => learner.id === learnerId) ||
    current.completions[learnerId] ||
    (points !== null && (!Number.isSafeInteger(points) || points < 0 || points > current.assessment.maxPoints))
  )
    return state;
  if ((current.scores?.[learnerId] ?? null) === points) return state;
  const scores = { ...current.scores };
  if (points === null) delete scores[learnerId];
  else scores[learnerId] = points;
  return { ...state, classInstruction: { ...state.classInstruction, [classId]: { ...current, scores } } };
}

/**
 * Confirms a learner's completion, or reopens a confirmed one with a reason (`reason`), which revokes the
 * certificate. Both are appended to the Class's completion history. Invalid commands change nothing.
 */
export function setClassCompletion(
  state: PilotState,
  classId: string,
  learnerId: string,
  confirmed: boolean,
  actorId: string,
  decision: { at: string; reason?: string },
): PilotState {
  const reason = decision.reason ?? "";
  // The pilot Class keeps its own completion review and credential issuance.
  if (!programClass(state, classId) || !canInstruct(state, classId, actorId)) return state;
  const current = instructionFor(state, classId);
  if (Boolean(current.completions[learnerId]) === confirmed) return state;
  if (confirmed && !completionEligible(state, classId, learnerId)) return state;
  if (!validInstant(decision.at) || (!confirmed && completionReopenError(reason))) return state;
  const completions = { ...current.completions };
  if (confirmed) completions[learnerId] = "confirmed";
  else delete completions[learnerId];
  const at = decision.at;
  const event: CompletionEvent = confirmed
    ? { learnerId, action: "confirmed", actorId, at }
    : { learnerId, action: "reopened", actorId, at, reason: reason.trim() };
  return {
    ...state,
    classInstruction: {
      ...state.classInstruction,
      [classId]: { ...current, completions, completionHistory: [...(current.completionHistory ?? []), event] },
    },
  };
}

/** One learner's completion decisions in a Class, oldest first. */
export function learnerCompletionHistory(
  state: Pick<PilotState, "classInstruction">,
  classId: string,
  learnerId: string,
) {
  return (instructionFor(state, classId).completionHistory ?? []).filter((row) => row.learnerId === learnerId);
}

/**
 * Completion certificates derive from instructor-confirmed completion; reopening the completion withdraws
 * the credential. Issued by the Class's organization.
 */
export function classCompletionCredentials(state: PilotState, learnerId: string) {
  const locate = siteLocator(state.institutions, state.launch.savedName || "Community Learning Center");
  return state.programPlans.flatMap((plan) => {
    if (!plan.classRecord) return [];
    const confirmed = state.classInstruction[plan.id]?.completions[learnerId] === "confirmed";
    // A certificate that was issued and then reopened stays on the record as revoked, with its reason.
    const last = learnerCompletionHistory(state, plan.id, learnerId).at(-1);
    const revoked = !confirmed && last?.action === "reopened" ? last : undefined;
    if (!confirmed && !revoked) return [];
    const issuer = locate(plan.classRecord.deployment.site).organization;
    return [
      {
        id: "class-completion-" + plan.id,
        offeringId: plan.id,
        kind: "completion_certificate" as const,
        motif: "learning" as const,
        title: plan.title + " · Certificate of completion",
        detail: revoked ? "Revoked: " + revoked.reason : "Noncredit certificate",
        issuer,
        period: plan.classRecord.schedule
          ? new Date(plan.classRecord.schedule.date + "T12:00:00Z").toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })
          : "",
        status: revoked
          ? { label: "Revoked", tone: "attention" as const }
          : { label: "Confirmed", tone: "success" as const },
      },
    ];
  });
}

/** Evidence-backed totals for the Program Classes hosted at the given sites. */
/**
 * The original pilot Class, read from its existing records as one Class at the Community Learning Center:
 * its roster, its three meetings, session attendance and the confirmed completion credential.
 */
function pilotClassEvidence(state: PilotState) {
  const roster = enrolledPeople(state);
  const attendance = instructionFor(state, pilotClass.id).attendance;
  let attendanceRecords = 0;
  let attended = 0;
  for (const meeting of meetings) {
    for (const person of roster) {
      const code = attendance[meeting.id]?.[person.id];
      if (!code) continue;
      attendanceRecords += 1;
      if (code === "present" || code === "late") attended += 1;
    }
  }
  const completions = credentialProjection(state).some(
    (row) => row.offeringId === pilotClass.id && row.status.label === "Confirmed",
  )
    ? 1
    : 0;
  return {
    enrolled: roster.length,
    attendanceRecords,
    attended,
    completions,
    expected: roster.length * meetings.length,
  };
}

/** Evidence-backed totals for every Class hosted at the given sites, the pilot Class included. */
export function classEvidence(state: PilotState, siteIds: ReadonlySet<string>) {
  const classes = state.programPlans.filter(
    (plan) => plan.classRecord?.published && siteIds.has(plan.classRecord.deployment.site ?? "center"),
  );
  const pilot = siteIds.has("center") ? pilotClassEvidence(state) : undefined;
  let enrolled = pilot?.enrolled ?? 0;
  let attendanceRecords = pilot?.attendanceRecords ?? 0;
  let attended = pilot?.attended ?? 0;
  let completions = pilot?.completions ?? 0;
  let expected = pilot?.expected ?? 0;
  for (const plan of classes) {
    const roster = classRoster(state, plan.id);
    const instruction = instructionFor(state, plan.id);
    enrolled += roster.length;
    expected += roster.length * classSessions(state, plan.id).length;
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
  return { classes: classes.length + (pilot ? 1 : 0), enrolled, attendanceRecords, attended, completions, expected };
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

/** Flat `learnerId:sessionId` projection of one Class's attendance, for readers that look up single cells. */
export function attendanceCells(state: Pick<PilotState, "classInstruction">, classId = pilotClass.id) {
  const cells: Record<string, AttendanceCode> = {};
  for (const [sessionId, rows] of Object.entries(instructionFor(state, classId).attendance)) {
    for (const [learnerId, code] of Object.entries(rows)) cells[learnerId + ":" + sessionId] = code;
  }
  return cells;
}

/** Converts the pre-migration pilot attendance map (`learnerId:meetingId` → code) into per-Class records. */
export function pilotAttendanceRecords(cells: Readonly<Record<string, string>>) {
  const attendance: ClassInstruction["attendance"] = {};
  for (const [key, code] of Object.entries(cells)) {
    const [learnerId, sessionId] = key.split(":");
    if (!learnerId || !sessionId || !attendanceCodes.includes(code as AttendanceCode)) continue;
    attendance[sessionId] = { ...attendance[sessionId], [learnerId]: code as AttendanceCode };
  }
  return attendance;
}

/** Evidence context for the distributed Class commands: its roster and each learner's completed activities. */
export function distributedEvidenceContext(state: PilotState) {
  return {
    distribution: state.networkDistribution,
    versions: state.curriculum.versions,
    roster: classRoster(state, distributedClassId).map((learner) => ({
      ...learner,
      completed:
        (learner.id === "dashboard"
          ? state.ecosystem[distributedClassId]
          : state.personalLearning[learner.id]?.[distributedClassId]) ?? [],
    })),
  };
}

/** Distributed Class evidence across its roster; `null` means not yet recorded, never zero. */
export function distributedEvidence(state: PilotState) {
  const roster = classRoster(state, distributedClassId);
  const instruction = instructionFor(state, distributedClassId);
  const session = instruction.attendance[distributedSessionId] ?? {};
  const recorded = roster.filter((learner) => session[learner.id] !== undefined);
  const scores = roster.flatMap((learner) =>
    instruction.scores?.[learner.id] === undefined ? [] : [instruction.scores[learner.id]!],
  );
  return {
    // Reviewed completions confirmed for each registered learner.
    completions: roster.filter((learner) => offeringCompletion(state, distributedClassId, learner.id).confirmed).length,
    registrations: roster.length,
    attended: recorded.length
      ? recorded.filter((learner) => session[learner.id] === "present" || session[learner.id] === "late").length
      : null,
    assessed: scores.length ? scores.length : null,
    points: scores.length ? scores.reduce((sum, value) => sum + value, 0) : null,
  };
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
    const pilot = classId === pilotClass.id;
    const distributed = classId === distributedClassId;
    if ((!pilot && !distributed && !programClass(state, classId)) || !value || typeof value !== "object") continue;
    const roster = new Set<string>(classRoster(state, classId).map((learner) => learner.id));
    const addedSessions: ScheduledSession[] = [];
    for (const row of Array.isArray(value.sessions) ? value.sessions : []) {
      const valid = restoreProgramClassSchedule(row);
      if (!valid || row.id !== "session-" + (addedSessions.length + 2)) break;
      addedSessions.push(row.cancelled === true ? { id: row.id, ...valid, cancelled: true } : { id: row.id, ...valid });
    }
    const withSessions = {
      ...state,
      classInstruction: { ...restored, [classId]: { attendance: {}, completions: {}, sessions: addedSessions } },
    };
    const sessions = new Set(classSessions(withSessions, classId).map((session) => session.id));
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
    const waitlist = [
      ...new Set(
        (Array.isArray(value.waitlist) ? value.waitlist : []).filter(
          (id): id is string => typeof id === "string" && isLearner(state, id) && !roster.has(id),
        ),
      ),
    ];
    const seatOffers = [
      ...new Set(
        (Array.isArray(value.seatOffers) ? value.seatOffers : []).filter(
          (id): id is string =>
            typeof id === "string" && isLearner(state, id) && !roster.has(id) && !waitlist.includes(id),
        ),
      ),
    ];
    const instructorChanges = (Array.isArray(value.instructorChanges) ? value.instructorChanges : []).filter(
      (row) =>
        row && /^(teacher|staff-[1-9]\d*)$/.test(String(row.from)) && /^(teacher|staff-[1-9]\d*)$/.test(String(row.to)),
    );
    const next: ClassInstruction = {
      attendance,
      completions: {},
      ...(addedSessions.length ? { sessions: addedSessions } : {}),
      ...(waitlist.length ? { waitlist } : {}),
      ...(seatOffers.length ? { seatOffers } : {}),
      ...(instructorChanges.length ? { instructorChanges } : {}),
    };
    const assessment = validAssessment(value.assessment);
    if (assessment) {
      next.assessment = assessment;
      const scores = Object.fromEntries(
        Object.entries(value.scores ?? {}).filter(
          ([learnerId, points]) =>
            roster.has(learnerId) && Number.isSafeInteger(points) && points >= 0 && points <= assessment.maxPoints,
        ),
      );
      if (Object.keys(scores).length) next.scores = scores;
    }
    if (pilot) {
      // The pilot Class stores session attendance here; completion and assessment keep their own records.
      if (Object.keys(attendance).length) restored[classId] = { attendance, completions: {} };
      continue;
    }
    if (distributed) {
      // Session attendance and the 0–5 local assessment per rostered learner, only once the Class is ready.
      // A score needs recorded attendance and every pinned activity completed by that learner.
      if (!networkDeliveryReady(state.networkDistribution)) continue;
      const lessons = networkOffering(state.networkDistribution, state.curriculum.versions)?.lessons ?? [];
      const completedBy = new Map(distributedEvidenceContext(state).roster.map((row) => [row.id, row.completed]));
      const scores = Object.fromEntries(
        Object.entries(value.scores ?? {}).filter(
          ([learnerId, points]) =>
            roster.has(learnerId) &&
            attendance[distributedSessionId]?.[learnerId] !== undefined &&
            lessons.length > 0 &&
            lessons.every((lesson) => completedBy.get(learnerId)?.includes(lesson)) &&
            Number.isSafeInteger(points) &&
            points >= 0 &&
            points <= distributedAssessment.maxPoints,
        ),
      );
      if (Object.keys(attendance).length)
        restored[classId] = {
          attendance,
          completions: {},
          ...(Object.keys(scores).length ? { assessment: distributedAssessment, scores } : {}),
        };
      continue;
    }
    const probe = { ...state, classInstruction: { ...restored, [classId]: next } };
    for (const [learnerId, status] of Object.entries(value.completions ?? {})) {
      if (status === "confirmed" && completionEligible(probe, classId, learnerId)) next.completions[learnerId] = status;
    }
    // History alternates confirmed → reopened per existing learner, by an instructor id, and must end in the
    // learner's restored completion status; a learner whose history does not is dropped from it.
    const history = (Array.isArray(value.completionHistory) ? value.completionHistory : []).flatMap(
      (row): CompletionEvent[] => {
        if (!row || typeof row.learnerId !== "string" || !isLearner(state, row.learnerId)) return [];
        if (!/^(teacher|staff-[1-9]\d*)$/.test(String(row.actorId)) || !validInstant(row.at)) return [];
        const base = { learnerId: row.learnerId, actorId: String(row.actorId), at: row.at };
        if (row.action === "confirmed") return [{ ...base, action: "confirmed" }];
        if (row.action === "reopened" && typeof row.reason === "string" && !completionReopenError(row.reason))
          return [{ ...base, action: "reopened", reason: row.reason.trim() }];
        return [];
      },
    );
    const consistent = new Set(
      [...new Set(history.map((row) => row.learnerId))].filter((learnerId) => {
        const events = history.filter((row) => row.learnerId === learnerId);
        const alternates = events.every((row, index) => row.action === (index % 2 ? "reopened" : "confirmed"));
        return alternates && (events.at(-1)?.action === "confirmed") === Boolean(next.completions[learnerId]);
      }),
    );
    const completionHistory = history.filter((row) => consistent.has(row.learnerId));
    if (completionHistory.length) next.completionHistory = completionHistory;
    if (
      Object.keys(attendance).length ||
      Object.keys(next.completions).length ||
      addedSessions.length ||
      waitlist.length ||
      seatOffers.length ||
      instructorChanges.length ||
      next.assessment ||
      next.completionHistory
    )
      restored[classId] = next;
  }
  return restored;
}

/** A learner's display name: a seeded learner workspace or a created learner record. */
export function learnerName(state: PilotState, id: string) {
  return (
    classLearners.find((learner) => learner.id === id)?.name ??
    state.learnerAccounts.find((row) => row.id === id)?.name ??
    "Former learner"
  );
}

/**
 * A Class's conversation scope from shared records: the pilot's seeded learner and instructor, or a published
 * Program Class's current lead instructor and roster. A substitution hands its conversations to the new lead.
 */
export function classConversationScope(state: PilotState, classId: string): ConversationScope | undefined {
  if (classId === pilotClass.id) return { classId, instructorId: "teacher", learnerIds: ["dashboard"] };
  const found = programClass(state, classId);
  if (!found?.record.published) return undefined;
  return {
    classId,
    instructorId: found.record.deployment.facultyId,
    learnerIds: classRoster(state, classId).map((learner) => learner.id),
  };
}

export function conversationClassTitle(state: PilotState, classId: string) {
  return classId === pilotClass.id ? pilotClass.title : (programClass(state, classId)?.planned.title ?? "Class");
}

/** The identities a workspace takes part in Class conversations as. */
export function workspaceParticipants(workspace: string): MessageParticipant[] {
  if (workspace === "teaching")
    return [
      { role: "instructor", id: "teacher" },
      { role: "learner", id: "teaching" },
    ];
  const staff = /^teaching:(staff-[1-9]\d*)$/.exec(workspace);
  if (staff) return [{ role: "instructor", id: staff[1]! }];
  return /^(?:dashboard|adult|olderAdult|learner-[1-9]\d*)$/.test(workspace)
    ? [{ role: "learner", id: workspace }]
    : [];
}

/** Every Class whose conversations the workspace takes part in, with the identity it acts as there. */
export function conversationScopes(state: PilotState, workspace: string) {
  const participants = workspaceParticipants(workspace);
  return [pilotClass.id, ...state.programPlans.map((plan) => plan.id)].flatMap((classId) => {
    const scope = classConversationScope(state, classId);
    const actor = scope && participants.find((participant) => conversationMember(scope, participant));
    return scope && actor ? [{ scope, actor }] : [];
  });
}

/** The conversations a workspace can open, oldest first. */
export function visibleConversations(state: PilotState, workspace: string) {
  const scopes = conversationScopes(state, workspace);
  return state.messageWorkspace.threads.flatMap((thread) => {
    const entry = scopes.find(({ scope, actor }) => canAccessThread(thread, scope, actor));
    return entry ? [{ thread, ...entry }] : [];
  });
}

export function participantName(state: PilotState, participant: MessageParticipant) {
  return participant.role === "instructor" ? facultyName(state, participant.id) : learnerName(state, participant.id);
}

/** The workspace a conversation participant reads in: the seeded instructor's, a staff member's or a learner's. */
export function conversationWorkspace(participant: MessageParticipant): Workspace {
  if (participant.role === "instructor")
    return participant.id === "teacher" ? "teaching" : staffWorkspace("teaching", participant.id);
  return participant.id as Workspace;
}
