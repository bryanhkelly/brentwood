# Reference foundations slice 5: a second cohort, scheduled sessions and site time zones — 2026-12-13

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `6807d261` on `main`.
- The section 8 gate requires creating another cohort without code edits, with independent records for two Classes of the same curriculum.
- Open defects from earlier slices:
  - A Program Class had exactly one session, so there was no way to add or cancel sessions.
  - Public Class times were always labelled **Pacific**, whatever the site's time zone.
  - The public Class page said instructor details were unpublished even when a lead instructor was assigned.

## Implemented

- **Scheduled sessions** (`class-instruction-state.ts`):
  - The lead instructor can add sessions after the first. The command rejects invalid times and duplicate slots.
  - The instructor can cancel an added session that has no recorded attendance. Cancelled sessions stay in the schedule history.
  - The first session belongs to Class setup and cannot be cancelled here.
  - Completion requires every remaining session, so the schedule cannot change while any completion is confirmed. The message explains how to proceed.
  - Restore keeps sessions in sequence, with valid times and cancellation state.
- **Schedule tab:** the instructor Class workspace lists every session with its state and recorded attendance. It offers **Add session** (dialog with validation), or a disabled button with the reason, and a **Cancel session** row action where allowed. Attendance and completion follow the remaining sessions.
- **Site time zones:**
  - `communityTimeRange` and `communityScheduleLabel` accept the site's time zone and name it (Pacific, Mountain, Central or Eastern), with Pacific still the default.
  - Program Class offerings carry their site's time zone, used by the public Class page and the adult learner's upcoming learning.
  - Program Class offerings also carry the lead instructor's name. The public page shows it, for example **Priya Natarajan · Lead instructor**.

## Walked and verified

`blank-slate-institution` continues after the first cohort's evidence:

1. The site leader creates **Harbor money matters · Spring** through the same Program and Class UI, with the same curriculum (Harbor Financial Basics), the same site and instructor, and a different date. The leader publishes it and opens registration.
2. The public Class shows **6:00 PM – 7:30 PM Central** and **Priya Natarajan · Lead instructor**. Danielle Mitchell registers again (repeat participation in a separate cohort).
3. In the completed Fall cohort, **Add session** is disabled with **Reopen confirmed completions before changing the schedule.**
4. In the Spring cohort:
   - An invalid session (end before start) is rejected with a field error, and then corrected. Another session is added and cancelled; it shows **Cancelled** after a reload.
   - Attendance covers the two remaining sessions. One session is not enough to complete. After both, the instructor confirms completion.
5. Danielle sees **2 of 2 sessions attended** for Spring and still **1 of 1** for Fall. She holds both certificates.
6. Harbor Main Campus reports 2 published Classes, 3 enrolled learners, "3 of 4 recorded attended" and 2 completions.

Unit test (in `class-instruction-state.test.ts`): instructors add and cancel sessions, and completion requires every remaining session. It covers lead-instructor scope, invalid and duplicate times, cohort isolation, completion over two sessions, the cancellation guard, the completion lock, persistence and the first-session guard.

## Verification

- `reference:test` passed 197/197. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all twelve journeys in one run (`BRENTWOOD_REFERENCE_PORT=4194`).
- GitHub CI was not observed.

## Not covered (still open)

- A cohort is a separate Program with its own Class, because the Program model holds one Class. Multiple Classes under one Program remain a model limitation.
- Other hardcoded Pacific labels remain: calendar, conferences, notifications and professional-service slots.
- There is no instructor substitution, capacity enforcement test at the limit, or waitlist for Program Classes.
- Assessment beyond attendance, the pilot and distributed Class singletons, fixed learner identities, educator site types and Launch Studio for created sites remain open.
