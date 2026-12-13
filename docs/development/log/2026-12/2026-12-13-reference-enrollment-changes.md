# Reference journey 5: learner withdrawal and transfer — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `6a83df43` on `main`.
- The existing suite covers direct registration, registration closure, seat holds, waitlist and promotion, institutional admission application and approval, guardian-consented after-school placement, and personal registration from public discovery. Searched the reference app for Class enrollment changes: only event and calendar registrations could be withdrawn. A learner had no way to leave or move between Classes.
- Compared pinned CAN OS `class.tsx` (`EnrolledClassCard`) and `learn.my-courses.tsx` (`NoncreditEnrollmentManagement`). An active enrollment can be withdrawn ("Your learning history is preserved") or transferred to an eligible open Class ("Old Class history was preserved"), and learners manage existing noncredit registrations from My Activity.

## Implemented

- `enrollment-change-state.ts`: personal withdrawal and transfer end the active placement and append a history record that keeps the activities completed before the change. Transfers go only to an open direct-registration Class the learner is not already in, and progress is not copied. History restores defensively per learner workspace.
- Personal Class pages offer **Change enrollment**, a canonical `ActionDialog` with `useFormValidation`: withdraw (destructive) or transfer to a listed destination, naming how many completed activities stay in the history. Completed Classes offer no change.
- Downstream, through the shared placement records: the old Class closes to the learner ("No personal enrollment in this class."), the destination opens directly, home, My Learning, discovery, calendar and registration counts are recomputed, and My Learning › History lists each change with its retained progress.
- Catalog: `learn.my-courses.tsx` is `reference-journey-implemented`. The same capability from CAN OS `class.tsx` is recorded here and was already resolved under journey 4.

## Verification

- `reference:test`: 178/178, including withdrawal with retained history, no duplicate withdrawal, transfer eligibility (not same, not already placed, not admission-managed, not closed), no progress copied, and defensive restoration and persistence.
- Reference typecheck and focused ESLint passed. `adult-home-and-credentials` now transfers Community Health Education to Understanding IRA Rollovers (with destination validation), reloads, confirms the old Class is closed, withdraws from the new Class, verifies both history entries and confirms a completed Class offers no change. Reviewed `enrollment-history.png`.
- Full `reference:browser` passed all 11 journeys.

## Remaining in journey 5

- Guardian-requested withdrawal and transfer for a minor (`guardian.enrollment-changes.tsx`), with records-release authorization and registrar completion of the official exit, are not yet implemented.
- Institutional (registrar-managed) placements are not yet withdrawable from the registrar workspace.
- Becomuna findings: `withdrawClassEnrollment` and `transferClassEnrollment` exist. Whether transfer re-checks destination capacity and terms server-side is for the Becomuna workstream.
