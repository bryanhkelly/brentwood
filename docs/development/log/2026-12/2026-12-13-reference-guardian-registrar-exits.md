# Reference journey 5: guardian-requested and registrar enrollment exits — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `814c5e4a` on `main`, which added learner withdrawal and transfer for personal workspaces.
- Compared pinned CAN OS `guardian.enrollment-changes.tsx`: a guardian requests withdrawal or transfer for a minor, with a reason, an intended last day and, for transfers, a receiving school and records-release authorization. The registrar completes the official exit (`OperationsActionCard`: "Complete official withdrawal / transfer & end school enrollment").
- In the reference app, a minor's guardian-managed After-School placement and a registrar's institutional placements could not be ended at all.

## Implemented

- `guardian-change-state.ts`: the guardian's request validates reason, a real calendar date, and for transfers the receiving school and records release. At most one request is open, and a guardian can cancel it with confirmation. Registrar completion ends the After-School placement, keeps completed activities in history, returns the admission to "not started" so a new guardian consent can re-enroll, and preserves every earlier exit. Restoration is defensive; an open request survives only while the placement is current.
- Family registration page: **Request enrollment change** is a canonical `ActionDialog` with `useFormValidation` and `CheckboxField` for the records release. While a request is pending the page shows its status and facts and a confirmed **Cancel request**. After completion, a notice explains the exit and that re-enrollment needs a new consent.
- Registrar Placements: the After-School row reads "Transfer requested" or "Withdrawal requested" and opens a review with the request facts and **Complete official transfer** or **Complete official withdrawal**. History lists completed exits.
- Registrar placement withdrawal: Alex's direct Center placements open a review with **Withdraw placement** behind a destructive confirmation. The seat is released and the withdrawal appears in History. Guardian-managed placements can only change through a guardian request.
- Patched a dead control found in the audit: Curriculum purchase **Refresh payment status** now reports the current payment state instead of doing nothing. Its browser coverage will come with the marketplace journey. The other audited no-ops were confirmed inert by design: a single response to score, a single tab, a restricted page, single-option selects, and a survey toggle that is never rendered.
- Catalog: `guardian.enrollment-changes.tsx` is `reference-journey-implemented`.

## Verification

- `reference:test`: 181/181, including validation, single open request, cancellation, completion with retained history and re-enrollment, multiple exits preserved, and defensive restoration.
- Reference typecheck and focused ESLint passed. The `cross-workspace-learner-journey` now adds:
  - a guardian transfer with every validation message, a submit, a confirmed cancel, a resubmit and a reload;
  - registrar review of the request facts (`guardian-transfer-review.png` reviewed) and completion;
  - the History row, and the guardian's completion notice with consent available again;
  - registrar withdrawal of Financial Wellness with a reload, absence from Placements and a Withdrawn History row.
- Full `reference:browser` passed all 11 journeys. A follow-up patch replaced the workshop Materials text "Workshop materials will appear here when the instructor shares them", which no workflow could ever satisfy, with an honest `EmptyState`; `adult-home-and-credentials` asserts it and passed on a rebuild.

## Remaining

- Transfer destinations outside the platform are recorded only; nothing is sent and no records are released.
- Becomuna findings: `withdrawClassEnrollment` and `transferClassEnrollment` exist, but no operation models a guardian enrollment-change request or its records-release authorization.
