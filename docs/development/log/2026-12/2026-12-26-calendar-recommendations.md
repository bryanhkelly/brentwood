# December 26 — calendar create, chips and replies

Revision `93d5d9f537472fa111b24512d1ea674d22215b0b`. Calendar create and edit use a date, a start and a duration. Month chips show the start time and the calendar name. A past week or day slot selects the day and does not create. Reply choices are Accept, Maybe and Decline. The appointment page opens with the time and who is coming. The panel and the page keep their separate reading and editing layouts.

## Changes

- Appointment and organization-event forms ask for Date, Start and Duration. Changing the start keeps the length. The time zone is named once under the times. Repeat interval and count appear only after a repeat is chosen. The create footer stays reachable and can say the draft is unsaved. Closing a dirty create or edit asks before discarding.
- The selected date lists each entry's time and offers Add appointment when that day is still open. Search is a field on a wide calendar and stays behind the search button on a narrow one.
- Month chips, including a multi-day bar, show the start time. Each chip names its calendar. Days before today are quieter. Today stays marked.
- The appointment page subtitle is the time and the participants. Going? is replaced by Your reply, with Accept, Maybe and Decline.

## Verification

- Typecheck, Prettier and ESLint on the changed files passed.
- Calendar, new-appointment and appointment-page stories passed, 27 of 27, including Create from day, the new appointment drawer and editing in the panel.
- Foundation tests passed, 246 of 246.

## Remaining work

- Becomuna adopts this revision by pinning the packed archive. That pin is a coordinator change.
- Independent review of the exact revision is still required. Brentwood size budgets remain open on main.
