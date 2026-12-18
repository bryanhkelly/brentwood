// Browser-local fictional state for My Calendar, appointments, the school calendar, My Events and class
// announcements. Production authorization and persistence remain Becomuna-owned.
import { validCalendarDate, type CalendarResponse, type PersonalCalendarEvent } from "./calendar-state.ts";
import type { Workspace } from "./persona.ts";

/** The reference world's "today", shared with the workspace calendar. */
export const referenceToday = "2026-12-06";
export const referenceTimeZone = "America/Los_Angeles";
export const referenceTimeZoneLabel = "Pacific Time (America/Los_Angeles)";

export function shiftDate(date: string, days: number) {
  const value = new Date(date + "T12:00:00Z");
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function addMonths(date: string, months: number) {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  const first = new Date(Date.UTC(year, month - 1 + months, 1, 12));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0, 12)).getUTCDate();
  first.setUTCDate(Math.min(day, last));
  return first.toISOString().slice(0, 10);
}

export function dayDistance(from: string, to: string) {
  return Math.round((Date.parse(to + "T12:00:00Z") - Date.parse(from + "T12:00:00Z")) / 86400000);
}

export function minuteOf(time: string) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

export function clockLabel(time: string) {
  const minutes = minuteOf(time);
  const hour = Math.floor(minutes / 60);
  return (hour % 12 || 12) + ":" + String(minutes % 60).padStart(2, "0") + (hour < 12 ? " AM" : " PM");
}

export function longDateLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" }).format(new Date(date + "T12:00:00Z"));
}

export function mediumDateLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(date + "T12:00:00Z"),
  );
}

/** Splits a `datetime-local` value into a date and wall-clock time. */
export function splitLocal(value: string) {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(value);
  if (!match || !validCalendarDate(match[1]!) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(match[2]!)) return undefined;
  return { date: match[1]!, time: match[2]! };
}

/* ------------------------------------------------------------------ Personal appointments */

/**
 * Fictional appointments already on the seeded personas' calendars. They become stored records the first time
 * someone changes or answers them.
 */
export const seededAppointments: readonly PersonalCalendarEvent[] = [
  {
    id: "personal-morgan-check-in",
    owner: "teaching",
    title: "Progress check-in with the Morgan family",
    description: "A short call about Alex's AI & Digital Skills progress.",
    date: "2026-12-15",
    start: "15:30",
    end: "16:00",
    invitees: ["family"],
    responses: { family: "accepted" },
    cancelled: false,
  },
  ...[0, 1, 2].map((index): PersonalCalendarEvent => ({
    id: "personal-study-planning--" + (index + 1),
    owner: "dashboard",
    title: "Study planning",
    description: "Weekly planning time for assignments and practice.",
    date: shiftDate("2026-12-08", index * 7),
    start: "16:00",
    end: "16:30",
    invitees: ["teaching"],
    cancelled: false,
  })),
  {
    id: "personal-career-coaching",
    owner: "adult",
    title: "Career coaching call",
    description: "Talk through next steps after the financial literacy class.",
    date: "2026-12-10",
    start: "10:00",
    end: "10:45",
    invitees: [],
    cancelled: false,
  },
];

/** Stored appointments, plus seeded ones that have not been stored yet. */
export function effectiveAppointments(stored: readonly PersonalCalendarEvent[] | undefined) {
  const rows = stored ?? [];
  return [...rows, ...seededAppointments.filter((seed) => !rows.some((row) => row.id === seed.id))];
}

/** Writes changed appointments into the stored list, replacing earlier versions. */
export function storeAppointments(
  stored: readonly PersonalCalendarEvent[] | undefined,
  changed: readonly PersonalCalendarEvent[],
) {
  const rows = (stored ?? []).filter((row) => !changed.some((item) => item.id === row.id));
  return [...rows, ...changed];
}

/** A series is stored as separate dated appointments sharing an id prefix: `<base>--<n>`. */
export function appointmentSeries(id: string) {
  const match = /^(.*)--([1-9]\d*)$/.exec(id);
  return match ? { base: match[1]!, index: Number(match[2]) } : undefined;
}

