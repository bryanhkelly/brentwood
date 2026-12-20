# New appointment in the calendar's create drawer

Date: 2026-12-20. Product owner directed: "Create event" should open the new appointment beside the calendar, not on a separate page.

## Page contracts

- **`CalendarCreateForm`:** new `kind: "appointment"`. It takes the viewer's time zone, the existing `NewPersonalAppointmentDraft` form state, and two optional slots: `placement` (choosing the organization the appointment belongs to) and `invitees`. `CalendarPage` shows it in the same drawer as the organization's create forms. "Every" and "Number of appointments" appear only when the appointment repeats.
- **Freeze list:** unchanged. No new exported names.
- **`PersonalCalendarNewPage`:** unchanged. Becomuna stops using it with this change.

## Stories and reference

- **Calendar and event detail:** new `NewAppointmentDrawer` story. The example calendar's Appointment option opens the drawer.
- **Reference app:** unchanged; it keeps the separate page.

## Verification

- **Pass:** `docs:check`, `docs:test`, lint, format, naming, foundations, unit, typecheck, build and `test:publish`; the calendar page and new appointment page stories (17 tests).
- **`test:size`:** fails on the whole library, patterns, domain and analytics budgets, which `main` already exceeded (recorded 2026-12-19). Budgets are not changed.

## Remaining work

- Decide whether to retire `PersonalCalendarNewPage` and move the reference app to the drawer.
