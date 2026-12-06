import { pilotLessons } from "../../src/reference/fixtures/pilot-learning.ts";
import { activities, learners, meetings } from "../../src/reference/fixtures/pilot-teaching.ts";

export const storageKey = "brentwood-reference:pilot:v1";

export type PilotState = {
  completed: string[];
  notes: Record<string, string>;
  attendance: Record<string, string>;
  scores: Record<string, string>;
  applicantEnrolled: boolean;
  replies: string[];
  noticeRead: boolean;
};

export function initialState(): PilotState {
  return {
    completed: ["intro"],
    notes: {},
    applicantEnrolled: false,
    replies: [],
    noticeRead: false,
    attendance: Object.fromEntries(
      learners.flatMap((row, index) => [
        [row.id + ":m1", index === 2 ? "late" : "present"],
        [row.id + ":m2", index === 3 ? "absent" : "present"],
      ]),
    ),
    scores: Object.fromEntries(
      learners.flatMap((row, index) => [
        [row.id + ":a1", String(18 - index)],
        [row.id + ":a2", index === 2 ? "0" : String(9 - index)],
      ]),
    ),
  };
}

export function restoreState(raw: string | null): PilotState {
  try {
    const value = JSON.parse(raw ?? "null");
    if (!value || !Array.isArray(value.completed) || !value.notes || typeof value.notes !== "object") {
      return initialState();
    }
    const ids = new Set(pilotLessons.map((item) => item.id));
    const completed = [
      ...new Set<string>(value.completed.filter((id: unknown) => typeof id === "string" && ids.has(id))),
    ];
    const notes = Object.fromEntries(
      Object.entries(value.notes).filter(([id, note]) => ids.has(id) && typeof note === "string"),
    ) as Record<string, string>;
    const baseline = initialState();
    const people = enrolledPeople({ applicantEnrolled: value.applicantEnrolled === true });
    const attendance = restoreCells(value.attendance, baseline.attendance, people, meetings, (v) =>
      ["", "present", "late", "absent"].includes(v),
    );
    const scores = restoreCells(
      value.scores,
      baseline.scores,
      people,
      activities,
      (v) => v === "" || (/^\d+(\.\d+)?$/.test(v) && Number(v) <= 20),
    );
    return {
      completed,
      notes,
      attendance,
      scores,
      applicantEnrolled: value.applicantEnrolled === true,
      replies: Array.isArray(value.replies) ? value.replies.filter((v: unknown) => typeof v === "string") : [],
      noticeRead: value.noticeRead === true,
    };
  } catch {
    return initialState();
  }
}

export function completeActivity(state: PilotState, id: string): PilotState {
  if (!pilotLessons.some((item) => item.id === id) || state.completed.includes(id)) return state;
  return { ...state, completed: [...state.completed, id] };
}

export function saveNote(state: PilotState, id: string, note: string): PilotState {
  if (!pilotLessons.some((item) => item.id === id)) return state;
  return { ...state, notes: { ...state.notes, [id]: note } };
}

export function progress(state: PilotState) {
  return { value: state.completed.length, max: pilotLessons.length };
}

function restoreCells(
  value: unknown,
  fallback: Record<string, string>,
  people: readonly { id: string }[],
  columns: readonly { id: string }[],
  valid: (value: string) => boolean,
) {
  if (!value || typeof value !== "object") return fallback;
  const keys = new Set(people.flatMap((row) => columns.map((column) => row.id + ":" + column.id)));
  const entries = Object.entries(value).filter(
    ([key, cell]) => keys.has(key) && typeof cell === "string" && valid(cell),
  );
  return { ...fallback, ...Object.fromEntries(entries) } as Record<string, string>;
}

export function attendanceFor(state: PilotState, learnerId: string) {
  const values = meetings.map((meeting) => state.attendance[learnerId + ":" + meeting.id]);
  return {
    attended: values.filter((value) => value === "present" || value === "late").length,
    recorded: values.filter(Boolean).length,
  };
}

export const applicant = { id: "applicant", label: "Morgan Chen", detail: "Adult learner" };

export function enrolledPeople(state: Pick<PilotState, "applicantEnrolled">) {
  return state.applicantEnrolled ? [...learners, applicant] : learners;
}