/** Open appointments from this one onward in its series, this one first. */
export function followingAppointments(events: readonly PersonalCalendarEvent[], event: PersonalCalendarEvent) {
  const series = appointmentSeries(event.id);
  if (!series) return event.cancelled ? [] : [event];
  return events
    .filter((row) => {
      const other = appointmentSeries(row.id);
      return other?.base === series.base && other.index >= series.index && !row.cancelled;
    })
    .sort((a, b) => appointmentSeries(a.id)!.index - appointmentSeries(b.id)!.index);
}

export type AppointmentRepeat = "none" | "daily" | "weekly" | "monthly";

export type NewAppointment = {
  title: string;
  start: string;
  end: string;
  repeat: AppointmentRepeat;
  interval: string;
  count: string;
};

/** Validates a new appointment form. Returns field errors, or the dated appointments to add. */
export function planAppointments(
  draft: NewAppointment,
  owner: Workspace,
  invitees: readonly Workspace[],
  id: string,
): { errors: Partial<Record<keyof NewAppointment, string>>; events: PersonalCalendarEvent[] } {
  const errors: Partial<Record<keyof NewAppointment, string>> = {};
  const title = draft.title.trim();
  if (!title) errors.title = "Enter a title.";
  else if (title.length > 120) errors.title = "Use 120 characters or fewer.";
  const start = splitLocal(draft.start);
  const end = splitLocal(draft.end);
  if (!start) errors.start = "Enter a start date and time.";
  if (!end) errors.end = "Enter an end date and time.";
  else if (start && end.date !== start.date) errors.end = "End on the same day the appointment starts.";
  else if (start && end.time <= start.time) errors.end = "End after the start time.";
  const repeating = draft.repeat !== "none";
  const interval = repeating ? Number(draft.interval) : 1;
  const count = repeating ? Number(draft.count) : 1;
  if (repeating && !(Number.isInteger(interval) && interval >= 1 && interval <= 12))
    errors.interval = "Enter a whole number from 1 to 12.";
  if (repeating && !(Number.isInteger(count) && count >= 2 && count <= 52))
    errors.count = "Enter a whole number from 2 to 52.";
  if (Object.keys(errors).length || !start || !end) return { errors, events: [] };
  const dates = Array.from({ length: count }, (_, index) =>
    draft.repeat === "monthly"
      ? addMonths(start.date, index * interval)
      : shiftDate(start.date, index * interval * (draft.repeat === "weekly" ? 7 : 1)),
  );
  if (dayDistance(start.date, dates.at(-1)!) > 730)
    return { errors: { count: "Keep the series within two years." }, events: [] };
  return {
    errors,
    events: dates.map((date, index) => ({
      id: repeating ? id + "--" + (index + 1) : id,
      owner,
      title,
      description: "",
      date,
      start: start.time,
      end: end.time,
      invitees: invitees.filter((invitee) => invitee !== owner),
      cancelled: false,
    })),
  };
}

export type AppointmentChange = { title: string; start: string; end: string; scope: "this" | "following" };

/** Applies an organizer's change; moving the time asks invitees to answer again. */
export function changeAppointments(
  events: readonly PersonalCalendarEvent[],
  event: PersonalCalendarEvent,
  change: AppointmentChange,
): { errors: Partial<Record<keyof AppointmentChange, string>>; changed: PersonalCalendarEvent[] } {
  const errors: Partial<Record<keyof AppointmentChange, string>> = {};
  const title = change.title.trim();
  if (!title) errors.title = "Enter a title.";
  const start = splitLocal(change.start);
  const end = splitLocal(change.end);
  if (!start) errors.start = "Enter a start date and time.";
  if (!end) errors.end = "Enter an end date and time.";
  else if (start && end.date !== start.date) errors.end = "End on the same day the appointment starts.";
  else if (start && end.time <= start.time) errors.end = "End after the start time.";
  if (Object.keys(errors).length || !start || !end) return { errors, changed: [] };
  const shift = dayDistance(event.date, start.date);
  const targets = change.scope === "following" ? followingAppointments(events, event) : [event];
  const changed = targets.map((row): PersonalCalendarEvent => {
    const date = shiftDate(row.date, shift);
    const moved = date !== row.date || start.time !== row.start || end.time !== row.end;
    const next: PersonalCalendarEvent = { ...row, title: title.slice(0, 120), date, start: start.time, end: end.time };
    if (moved) delete next.responses;
    return next;
  });
  return { errors, changed };
}

