---
"@becomuna/brentwood": minor
---

`ProgramProfilePage` and `CourseProfilePage` gain optional regions for operating a program or curriculum:

- `attention`: conditions that need action, shown first on the overview, each with an optional command.
- `readiness`: publication requirements of a draft, shown on the overview with `ReadinessRequirements`.
- `intelligence`: caller-composed analysis (for example `MetricCard` and `ReportChart`) in its own Intelligence tab, last among the record's tabs.
- `ProgramProfilePage` `classes` (schedule, location, enrollment) and `learners` (people, Class, enrollment) collections in their own tabs.
- `CourseProfilePage` `versionNotice`: shown above every tab while the viewer reads a version other than the current one, with an optional command back to it.
