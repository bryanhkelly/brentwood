# Calendar event panel and editable appointments

Date: 2026-12-20. Product owner directed: "i should be able to edit the event details. come on. this is 101" and "the right rail for events could be so much better. better ui/ux more standard."

## Page contracts

- **`CalendarEntryDetail`:** new optional `people` (guests with their reply), `repeatLabel`, `onEdit`, `remove` (a destructive toolbar command with confirmation), `reply` (the viewer's Yes / Maybe / No, pinned to the bottom of the panel) and `edit` (the appointment change form, shown in the panel in place of the details). Existing fields are unchanged.
- **Event panel (`CalendarPage` drawer):** reads like other calendars. The first row names the kind of event with Edit, Delete and Open as icon buttons at its end; then the date, time, time zone and repeat pattern; then guests with initials and a reply mark; then commands such as joining a meeting. The label/value table and the boxed "Open record" link are gone. The calendar name is shown only for an entry with no activity, which already names it.
- **`CalendarEventDetails`:** takes `when`, `people` and `toolbar`. `primaryLink` moved to the calendar's toolbar.
- **`PersonalCalendarEventPage`:** Edit, Cancel appointment and Cancel this and following are header actions. The change form opens on Edit and closes when the change is accepted. Replies use the same Yes / Maybe / No control as the panel, and participants use the panel's guest list. `canManage` now means the viewer organizes a scheduled appointment, including one that has ended; `open` still governs replies and "Add to calendar". `PersonalAppointmentParticipant` gains an optional `response`.
- **`Avatar`:** new `compact` size for lists of people.
- **Internal:** `AppointmentChangeForm` (shared by the page and the panel) and `EventPeopleList` are not exported.
- **Freeze list:** unchanged. No new exported names.

## Stories and reference

- **Calendar and event detail:** `Interactive` replies from the pinned control; new `EditAppointmentInPanel` edits and cancels an appointment without leaving the calendar.
- **Appointment:** `Organizer` opens the form with Edit; new `EndedAppointment` edits an appointment after it ended.

## Verification

- `typecheck`, `lint` on the changed files, `format:check`, `test:foundations`, `test:unit`, `docs:check`, `pages:contracts`, `naming:check`, `build`, `test:publish` and `test:package` pass.
- Storybook interaction tests for both story files pass (21 tests).
- `test:size` fails, as recorded for main in OPEN-GAPS 5: the whole library is 301.6 kB gzip with this change, against a 150 kB budget. The size before this change was not measured.

## Remaining work

- None for this change. Becomuna adopts it with the matching application change.
