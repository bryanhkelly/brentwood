# Reference journey 16: dashboard announcement campaigns reach learners — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `67be9c7a` on `main`.
- Journey 14 (national → regional → local curriculum distribution) was reviewed first. It already has browser coverage from national release through regional adoption, local pinning, facilitator assignment, registration, learner progress, attendance, and national, regional and local reporting, so it needed no slice.
- Journey 15 (institutional intelligence) is owned by the intelligence workstream and was not changed.
- In journey 16, site staff could create and schedule a **Dashboard hero** campaign for **Active learners** or **All site members**, with first and last display dates. Nothing showed it to anyone. The browser journey stopped at the **Schedule campaign** button.

## Gap fixed

- A scheduled dashboard campaign now appears as an in-app site announcement in the notifications of its audience, between its first and last display dates (Pacific). **Active learners** reaches the learner persona (Alex Morgan). **All site members** also reaches the classroom instructor, registrar and site leader personas.
- The announcement is filed under **Community** and respects the existing **Announcements** in-app preference. Through the existing notification projection, it appears on the learner home **Recent announcements** panel and in the notification inbox.
- Cancelling the campaign removes the announcement. Email campaigns are unchanged.
- The home **Recent announcements** panel showed the first three notifications in insertion order. A live announcement could fall outside them. The panel now lists site and institution announcements first, then other notifications newest first.
- `browser-test.mjs` accepts `BRENTWOOD_REFERENCE_PORT` (default 4174). Another application's preview server held 4174 during this slice.

## Walked and verified

The `cross-workspace-learner-journey` now sets the dashboard campaign to display from today for two weeks, schedules it, switches to the learner, and finds **Reference dashboard announcement** on the home **Recent announcements** panel and its message in **Notifications**. It then returns to the site campaign directory.

A unit test covers the display window, audience, cancellation and the in-app preference.

## Verification

- `reference:test` passed 188/188; reference typecheck, focused ESLint, Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all 11 journeys (run with `BRENTWOOD_REFERENCE_PORT=4194`). `docs:check` and `docs:test` (6/6) passed.
- Full `npm run check` and GitHub CI were not run for this slice.

## Not covered

- The campaign detail page shows the status as lowercase `scheduled`. That comes from the library campaign page and was left unchanged.
- No persona for a second active learner (Riley Chen) exists, so the audience is checked only through Alex Morgan.