export function replyToAppointment(event: PersonalCalendarEvent, person: Workspace, response: CalendarResponse) {
  if (event.cancelled || !event.invitees.includes(person)) return undefined;
  return { ...event, responses: { ...event.responses, [person]: response } };
}

/* ------------------------------------------------------------------ School calendar */

export type SchoolClosureKind = "holiday" | "weather" | "staff_day" | "other";
export type SchoolPeriodRecord = {
  id: string;
  name: string;
  kind: "year" | "term";
  yearId?: string;
  startsOn: string;
  endsOn: string;
};
export type SchoolClosureRecord = {
  id: string;
  name: string;
  kind: SchoolClosureKind;
  startsOn: string;
  endsOn: string;
  withdrawn: boolean;
  cancelledSessions: number;
};
export type SchoolCalendarState = { periods: SchoolPeriodRecord[]; closures: SchoolClosureRecord[] };

export const schoolCalendarStorageKey = "brentwood-reference:school-calendar";

export function initialSchoolCalendar(): SchoolCalendarState {
  return {
    periods: [
      { id: "year-1", name: "2026–2027 school year", kind: "year", startsOn: "2026-08-24", endsOn: "2027-06-04" },
      {
        id: "term-1",
        name: "Fall term",
        kind: "term",
        yearId: "year-1",
        startsOn: "2026-08-24",
        endsOn: "2026-12-18",
      },
      {
        id: "term-2",
        name: "Spring term",
        kind: "term",
        yearId: "year-1",
        startsOn: "2027-01-05",
        endsOn: "2027-06-04",
      },
    ],
    closures: [
      {
        id: "closure-1",
        name: "Thanksgiving break",
        kind: "holiday",
        startsOn: "2026-11-26",
        endsOn: "2026-11-27",
        withdrawn: false,
        cancelledSessions: 0,
      },
      {
        id: "closure-2",
        name: "Winter break",
        kind: "holiday",
        startsOn: "2026-12-21",
        endsOn: "2027-01-01",
        withdrawn: false,
        cancelledSessions: 0,
      },
      {
        id: "closure-3",
        name: "Staff planning day",
        kind: "staff_day",
        startsOn: "2027-01-04",
        endsOn: "2027-01-04",
        withdrawn: false,
        cancelledSessions: 0,
      },
    ],
  };
}

const closureKinds: readonly SchoolClosureKind[] = ["holiday", "weather", "staff_day", "other"];

