import {
  closeObsoleteExcuse,
  recordDaily,
  requestExcuse,
  resolveAbsenceNotice,
  reviewExcuse,
  submitAbsenceNotice,
  type DailyAttendanceState,
  type DailyStatus,
} from "./daily-attendance-state.ts";
import {
  precondition,
  type CommandContract,
  type ReferenceRole,
  type RegisteredContract,
  type SdkBinding,
} from "./interaction-contract.ts";

type AttendanceCommand<Input> = CommandContract<DailyAttendanceState, Input, void>;

function command<Input>(
  id: string,
  summary: string,
  sdk: SdkBinding,
  roles: readonly ReferenceRole[],
  apply: (state: DailyAttendanceState, input: Input) => DailyAttendanceState,
  blocked: string,
): AttendanceCommand<Input> {
  return {
    id: "daily-attendance." + id,
    kind: "command",
    summary,
    roles,
    sdk,
    effects: ["learner", "academic-records", "registrar", "intelligence"],
    validate: (state, input) => (apply(state, input) === state ? precondition(blocked) : null),
    apply,
  };
}

function binding(operationId: string, path: string, gap: string): SdkBinding {
  return { status: "partial", operationId, method: "POST", path, gap };
}

export const dailyAttendanceOperations = {
  record: command<{ person: string; date: string; status: DailyStatus; evidence: string; priorId?: string }>(
    "record",
    "Record daily attendance or append a correction to its current revision.",
    binding(
      "recordDailyAttendance",
      "/api/v1/daily-attendance",
      "Map the enrollment, prior attendance and presence evidence to production IDs and an idempotency key.",
    ),
    ["registrar", "facilitator"],
    (state, input) => recordDaily(state, input.person, input.date, input.status, input.evidence, input.priorId),
    "Select a valid learner and date, supply evidence and use the current attendance revision.",
  ),
  requestExcuse: command<{ attendanceId: string; reason: string }>(
    "request-excuse",
    "Request an excuse for a current attendance record.",
    binding(
      "submitAttendanceExcuse",
      "/api/v1/daily-attendance/{attendanceId}/excuse-requests",
      "Map reference attendance identity and request provenance to the production contract.",
    ),
    ["learner"],
    (state, input) => requestExcuse(state, input.attendanceId, input.reason),
    "A current eligible attendance record, a reason and no existing request are required.",
  ),
  reviewExcuse: command<{ id: string; decision: "approved" | "denied"; reason: string }>(
    "review-excuse",
    "Review an excuse against the current attendance revision.",
    binding(
      "reviewAttendanceExcuse",
      "/api/v1/attendance-excuses/{requestId}/review",
      "Map request and operation identifiers and the production idempotency key.",
    ),
    ["registrar"],
    (state, input) => reviewExcuse(state, input.id, input.decision, input.reason),
    "Review a pending request against a current attendance record and provide a reason.",
  ),
  closeObsolete: command<{ id: string; reason: string }>(
    "close-obsolete",
    "Close a pending excuse for a superseded attendance record without rewriting history.",
    {
      status: "gap",
      gap: "The pinned excuse review operation accepts approved or denied, not closure of a superseded request.",
    },
    ["registrar"],
    (state, input) => closeObsoleteExcuse(state, input.id, input.reason),
    "Only a pending request for superseded attendance may be closed with a reason.",
  ),
  submitNotice: command<{ date: string; reason: string }>(
    "submit-notice",
    "Submit an absence notice without creating an official attendance record.",
    binding(
      "submitAttendanceAbsenceNotice",
      "/api/v1/attendance-absence-notices",
      "Map learner, attendance day and production request identity.",
    ),
    ["learner"],
    (state, input) => submitAbsenceNotice(state, input.date, input.reason),
    "Choose an eligible date and reason without an existing active notice.",
  ),
  resolveNotice: command<{ index: number; resolution: "acknowledged" | "withdrawn" }>(
    "resolve-notice",
    "Acknowledge or withdraw an absence notice independently of attendance.",
    binding(
      "resolveAttendanceAbsenceNotice",
      "/api/v1/attendance-absence-notices/{noticeId}/resolve",
      "Map the reference notice index to a production notice ID and idempotency key.",
    ),
    ["registrar", "learner"],
    (state, input) => resolveAbsenceNotice(state, input.index, input.resolution),
    "The notice no longer permits this resolution.",
  ),
} as const;

export const dailyAttendanceContracts: readonly RegisteredContract[] = Object.values(dailyAttendanceOperations);
