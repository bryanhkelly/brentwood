import type { ScheduleEntry } from "./schedule-week";

/** Whether an entry falls on a day: its first day, or any day after it through `endDate`. */
export function onDay(entry: Pick<ScheduleEntry, "date" | "endDate">, date: string): boolean {
  return entry.date === date || (entry.endDate !== undefined && entry.date < date && date <= entry.endDate);
}

/** Whether an entry covers more than one day. */
export function spansDays(entry: Pick<ScheduleEntry, "date" | "endDate">): boolean {
  return entry.endDate !== undefined && entry.endDate > entry.date;
}

/** Whether a slot starts before now. Without `nowMinute`, all of today stays open. */
export function slotIsPast(date: string, startMinute: number, today?: string, nowMinute?: number): boolean {
  if (!today) return false;
  if (date < today) return true;
  return date === today && nowMinute !== undefined && startMinute < nowMinute;
}

/** Where a new event starts on a day: 9:00, or today's next whole hour once 9:00 has passed.
 * Null when the day has no hour left to start in. */
export function dayStartMinute(date: string, today?: string, nowMinute?: number): number | null {
  const start = 9 * 60;
  if (!slotIsPast(date, start, today, nowMinute)) return start;
  if (date !== today || nowMinute === undefined) return null;
  const next = Math.ceil(nowMinute / 60) * 60;
  return next < 24 * 60 ? next : null;
}

export type WeekSegment<T> = { entry: T; start: number; span: number; lane: number };

/**
 * Places entries on one row of days as bars: each covers the consecutive days it
 * falls on, in the first lane free across all of them. Longer bars take the top
 * lanes, as in common calendars. `dates` holds the row's days in order; an
 * absent day (outside the month) ends a bar.
 */
export function weekSegments<T extends Pick<ScheduleEntry, "date" | "endDate">>(
  entries: readonly T[],
  dates: readonly (string | undefined)[],
): { segments: WeekSegment<T>[]; lanes: number } {
  const placed: Omit<WeekSegment<T>, "lane">[] = [];
  for (const entry of entries) {
    let start = -1;
    dates.forEach((date, index) => {
      const covered = date !== undefined && onDay(entry, date);
      if (covered && start < 0) start = index;
      if ((!covered || index === dates.length - 1) && start >= 0) {
        const end = covered ? index : index - 1;
        placed.push({ entry, start, span: end - start + 1 });
        start = -1;
      }
    });
  }
  placed.sort((a, b) => a.start - b.start || b.span - a.span);
  const taken: boolean[][] = [];
  const segments = placed.map((segment) => {
    let lane = 0;
    while (taken[lane]?.slice(segment.start, segment.start + segment.span).some(Boolean)) lane++;
    const row = (taken[lane] ??= []);
    for (let day = segment.start; day < segment.start + segment.span; day++) row[day] = true;
    return { ...segment, lane };
  });
  return { segments, lanes: taken.length };
}
