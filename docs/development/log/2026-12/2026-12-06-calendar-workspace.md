# Shared calendar workspace

## Meaningful changes

Restored the reference calendar from the CAN OS baseline using the existing CalendarPage, MonthCalendar, WeekCalendar and WeeklyAgenda. The canonical page supports the sidebar, day selection and overflow navigation. Reference callers provide date arithmetic, source filters, event details and personal event editing. Launch Studio sessions project from the shared pilot state. Personal events persist with owner and invited fictional persona visibility. All rendering uses Brentwood components; no consumer style overrides.

## Verification

The first implementation passed the reference design audit, reference state tests, reference build, library build and lint. CI reported both new and inherited formatting issues; applied its exact formatting diff to calendar-related files. Added tests for calendar persistence, invalid dates and invitee isolation. Full browser and visual acceptance remains open. Whole-library bundle size was 156 kB against the approved 150 kB limit; no budget increase made.

## Remaining work

Hourly overlap layout, recurring and multi-day events, RSVP, external calendar subscriptions and export, real notification and booking integration, richer shared event projections, child filters and production access enforcement are not yet complete. Reference calendar dates use the fictional pilot clock and Pacific time.
