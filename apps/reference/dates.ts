import { formatDate, type DateStyle } from "../../src/components/ui/format-date.ts";

/** Reference schedules and records are shown in Pacific time. Text that is not a date is returned unchanged. */
export function displayDate(value: string, style: DateStyle = "date") {
  return formatDate(value, { style, timeZone: "America/Los_Angeles" }) ?? value;
}

/** A start and end time such as "3:00 PM–3:30 PM", from 24-hour values. */
export function displayTimes(start: string, end: string) {
  return displayDate(start, "time") + "–" + displayDate(end, "time");
}

/** A session's day and times, such as "Dec 7, 2026 · 3:00 PM–3:30 PM". */
export const displaySession = (row: { date: string; start: string; end: string }) =>
  displayDate(row.date) + " · " + displayTimes(row.start, row.end);

/** A run of months such as "Sep 2026 to Nov 2026". */
export const displayMonths = (months: readonly string[]) =>
  displayDate(months[0]!, "shortMonth") + " to " + displayDate(months.at(-1)!, "shortMonth");
