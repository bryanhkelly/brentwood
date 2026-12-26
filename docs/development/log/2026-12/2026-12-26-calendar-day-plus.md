# December 26 — month day plus

Revision `634ac8fa0ca1e267d97388ec5e97137ce18fcbb9`. Hovering a month day shows a blue plus that starts an event on that day. Days before today do not offer the control. The selected day keeps the plus visible for keyboard and touch. Choosing it still starts the appointment at 9:00.

## Changes

- The month grid replaces the hidden "+ Create event" row with a plus in the day header. The plus uses the primary color and appears when the day is hovered or focused.
- `CalendarPage` accepts `today`. Days before that date omit the plus. When `today` is omitted, the page uses the cell marked today.
- The calendar story opens the new appointment for the chosen day. The reference calendar passes its demo today.

## Verification

- Typecheck, lint and Prettier on the changed files passed.
- Calendar page stories passed, including Create from day: a past day has no plus, and the plus on December 15 starts an event at 9:00.
- In Storybook, hovering December 15 showed the blue plus, and choosing it opened New appointment with start 12/15/2026 09:00 AM and end 10:00 AM.

## Remaining work

- Becomuna adopts this revision by pinning the packed archive. That pin is a coordinator change.
- Independent review of the exact revision.

## References

- `src/components/workspace/calendar-views.tsx`
- `src/reference/calendar-page.stories.tsx`
