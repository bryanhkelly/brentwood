# Reference journey 10: guardian enrollment application readback — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `7a9d64c0` on `main`.
- The guardian registers Alex Morgan for After-School Learning, gives consent and can request a transfer or withdrawal at `/family/registration/demo-after-school`. Nothing in the guardian workspace linked there: the page was reachable only by URL or from the learner's offering page. The family dashboard never showed whether the application was awaiting review, enrolled, under a change request or exited. The page's **Return to family** link opened Attendance rather than the family home.
- Pinned CAN OS `guardian.admission-offers` shows each child's next enrollment step and offer status in the guardian workspace. The reference app has no offer acceptance step (registrar approval enrolls directly), so no catalog row is resolved by this slice.

## Implemented

- `guardianRegistrationStatus` derives the guardian-facing status from the shared placement records: Guardian consent needed, Awaiting registrar review, Enrolled, Transfer or Withdrawal requested, and Transferred or Withdrawn with a new registration required.
- The family dashboard and Alex Morgan's profile show an **Enrollment applications** panel (canonical `DashboardPanel` and `DashboardPreviewList`) that links to the registration page.
- **Return to family** now opens the family home.

## Verification

- `reference:test`: 187/187, including a status test from consent through both exits. Reference typecheck, focused ESLint, Prettier and `reference:design` (0 violations) passed.
- `cross-workspace-learner-journey` checks **Enrolled** and opens the registration from the dashboard. It checks **Transfer requested** after returning to the family home, and **Transferred · new registration required** after the registrar completes the transfer.
- Full `reference:browser` passed all 11 journeys before the helper was reduced to a label; `cross-workspace-learner-journey` passed again afterwards.

## Not covered

- There is no admission offer that the guardian accepts or declines; registrar approval enrolls directly.
- Only one guardian-managed program (After-School Learning for Alex Morgan) exists.
