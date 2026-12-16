import {
  addClassSession,
  cancelClassSession,
  defineClassAssessment,
  recordClassAttendance,
  recordClassScore,
  setClassCompletion,
} from "./class-instruction-state.ts";
import {
  precondition,
  type CommandContract,
  type RegisteredContract,
  type SdkBinding,
} from "./interaction-contract.ts";
import type { PilotState } from "./state.ts";

type ClassInput = { classId: string; actorId: string };
type LearnerInput = ClassInput & { learnerId: string };
type AttendanceInput = LearnerInput & { sessionId: string };
type InstructionCommand<Input> = CommandContract<PilotState, Input, void>;

function command<Input>(
  id: string,
  summary: string,
  sdk: SdkBinding,
  apply: (state: PilotState, input: Input) => PilotState,
  blocked: string,
): InstructionCommand<Input> {
  return {
    id: "class-instruction." + id,
    kind: "command",
    summary,
    roles: ["facilitator"],
    sdk,
    effects: ["facilitation", "learner", "calendar", "academic-records", "intelligence"],
    validate: (state, input) => (apply(state, input) === state ? precondition(blocked) : null),
    apply,
  };
}

function binding(operationId: string, path: string, gap: string): SdkBinding {
  return { status: "partial", operationId, method: "POST", path, gap };
}

export const classInstructionOperations = {
  recordAttendance: command<AttendanceInput & { code: NonNullable<Parameters<typeof recordClassAttendance>[4]> }>(
    "record-attendance",
    "Record session attendance for a rostered learner.",
    binding(
      "recordSessionAttendance",
      "/api/v1/session-participants/{participantId}/attendance",
      "Map session participant and attendance revision identifiers, expected head and evidence.",
    ),
    (state, input) =>
      recordClassAttendance(state, input.classId, input.sessionId, input.learnerId, input.code, input.actorId),
    "An active lead instructor, current session and rostered learner are required for changed attendance.",
  ),
  clearAttendance: command<AttendanceInput>(
    "clear-attendance",
    "Clear unconfirmed learner attendance.",
    { status: "gap", gap: "Pinned attendance recording requires an explicit state; clearing has no direct operation." },
    (state, input) =>
      recordClassAttendance(state, input.classId, input.sessionId, input.learnerId, null, input.actorId),
    "Only current attendance without confirmed completion may be cleared by the active instructor.",
  ),
  addSession: command<ClassInput & { draft: Parameters<typeof addClassSession>[2] }>(
    "add-session",
    "Schedule an additional Class session.",
    binding(
      "scheduleClassOccurrence",
      "/api/v1/classes/{classId}/sessions",
      "Map the reference schedule to production occurrence identity, time zone and scheduling input.",
    ),
    (state, input) => addClassSession(state, input.classId, input.draft, input.actorId),
    "Supply a valid new session schedule before completion is confirmed.",
  ),
  cancelSession: command<ClassInput & { sessionId: string }>(
    "cancel-session",
    "Cancel an added session without attendance evidence.",
    binding(
      "cancelClassOccurrence",
      "/api/v1/class-sessions/{occurrenceId}/cancel",
      "Map occurrence identity and production cancellation input.",
    ),
    (state, input) => cancelClassSession(state, input.classId, input.sessionId, input.actorId),
    "Only an added, unrecorded session can be cancelled before completion is confirmed.",
  ),
  defineAssessment: command<ClassInput & { draft: Parameters<typeof defineClassAssessment>[2] }>(
    "define-assessment",
    "Define the local Class completion assessment.",
    {
      status: "gap",
      gap: "The local single-score assessment does not represent the multi-step fixed assessment publication contract.",
    },
    (state, input) => defineClassAssessment(state, input.classId, input.draft, input.actorId),
    "Supply a valid assessment definition consistent with scores and unlocked completions.",
  ),
  recordScore: command<LearnerInput & { points: number | null }>(
    "record-score",
    "Record or clear a local Class completion assessment score.",
    {
      status: "gap",
      gap: "The local score has no production response, submission or grade revision identity.",
    },
    (state, input) => recordClassScore(state, input.classId, input.learnerId, input.points, input.actorId),
    "A rostered learner, valid score change and unlocked completion are required.",
  ),
  confirmCompletion: command<LearnerInput & { at: string }>(
    "confirm-completion",
    "Confirm completion against attendance and assessment evidence.",
    binding(
      "recordClassCompletion",
      "/api/v1/class-enrollments/{classEnrollmentId}/completion",
      "Map enrollment and adopted completion policy, evidence and idempotency key; award issuance is separate.",
    ),
    (state, input) => setClassCompletion(state, input.classId, input.learnerId, true, input.actorId, { at: input.at }),
    "Completion requires an active instructor and all required evidence.",
  ),
  reopenCompletion: command<LearnerInput & { at: string; reason: string }>(
    "reopen-completion",
    "Reopen a confirmed completion with an audit reason.",
    {
      status: "gap",
      gap: "Revoking an award is not the same as reopening the underlying Class completion decision.",
    },
    (state, input) =>
      setClassCompletion(state, input.classId, input.learnerId, false, input.actorId, {
        at: input.at,
        reason: input.reason,
      }),
    "A confirmed completion, active instructor and reopening reason are required.",
  ),
} as const;

export const classInstructionContracts: readonly RegisteredContract[] = Object.values(classInstructionOperations);
