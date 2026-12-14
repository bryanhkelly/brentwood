# Reference foundations slice 6: capacity, waitlists and instructor substitution — 2026-12-13

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `af03ee43` on `main`.
- Open defects:
  - Direct registration never checked capacity, so a Class could be overfilled.
  - Program Classes had no waitlist.
  - A published Class's lead instructor could not change. Class setup locks the instructor after publication, and nothing recorded a substitution.

## Implemented

- **Capacity:** the shared `class-enrollment.register-direct` command accepts a registration count across all learner workspaces. It rejects registration at capacity with "This Class is full. Join the waitlist to be offered a seat." Both the learner and adult registration paths pass the count.
- **Waitlist** (per-Class records in `class-instruction-state.ts`):
  - A learner may join only while the open, published Class is full and they are neither registered nor already waiting. Leaving is allowed at any time.
  - `promoteFromWaitlist` fills freed seats in order and registers each promoted learner. A personal withdrawal calls it, so the freed seat goes to the first learner in line.
  - The public Class page shows **This Class is full.** with **Join waitlist**, then the learner's position with **Leave waitlist**. The instructor Class summary shows the waitlist count.
- **Substitution:**
  - `substituteInstructor` lets a site administrator hand a published Class to another active Instructor at its site. Ineligible people are rejected.
  - It records the change history and keeps attendance and completions.
  - The Program record offers **Substitute instructor** (disabled when no one else is eligible) and shows **Instructor changes**, for example "Priya Natarajan → Marco Diaz".
  - The previous instructor loses access, and the new one sees the Class with its records.
- Restore validates waitlist learners (known, unregistered, unique) and the instructor change history.

## Walked and verified

`blank-slate-institution` continues after the second cohort:

1. A one-seat **Summer** cohort is created through the UI, and Danielle Mitchell takes the seat.
2. For Evelyn Brooks, the Class shows **This Class is full.** with no registration command. She joins the waitlist, and her position survives a reload.
3. Danielle withdraws. Evelyn is registered automatically and opens the Class.
4. Marco Diaz is invited at Harbor Main Campus, then accepted and activated. On the Fall cohort, **Substitute instructor** offers exactly Marco.
5. After substitution, the Program shows **Priya Natarajan → Marco Diaz**, also after a reload.
6. Priya's teaching home keeps Spring and Summer but no longer lists Fall, and she is refused access to the Fall Class. The negative check uses a pattern that is proven to match the Fall link on Marco's home.
7. Marco opens the Fall roster, which still shows Danielle as **Completed**.

Unit tests (in `class-instruction-state.test.ts`), 2 new:

- **Full Classes and waitlists:** rejected registration at capacity, waitlist eligibility, order, persistence, no promotion without a seat, in-order promotion after withdrawal, and leaving.
- **Substitution:** an invited (not active) instructor is rejected. The handover and access switch work, while history, attendance and the other cohort are untouched. The community instructor is ineligible, and the change persists.

## Verification

- `reference:test` passed 199/199. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all twelve journeys in one run (`BRENTWOOD_REFERENCE_PORT=4194`).
- GitHub CI was not observed.

## Not covered (still open)

- Promotion registers the learner immediately. There is no seat offer to accept or decline, and no notification.
- Waitlists apply to Program Classes. The pilot Class keeps its existing registrar seat flow.
- Reducing capacity below current registrations is not blocked once published, because Class setup locks capacity changes only through its own minimum.
- Other open items from the slice 1 audit remain.
