# Appointments belong to the person

Date: 2026-12-20. Product owner directed: an appointment belongs to a person and can be related to a program, class or organization, as in other calendars.

## Page contracts

- **`CalendarCreateForm` (`appointment`):** the `placement` slot, which made the person choose an organization first, is replaced by an optional `related` slot. Invitees and the relation now follow the appointment's own fields, inside the form.
- **`PersonalAppointment`:** `organizationName` and `organizationHref` are optional, and `related` names the program or class. The Organization row appears only when there is an organization.
- **`PersonalPeriodEntry`:** `organization` and `organizationHref` are optional. The table shows "None" without one.
- **Freeze list:** unchanged. No new exported names.

## Stories and reference

- **Appointment:** new `RelatedToProgram` story.
- **Calendar and event detail:** `NewAppointmentDrawer` shows the optional relation.

## Remaining work

- None for this change.
