---
"@becomuna/brentwood": minor
---

Consolidate calendar and dashboard agendas on `AgendaList` and the shared `ScheduleEntry` contract.

- `AgendaList` now owns chronological activity rows for full agendas and compact dashboard previews. `WeeklyAgenda` adds date selection and grouped ranges; `UpcomingEvents` adds the canonical panel and calendar link.
- Learner, guardian, teaching, facilitator, site-leader and independent-educator schedules use `ScheduleEntry` directly. Dates remain explicit, localized `timeLabel` values stay caller-owned, and deadlines do not acquire fabricated start times.
- Range agendas group entries under localized date headings. Activity identity, record destinations, status and detail actions share one accessible row implementation.
- Removed `DashboardTimeline` and `TimelineEntry`. Replace them with `AgendaList` and `ScheduleEntry`; migrate `time` to `timeLabel`, `href` to `recordHref`, and supply each entry's `date`.
- Removed the deprecated `CalendarMonthGrid`, `CalendarWeekGrid`, `ScheduleWeek`, `TimezoneField` and `TimezoneOption` aliases. Use `MonthCalendar`, `WeekCalendar`, `WeeklyAgenda`, `TimeZoneField` and `TimeZoneOption` respectively.
- Added an architecture regression check that rejects the retired aliases and duplicate agenda renderer.
