# Calendar maturity

## Meaningful changes

Extended the canonical calendar page and calendar views to support an hourly time grid, overlap lanes, visible source controls, weekly agenda and day-slot creation. Reference event state supports all-day spans, bounded daily and weekly recurrence, series cancellation and occurrence exceptions, invitee responses, and ICS export of the selected range. The calendar is available across reference personas. Professional service appointments project from the existing booking state; preferences persist locally by persona. Source colors use Brentwood semantic tokens and no consumer styling is introduced.

## Verification

The preceding time-grid commit passed reference design compliance, state tests, build and browser regression. The subsequent recurrence commit passed reference design compliance, state tests and build; browser and visual review are outstanding for the final revision. Repository-wide formatting and the 150 KB whole-library budget were already failing. No gates or budgets were weakened.

## Remaining work

The reference clock and Pacific time are fictional and fixed. Production access controls, true time-zone conversion and DST edge cases, remote invitations and notifications, external synchronization, resource booking, drag-and-drop, recurring occurrence rescheduling, full guardian child scope, and broader source projections remain open. Recurrence uses daily or weekly frequency with a bounded count; multi-day support covers all-day events. Export materializes occurrences rather than exporting a live subscription.
