import { personas, type Workspace } from "./persona.ts";

export type CalendarResponse = "accepted" | "tentative" | "declined";

export type PersonalCalendarEvent = {
  id: string;
  /** A persona workspace or a created learner. */
  owner: Workspace;
  title: string;
  description: string;
  date: string;
  start: string;
  end: string;
  invitees: Workspace[];
  cancelled: boolean;
  allDay?: boolean;
  through?: string;
  repeat?: "daily" | "weekly";
  count?: number;
  excludedDates?: string[];
  responses?: Partial<Record<Workspace, CalendarResponse>>;
};

export function validCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** `learnerIds` are the created learners that exist; their events and invitations are kept. */
export function restoreCalendarEvents(raw: unknown, learnerIds: readonly string[] = []): PersonalCalendarEvent[] {
  if (!Array.isArray(raw)) return [];
  const owners: readonly Workspace[] = [...personas, ...(learnerIds as Workspace[])];
  const result: PersonalCalendarEvent[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    if (
      typeof item.id !== "string" ||
      result.some((event) => event.id === item.id) ||
      !owners.includes(item.owner) ||
      typeof item.title !== "string" ||
      !item.title.trim() ||
      typeof item.date !== "string" ||
      !validCalendarDate(item.date) ||
      typeof item.start !== "string" ||
      typeof item.end !== "string" ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.start) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.end) ||
      (item.allDay !== true && item.end <= item.start)
    )
      continue;
    const allDay = item.allDay === true;
    const repeat = item.repeat === "daily" || item.repeat === "weekly" ? item.repeat : undefined;
    const count = Number.isInteger(item.count) && item.count >= 2 && item.count <= 52 ? Number(item.count) : 2;
    const through =
      allDay &&
      typeof item.through === "string" &&
      validCalendarDate(item.through) &&
      item.through >= item.date &&
      dayDistance(item.date, item.through) <= 30
        ? item.through
        : undefined;
    const invitees = owners.filter(
      (persona) => Array.isArray(item.invitees) && item.invitees.includes(persona) && persona !== item.owner,
    );
    const responses: Partial<Record<Workspace, CalendarResponse>> = {};
    for (const persona of invitees) {
      const response = item.responses?.[persona];
      if (response === "accepted" || response === "tentative" || response === "declined") responses[persona] = response;
    }
    result.push({
      id: item.id,
      owner: item.owner,
      title: item.title.trim().slice(0, 120),
      description: typeof item.description === "string" ? item.description.slice(0, 1000) : "",
      date: item.date,
      start: item.start,
      end: item.end,
      invitees,
      ...(allDay ? { allDay: true } : {}),
      ...(through && through !== item.date ? { through } : {}),
      ...(repeat ? { repeat, count } : {}),
      ...(Array.isArray(item.excludedDates)
        ? {
            excludedDates: [
              ...new Set<string>(
                item.excludedDates.filter((date: unknown) => typeof date === "string" && validCalendarDate(date)),
              ),
            ],
          }
        : {}),
      ...(Object.keys(responses).length ? { responses } : {}),
      cancelled: item.cancelled === true,
    });
  }
  return result;
}

export function visiblePersonalEvents(events: readonly PersonalCalendarEvent[], persona: Workspace) {
  return events.filter((event) => event.owner === persona || event.invitees.includes(persona));
}

