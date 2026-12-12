/** Retired calendar APIs and duplicate agenda architecture must not return to production source. */
export const RETIRED_CALENDAR_PRACTICES = Object.freeze([
  "CalendarMonthGrid",
  "CalendarWeekGrid",
  "DashboardTimeline",
  "ScheduleWeek",
  "TimelineEntry",
  "TimezoneField",
  "TimezoneOption",
]);

export function calendarPracticeViolations(source) {
  return RETIRED_CALENDAR_PRACTICES.filter((name) => new RegExp(`\\b${name}\\b`).test(source));
}
