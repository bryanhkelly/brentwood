# Reference journey 10: guardian field trip permission — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `2232867b` on `main`.
- Staff could approve the proposed field trip on **Field trips**, but guardian consent was a fixed "Not collected" and guardians had no field trip page. Neither the staff Field trips page nor guardian field trips had browser coverage.
- Pinned CAN OS `guardian.field-trips` lets a guardian sign permission, decline participation, or withdraw permission before boarding. It shows "No field trip invitations" when nothing applies to the family.

## Implemented

- `field-trip-state.ts`: one guardian decision (`signed`, `declined` or none) for the approved trip. Decisions on an unapproved trip are ignored, and restore drops a decision when the trip is not approved. The staff label reads Not requested, Awaiting guardian, Signed or Declined.
- `GuardianFieldTrips` at `/family/field-trips` uses canonical `PageFrame`, `PageHeader`, `EmptyState`, `RecordFacts`, `Notice`, `Button` and a destructive `ActionDialog`. It shows the empty state until approval, then **Sign permission** and **Decline participation**. After signing, it offers **Withdraw permission before boarding**, which asks for confirmation.
- Guardian navigation, the command categories, persona resolution and the family dashboard **Supporting your learner** list include Field trips.
- Staff **Field trips** shows the guardian decision in place of the fixed text.

## Verification

- `reference:test`: 186/186, including approval gating, decision changes and restore. Reference typecheck, focused ESLint, Prettier and `reference:design` (0 violations) passed.
- `staff-dashboards-and-records` checks the guardian empty state, staff approval and **Awaiting guardian**, and the guardian opening Field trips from the family dashboard and signing. It then reloads, checks the decision persisted, withdraws with confirmation, and checks the staff record shows **Declined**.
- Full `reference:browser` passed all 11 journeys.

## Not covered

- There is one fixed trip; trip creation (`operations.field-trips_.new`), trip detail and the student view are not modeled.
- No notification is sent to staff; the decision appears on the staff trip record.
