export const dailyPeople = [
  { id: "alex", name: "Alex Morgan" },
  { id: "jordan", name: "Jordan Lee" },
  { id: "sam", name: "Sam Rivera" },
  { id: "maya", name: "Maya Chen" },
] as const;
export const dailyStates = ["present", "absent", "late", "excused", "partial"] as const;
export type DailyStatus = (typeof dailyStates)[number];
export type DailyRecord = {
  id: string;
  person: string;
  date: string;
  state: DailyStatus;
  revision: number;
  priorId?: string;
  evidence: string;
};
type Excuse = {
  id: string;
  attendanceId: string;
  reason: string;
  decision: "pending" | "approved" | "denied" | "closed";
  reviewReason?: string;
};
type Absence = { date: string; reason: string; state: "submitted" | "acknowledged" | "withdrawn" };
export type DailyAttendanceState = { records: DailyRecord[]; excuses: Excuse[]; notices: Absence[] };

export function initialDailyAttendance(): DailyAttendanceState {
  return {
    records: dailyPeople.map((person, index) => ({
      id: "day-" + (index + 1),
      person: person.id,
      date: "2026-12-04",
      state: (["present", "late", "absent", "excused"] as const)[index]!,
      revision: 1,
      evidence: "Staff observation",
    })),
    excuses: [],
    notices: [],
  };
}

export function currentDailyRecords(state: DailyAttendanceState) {
  const superseded = new Set(state.records.map((record) => record.priorId));
  return state.records.filter((record) => !superseded.has(record.id));
}

export function recordDaily(
  state: DailyAttendanceState,
  person: string,
  date: string,
  status: DailyStatus,
  evidence: string,
  priorId?: string,
): DailyAttendanceState {
  const prior = currentDailyRecords(state).find((record) => record.person === person && record.date === date);
  if (
    !dailyPeople.some((item) => item.id === person) ||
    !["2026-12-04", "2026-12-07"].includes(date) ||
    !dailyStates.includes(status) ||
    !evidence.trim() ||
    prior?.id !== priorId
  )
    return state;
  return {
    ...state,
    records: [
      ...state.records,
      {
        id: "day-" + (state.records.length + 1),
        person,
        date,
        state: status,
        revision: (prior?.revision ?? 0) + 1,
        ...(priorId ? { priorId } : {}),
        evidence: evidence.trim().slice(0, 2000),
      },
    ],
  };
}

export function requestExcuse(state: DailyAttendanceState, attendanceId: string, reason: string): DailyAttendanceState {
  const record = currentDailyRecords(state).find((item) => item.id === attendanceId && item.person === "alex");
  if (
    !record ||
    !["absent", "late", "partial"].includes(record.state) ||
    !reason.trim() ||
    state.excuses.some((item) => item.attendanceId === attendanceId)
  )
    return state;
  return {
    ...state,
    excuses: [
      ...state.excuses,
      {
        id: "excuse-" + (state.excuses.length + 1),
        attendanceId,
        reason: reason.trim().slice(0, 2000),
        decision: "pending",
      },
    ],
  };
}

export function reviewExcuse(
  state: DailyAttendanceState,
  id: string,
  decision: "approved" | "denied",
  reason: string,
): DailyAttendanceState {
  const request = state.excuses.find((item) => item.id === id && item.decision === "pending");
  if (!request || !reason.trim()) return state;
  const record = currentDailyRecords(state).find((item) => item.id === request.attendanceId);
  if (!record) return state;
  const next =
    decision === "approved"
      ? recordDaily(state, record.person, record.date, "excused", "Approved excuse: " + reason, record.id)
      : state;
  if (decision === "approved" && next === state) return state;
  return {
    ...next,
    excuses: state.excuses.map((item) =>
      item === request ? { ...item, decision, reviewReason: reason.trim().slice(0, 2000) } : item,
    ),
  };
}

export function closeObsoleteExcuse(state: DailyAttendanceState, id: string, reason: string): DailyAttendanceState {
  const request = state.excuses.find((item) => item.id === id && item.decision === "pending");
  if (!request || !reason.trim() || !state.records.some((record) => record.id === request.attendanceId)) return state;
  if (currentDailyRecords(state).some((record) => record.id === request.attendanceId)) return state;
  return {
    ...state,
    excuses: state.excuses.map((item) =>
      item === request ? { ...item, decision: "closed", reviewReason: reason.trim().slice(0, 2000) } : item,
    ),
  };
}

export function submitAbsenceNotice(state: DailyAttendanceState, date: string, reason: string): DailyAttendanceState {
  if (
    date !== "2026-12-07" ||
    !reason.trim() ||
    state.notices.some((item) => item.date === date && item.state !== "withdrawn")
  )
    return state;
  return { ...state, notices: [...state.notices, { date, reason: reason.trim().slice(0, 2000), state: "submitted" }] };
}

export function resolveAbsenceNotice(
  state: DailyAttendanceState,
  index: number,
  resolution: "acknowledged" | "withdrawn",
): DailyAttendanceState {
  const item = state.notices[index];
  if (!item || item.state === "withdrawn" || (resolution === "acknowledged" && item.state !== "submitted"))
    return state;
  return {
    ...state,
    notices: state.notices.map((notice, i) => (i === index ? { ...notice, state: resolution } : notice)),
  };
}

export function restoreDailyAttendance(raw: unknown): DailyAttendanceState {
  const seed = initialDailyAttendance();
  if (!raw || typeof raw !== "object") return seed;
  const value = raw as Partial<DailyAttendanceState>;
  if (!Array.isArray(value.records) || !Array.isArray(value.excuses) || !Array.isArray(value.notices)) return seed;
  let state: DailyAttendanceState = { records: [], excuses: [], notices: [] };
  for (const item of value.records) {
    if (!item || typeof item.evidence !== "string") continue;
    const next = recordDaily(state, item.person, item.date, item.state, item.evidence, item.priorId);
    if (next !== state && next.records.at(-1)?.id === item.id) state = next;
  }
  if (state.records.length < seed.records.length) return seed;
  for (const item of value.excuses) {
    if (
      item &&
      typeof item.reason === "string" &&
      state.records.some((record) => record.id === item.attendanceId && record.person === "alex") &&
      ["pending", "approved", "denied", "closed"].includes(item.decision) &&
      (item.decision !== "closed" ||
        (!currentDailyRecords(state).some((record) => record.id === item.attendanceId) &&
          typeof item.reviewReason === "string" &&
          !!item.reviewReason.trim())) &&
      !state.excuses.some((request) => request.id === item.id || request.attendanceId === item.attendanceId)
    ) {
      state.excuses.push({
        id: item.id,
        attendanceId: item.attendanceId,
        reason: item.reason.slice(0, 2000),
        decision: item.decision,
        ...(typeof item.reviewReason === "string" ? { reviewReason: item.reviewReason.slice(0, 2000) } : {}),
      });
    }
  }
  for (const item of value.notices) {
    if (
      item?.date === "2026-12-07" &&
      typeof item.reason === "string" &&
      ["submitted", "acknowledged", "withdrawn"].includes(item.state)
    )
      state.notices.push({ date: item.date, reason: item.reason.slice(0, 2000), state: item.state });
  }
  return state;
}

export function dailyLabel(status: DailyStatus) {
  return status[0]!.toUpperCase() + status.slice(1);
}

export function dailyDate(date: string) {
  return date === "2026-12-04" ? "Dec 4, 2026" : "Dec 7, 2026";
}