export function restoreSchoolCalendar(raw: unknown): SchoolCalendarState {
  if (!raw || typeof raw !== "object") return initialSchoolCalendar();
  const value = raw as Partial<SchoolCalendarState>;
  if (!Array.isArray(value.periods) || !Array.isArray(value.closures)) return initialSchoolCalendar();
  const periods: SchoolPeriodRecord[] = [];
  for (const item of value.periods.slice(0, 100)) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !/^(year|term)-[1-9]\d*$/.test(item.id) ||
      periods.some((row) => row.id === item.id) ||
      typeof item.name !== "string" ||
      !item.name.trim() ||
      (item.kind !== "year" && item.kind !== "term") ||
      !validCalendarDate(item.startsOn) ||
      !validCalendarDate(item.endsOn) ||
      item.endsOn < item.startsOn ||
      (item.kind === "term" && !periods.some((row) => row.kind === "year" && row.id === item.yearId))
    )
      continue;
    periods.push({
      id: item.id,
      name: item.name.trim().slice(0, 120),
      kind: item.kind,
      ...(item.kind === "term" ? { yearId: item.yearId } : {}),
      startsOn: item.startsOn,
      endsOn: item.endsOn,
    });
  }
  const closures: SchoolClosureRecord[] = [];
  for (const item of value.closures.slice(0, 200)) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !/^closure-[1-9]\d*$/.test(item.id) ||
      closures.some((row) => row.id === item.id) ||
      typeof item.name !== "string" ||
      !item.name.trim() ||
      !closureKinds.includes(item.kind) ||
      !validCalendarDate(item.startsOn) ||
      !validCalendarDate(item.endsOn) ||
      item.endsOn < item.startsOn
    )
      continue;
    closures.push({
      id: item.id,
      name: item.name.trim().slice(0, 120),
      kind: item.kind,
      startsOn: item.startsOn,
      endsOn: item.endsOn,
      withdrawn: item.withdrawn === true,
      cancelledSessions:
        Number.isInteger(item.cancelledSessions) && item.cancelledSessions >= 0 ? item.cancelledSessions : 0,
    });
  }
  return { periods, closures };
}

type DatedDraft = { name: string; startsOn: string; endsOn: string };

function datedErrors(draft: DatedDraft) {
  const errors: Partial<Record<"name" | "startsOn" | "endsOn", string>> = {};
  if (!draft.name.trim()) errors.name = "Enter a name.";
  if (!validCalendarDate(draft.startsOn)) errors.startsOn = "Enter the first day.";
  if (!validCalendarDate(draft.endsOn)) errors.endsOn = "Enter the last day.";
  else if (validCalendarDate(draft.startsOn) && draft.endsOn < draft.startsOn)
    errors.endsOn = "The last day cannot be before the first day.";
  return errors;
}

function nextId(prefix: string, ids: readonly string[]) {
  return (
    prefix +
    "-" +
    (Math.max(0, ...ids.filter((id) => id.startsWith(prefix + "-")).map((id) => Number(id.slice(prefix.length + 1)))) +
      1)
  );
}

export function addClosure(
  state: SchoolCalendarState,
  draft: DatedDraft & { kind: SchoolClosureKind },
  cancelledSessions: number,
) {
  const errors = datedErrors(draft);
  if (Object.keys(errors).length) return { errors, state };
  const closure: SchoolClosureRecord = {
    id: nextId(
      "closure",
      state.closures.map((row) => row.id),
    ),
    name: draft.name.trim().slice(0, 120),
    kind: draft.kind,
    startsOn: draft.startsOn,
    endsOn: draft.endsOn,
    withdrawn: false,
    cancelledSessions,
  };
  return { errors, state: { ...state, closures: [...state.closures, closure] } };
}

export function addYear(state: SchoolCalendarState, draft: DatedDraft) {
  const errors = datedErrors(draft);
  if (Object.keys(errors).length) return { errors, state };
  const period: SchoolPeriodRecord = {
    id: nextId(
      "year",
      state.periods.map((row) => row.id),
    ),
    name: draft.name.trim().slice(0, 120),
    kind: "year",
    startsOn: draft.startsOn,
    endsOn: draft.endsOn,
  };
  return { errors, state: { ...state, periods: [...state.periods, period] } };
}

export function addTerm(state: SchoolCalendarState, draft: DatedDraft & { yearId: string }) {
  const errors: Partial<Record<"name" | "startsOn" | "endsOn" | "yearId", string>> = datedErrors(draft);
  const year = state.periods.find((row) => row.kind === "year" && row.id === draft.yearId);
  if (!year) errors.yearId = "Choose an academic year.";
  else if (!errors.startsOn && !errors.endsOn && (draft.startsOn < year.startsOn || draft.endsOn > year.endsOn))
    errors.endsOn = "Keep the term within " + year.name + ".";
  if (Object.keys(errors).length) return { errors, state };
  const period: SchoolPeriodRecord = {
    id: nextId(
      "term",
      state.periods.map((row) => row.id),
    ),
    name: draft.name.trim().slice(0, 120),
    kind: "term",
    yearId: draft.yearId,
    startsOn: draft.startsOn,
    endsOn: draft.endsOn,
  };
  return { errors, state: { ...state, periods: [...state.periods, period] } };
}

