import type { ScheduleEntry } from "./schedule-week";

/** Whether an entry falls on a day: its first day, or any day after it through `endDate`. */
export function onDay(entry: Pick<ScheduleEntry, "date" | "endDate">, date: string): boolean {
  return entry.date === date || (entry.endDate !== undefined && entry.date < date && date <= entry.endDate);
}