function dayDistance(from: string, to: string) {
  return Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000);
}
function addDays(date: string, days: number) {
  const value = new Date(date + "T00:00:00Z");
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

/** Bounded synthetic recurrence expansion. A multi-day all-day occurrence is projected once per occupied date. */
export function calendarOccurrences(event: PersonalCalendarEvent) {
  const count = event.repeat ? (event.count ?? 2) : 1;
  const duration = event.allDay && event.through ? Math.max(0, dayDistance(event.date, event.through)) : 0;
  return Array.from({ length: count }, (_, index) => {
    const starts = addDays(event.date, index * (event.repeat === "weekly" ? 7 : 1));
    if (event.excludedDates?.includes(starts)) return [];
    return Array.from({ length: duration + 1 }, (_, offset) => ({
      date: addDays(starts, offset),
      starts,
      id: index === 0 && offset === 0 ? event.id : event.id + ":" + starts + ":" + offset,
    }));
  }).flat();
}

export function respondToCalendarEvent(event: PersonalCalendarEvent, persona: Workspace, response: CalendarResponse) {
  if (event.cancelled || !event.invitees.includes(persona)) return event;
  return { ...event, responses: { ...event.responses, [persona]: response } };
}

export function exportCalendarIcs(
  entries: readonly {
    id: string;
    date: string;
    title: string;
    description?: string;
    timeLabel: string;
    startMinute?: number;
    endMinute?: number;
    allDay?: boolean;
    cancelled?: boolean;
  }[],
) {
  const escape = (value: string) =>
    value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const compact = (date: string) => date.replace(/-/g, "");
  const local = (date: string, minute: number) =>
    compact(date) +
    "T" +
    String(Math.floor(minute / 60)).padStart(2, "0") +
    String(minute % 60).padStart(2, "0") +
    "00";
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Brentwood//Fictional reference calendar//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VTIMEZONE",
    "TZID:America/Los_Angeles",
    "BEGIN:DAYLIGHT",
    "DTSTART:20070311T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
    "TZOFFSETFROM:-0800",
    "TZOFFSETTO:-0700",
    "TZNAME:PDT",
    "END:DAYLIGHT",
    "BEGIN:STANDARD",
    "DTSTART:20071104T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
    "TZOFFSETFROM:-0700",
    "TZOFFSETTO:-0800",
    "TZNAME:PST",
    "END:STANDARD",
    "END:VTIMEZONE",
  ];
  for (const entry of entries) {
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + escape(entry.id) + "@brentwood-reference.invalid",
      "DTSTAMP:" + stamp,
      "SUMMARY:" + escape(entry.title),
    );
    if (entry.startMinute !== undefined && !entry.allDay) {
      lines.push("DTSTART;TZID=America/Los_Angeles:" + local(entry.date, entry.startMinute));
      if (entry.endMinute !== undefined)
        lines.push("DTEND;TZID=America/Los_Angeles:" + local(entry.date, entry.endMinute));
    } else {
      lines.push("DTSTART;VALUE=DATE:" + compact(entry.date), "DTEND;VALUE=DATE:" + compact(addDays(entry.date, 1)));
    }
    lines.push("DESCRIPTION:" + escape([entry.timeLabel, entry.description].filter(Boolean).join(" · ")));
    if (entry.cancelled) lines.push("STATUS:CANCELLED");
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  // Fold at UTF-8 byte boundaries per RFC 5545.
  const encoder = new TextEncoder();
  return (
    lines
      .map((line) => {
        let result = "";
        let length = 0;
        for (const char of line) {
          const bytes = encoder.encode(char).length;
          if (length + bytes > 75) {
            result += "\r\n ";
            length = 1;
          }
          result += char;
          length += bytes;
        }
        return result;
      })
      .join("\r\n") + "\r\n"
  );
}

/** Free/busy computation carries no private event titles or identifiers. */
export type BusyInterval = { start: number; end: number };
export function commonAvailability(
  participants: readonly { busy: readonly BusyInterval[] }[],
  duration: number,
  start = 480,
  end = 1080,
) {
  if (!Number.isInteger(duration) || duration <= 0 || duration > end - start) return [];
  return Array.from(
    { length: Math.max(0, Math.floor((end - start - duration) / 30) + 1) },
    (_, i) => start + i * 30,
  ).filter((minute) =>
    participants.every((participant) =>
      participant.busy.every((busy) => minute >= busy.end || minute + duration <= busy.start),
    ),
  );
}

/** Shared busy-time rules for conflict warnings and participant availability. */
type CalendarBusyEntry = {
  date: string;
  seriesId?: string;
  cancelled?: boolean;
  blocksTime?: boolean;
  allDay?: boolean;
  startMinute?: number;
  endMinute?: number;
  sourceLabel?: string;
};

export function calendarBusyInterval(entry: CalendarBusyEntry, date: string, excludeSeriesId?: string) {
  if (
    entry.date !== date ||
    entry.cancelled ||
    entry.blocksTime === false ||
    (excludeSeriesId !== undefined && entry.seriesId === excludeSeriesId) ||
    entry.sourceLabel === "Observances"
  )
    return undefined;
  if (entry.allDay) return { start: 0, end: 1440 };
  if (entry.startMinute === undefined || entry.endMinute === undefined || entry.endMinute <= entry.startMinute)
    return undefined;
  return { start: entry.startMinute, end: entry.endMinute };
}

export function overlappingCalendarEntries<T extends CalendarBusyEntry>(
  entries: readonly T[],
  draft: PersonalCalendarEvent,
) {
  const clockMinute = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  const start = draft.allDay ? 0 : clockMinute(draft.start);
  const end = draft.allDay ? 1440 : clockMinute(draft.end);
  const dates = calendarOccurrences(draft).map((occurrence) => occurrence.date);
  if (end <= start) return [];
  return entries.filter((entry) => {
    if (!dates.includes(entry.date)) return false;
    const interval = calendarBusyInterval(entry, entry.date, draft.id);
    return interval !== undefined && start < interval.end && end > interval.start;
  });
}