export function withdrawClosure(state: SchoolCalendarState, id: string) {
  if (!state.closures.some((row) => row.id === id && !row.withdrawn)) return undefined;
  return { ...state, closures: state.closures.map((row) => (row.id === id ? { ...row, withdrawn: true } : row)) };
}

/** Dates covered by the active closures. */
export function closureDates(state: SchoolCalendarState) {
  return state.closures
    .filter((row) => !row.withdrawn)
    .flatMap((row) =>
      Array.from({ length: Math.min(366, dayDistance(row.startsOn, row.endsOn) + 1) }, (_, index) => ({
        id: row.id + ":" + index,
        date: shiftDate(row.startsOn, index),
        title: row.name,
      })),
    );
}

/* ------------------------------------------------------------------ Class announcements */

export type StoredAnnouncement = {
  id: string;
  classId: string;
  title: string;
  body: string;
  author: Workspace;
  postedAt: string;
  withdrawn: boolean;
};

export const announcementsStorageKey = "brentwood-reference:class-announcements";

export function initialAnnouncements(): StoredAnnouncement[] {
  return [
    {
      id: "announcement-1",
      classId: "digital",
      title: "Welcome to AI & Digital Skills",
      body: "Our first session meets Monday at the Community Learning Center. Bring a charged device if you have one; loaners are available.",
      author: "teaching",
      postedAt: "2026-12-04T17:00:00.000Z",
      withdrawn: false,
    },
    {
      id: "announcement-2",
      classId: "digital",
      title: "Practice lab is open Thursday",
      body: "The computer lab is open from 3 to 5 PM on Thursday for anyone who wants extra practice before the review session.",
      author: "teaching",
      postedAt: "2026-12-05T20:30:00.000Z",
      withdrawn: false,
    },
  ];
}

export function restoreAnnouncements(raw: unknown): StoredAnnouncement[] {
  if (!Array.isArray(raw)) return initialAnnouncements();
  const rows: StoredAnnouncement[] = [];
  for (const item of raw.slice(0, 500)) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !/^announcement-[1-9]\d*$/.test(item.id) ||
      rows.some((row) => row.id === item.id) ||
      typeof item.classId !== "string" ||
      !/^[a-z0-9-]{1,80}$/.test(item.classId) ||
      typeof item.title !== "string" ||
      !item.title.trim() ||
      typeof item.body !== "string" ||
      !item.body.trim() ||
      typeof item.author !== "string" ||
      typeof item.postedAt !== "string" ||
      !Number.isFinite(Date.parse(item.postedAt))
    )
      continue;
    rows.push({
      id: item.id,
      classId: item.classId,
      title: item.title.trim().slice(0, 160),
      body: item.body.trim().slice(0, 4000),
      author: item.author as Workspace,
      postedAt: item.postedAt,
      withdrawn: item.withdrawn === true,
    });
  }
  return rows;
}

export function postAnnouncement(
  rows: readonly StoredAnnouncement[],
  classId: string,
  author: Workspace,
  draft: { title: string; body: string },
  postedAt: string,
) {
  if (!draft.title.trim() || !draft.body.trim()) return undefined;
  const announcement: StoredAnnouncement = {
    id: nextId(
      "announcement",
      rows.map((row) => row.id),
    ),
    classId,
    title: draft.title.trim().slice(0, 160),
    body: draft.body.trim().slice(0, 4000),
    author,
    postedAt,
    withdrawn: false,
  };
  return [...rows, announcement];
}

export function withdrawAnnouncement(rows: readonly StoredAnnouncement[], id: string) {
  if (!rows.some((row) => row.id === id && !row.withdrawn)) return undefined;
  return rows.map((row) => (row.id === id ? { ...row, withdrawn: true } : row));
}
