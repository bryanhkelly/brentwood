import { personas, type Persona } from "./persona.ts";

export type PersonalCalendarEvent = {
  id: string;
  owner: Persona;
  title: string;
  description: string;
  date: string;
  start: string;
  end: string;
  invitees: Persona[];
  cancelled: boolean;
};

export function validCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function restoreCalendarEvents(raw: unknown): PersonalCalendarEvent[] {
  if (!Array.isArray(raw)) return [];
  const result: PersonalCalendarEvent[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    if (
      typeof item.id !== "string" ||
      result.some((event) => event.id === item.id) ||
      !personas.includes(item.owner) ||
      typeof item.title !== "string" ||
      !item.title.trim() ||
      typeof item.date !== "string" ||
      !validCalendarDate(item.date) ||
      typeof item.start !== "string" ||
      typeof item.end !== "string" ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.start) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.end) ||
      item.end <= item.start
    )
      continue;
    result.push({
      id: item.id,
      owner: item.owner,
      title: item.title.trim().slice(0, 120),
      description: typeof item.description === "string" ? item.description.slice(0, 1000) : "",
      date: item.date,
      start: item.start,
      end: item.end,
      invitees: personas.filter(
        (persona) => Array.isArray(item.invitees) && item.invitees.includes(persona) && persona !== item.owner,
      ),
      cancelled: item.cancelled === true,
    });
  }
  return result;
}

export function visiblePersonalEvents(events: readonly PersonalCalendarEvent[], persona: Persona) {
  return events.filter((event) => event.owner === persona || event.invitees.includes(persona));
}
