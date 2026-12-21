# Calendar panel: open details, create from a day, one Create event, multi-day events

Product owner, 2026-12-20, after the event panel shipped, with "i thought this was removed (to select different event types)" about the Create event menu, and: "the right panel should have the ability to go to the detail page", and "why doent thet site offer the event rail to create".

## Page contracts

- **Event panel (`CalendarPage` drawer):** the way to the event's own page is a labelled, full-width "Open details" button pinned to the bottom of the panel, under the viewer's reply when there is one. It appears for every entry with a `primaryLink` or a `recordHref`. The unlabelled expand icon is gone from the toolbar, which now holds only Edit and Delete. The supplied link label is kept as the button's title.
- **Month view:** with `onSlotSelect`, the empty part of each day offers "+ Create event" (shown on hover and focus, named "Create event on {day}"), which calls `onSlotSelect(date, 540)`: 9:00 that day. The week and day views already created from an empty hour; the month view, the default, did not, so creating there needed the "Create event" menu.
- **Create event:** always one button. It calls `onCreate` with the first option, normally the appointment, instead of opening a menu of kinds. When the person may create more than one kind in the panel, the create panel starts with a Type field listing them; choosing one calls `onCreate` with its id, so the consumer swaps the form. An option with `href` still opens its own page.
- **Multi-day events:** `ScheduleEntry` gains optional `endDate`, the last day (inclusive) of an entry that spans several days. The month grid, the compact month, the week and day all-day rows, the agenda and the selected-day list show it on each day it covers; before, a ten-day appointment showed only on its first day. One internal check, `onDay` (`calendar-span.ts`, not exported), decides which day an entry falls on.
- **Freeze list:** unchanged. No new exported names; `CalendarPage` gains no props.

## Stories and reference

- **Calendar and event detail:** new `MultiDayEvent` shows a three-day retreat on each day of the month and the week; `ManagerCreatesAndWithdraws` switches the new appointment to an organization event with Type; `Interactive` finds the panel's "Open details" link; new `CreateFromDay` creates from an empty part of a month day.

## Verification

- `tsc`, eslint and prettier on the changed files; `test:foundations`, `test:unit`, `docs:check`, `pages:contracts` and `naming:check` pass.
- Storybook interaction tests for the calendar and appointment stories: 22 pass.
- The panel was checked in Storybook: Going? Yes / Maybe / No, then Open details, pinned below the guests.

## Remaining work

- The size budgets fail on main, as recorded in OPEN-GAPS 5.

## References

- [Calendar event panel](2026-12-20-calendar-event-panel.md)
