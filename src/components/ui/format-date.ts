/**
 * The one date style. Each name is a purpose, not a pattern, so the locale decides order and separators:
 * - `date`: Dec 7, 2026. The default for records.
 * - `day`: Dec 7. Only where the year is already clear, such as this week's schedule.
 * - `weekday`: Mon, Dec 7. Agendas.
 * - `full`: Monday, December 7, 2026. A page or calendar heading for one day.
 * - `month`: December 2026.
 * - `shortMonth`: Dec 2026. Chart and table labels.
 * - `time`: 9:00 AM.
 * - `dateTime`: Dec 7, 2026 · 9:00 AM.
 */
export type DateStyle = "date" | "day" | "weekday" | "full" | "month" | "shortMonth" | "time" | "dateTime";

const dateParts: Record<Exclude<DateStyle, "time" | "dateTime">, Intl.DateTimeFormatOptions> = {
  date: { year: "numeric", month: "short", day: "numeric" },
  day: { month: "short", day: "numeric" },
  weekday: { weekday: "short", month: "short", day: "numeric" },
  full: { weekday: "long", year: "numeric", month: "long", day: "numeric" },
  month: { year: "numeric", month: "long" },
  shortMonth: { year: "numeric", month: "short" },
};
const timeParts: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };

/** Reads a source value. Values without an offset are wall-clock values and are never moved between zones. */
function readDate(value: string): { date: Date; wallClock: boolean } | null {
  const clock = /^(\d{2}):(\d{2})$/.exec(value);
  const local = /^(\d{4})-(\d{2})(?:-(\d{2})(?:T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?)?)?$/.exec(value);
  if (clock || local) {
    const [year, month, day, hour, minute] = clock
      ? [2000, 1, 1, Number(clock[1]), Number(clock[2])]
      : [Number(local![1]), Number(local![2]), Number(local![3] ?? 1), Number(local![4] ?? 0), Number(local![5] ?? 0)];
    const date = new Date(Date.UTC(year!, month! - 1, day, hour, minute));
    // Reject values Date would roll over, such as February 30 or 25:00.
    const exact =
      date.getUTCMonth() === month! - 1 &&
      date.getUTCDate() === day &&
      date.getUTCHours() === hour &&
      date.getUTCMinutes() === minute;
    return exact ? { date, wallClock: true } : null;
  }
  if (!/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? { date, wallClock: false } : null;
}

/**
 * Formats an ISO date (`2026-12-07`), month (`2026-12`), local date and time (`2026-12-07T09:00`), clock time
 * (`09:00`) or instant with an offset. `timeZone` applies only to instants. Returns null when the value is not
 * one of these, or the locale or zone is not supported.
 */
export function formatDate(
  value: string,
  {
    style = "date",
    locale = "en-US",
    timeZone = "UTC",
    timeZoneName = false,
  }: { style?: DateStyle; locale?: string; timeZone?: string; timeZoneName?: boolean } = {},
): string | null {
  const source = readDate(value);
  if (!source) return null;
  const zone = source.wallClock ? "UTC" : timeZone;
  try {
    const format = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale, { ...options, timeZone: zone }).format(source.date);
    const time = () => format(timeZoneName ? { ...timeParts, timeZoneName: "short" } : timeParts);
    if (style === "time") return time();
    if (style === "dateTime") return format(dateParts.date) + " · " + time();
    return format(dateParts[style]);
  } catch {
    return null;
  }
}
