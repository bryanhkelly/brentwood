---
"@becomuna/brentwood": minor
---

Canonical activity types.

- `ActivityIcon` and `ActivityLabel` show one icon and one localized name for each `ActivityType`.
- `ScheduleEntry`, `CalendarSourceFilter` sources and `CalendarEventDetails` accept an optional `activity`. Calendar views then show its icon, and use its color when the entry supplies none. Entries without `activity` are unchanged.
- `ProductIcon` gains video, assignment, quiz, milestone, officeHours, workshop, studyGroup, conference and observance.
- Month entries that show a start time now include it in their accessible name ("9:00 AM Introduction to AI"), matching their visible text. Tests that select them by exact title need updating.
- Translate names with `strings={{ activity: { workshop: "…" } }}`.
