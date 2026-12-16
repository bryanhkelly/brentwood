# Reference foundations slice 12: the distributed Class records evidence for every registered learner — 2026-12-14

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `46da0ea6` on `main`.
- The distributed, facilitator-led Class (`network-local`) stored one attendance value and one assessment score for a single "represented learner" (Alex Morgan) in a top-level `networkClassEvidence` record.
- Only Alex could register.
- The deployment page had a single set of controls.
- National, regional and local reporting derived registrations and attendance from those single values.

## Implemented

- **Per-learner records:**
  - Session attendance and the 0–5 local assessment live in the Class's own per-Class records (`classInstruction["network-local"]`), keyed by learner.
  - The roster is the generic Class roster: Alex through `ecosystem`, and any learner record or personal learner through their own placements.
  - Restore keeps evidence only once the Class is delivery-ready. A score requires recorded attendance and every pinned activity completed by that learner.
- **Commands:**
  - `distributed-class.record-attendance` and `distributed-class.record-assessment` take a learner and validate against the roster in their context.
  - They keep their rules per learner: attendance before assessment, every pinned activity complete, whole points 0–5, and clearing attendance clears that learner's score.
  - They report "already recorded" instead of re-applying.
- **Migration:** a pre-migration save's single-learner evidence moves into Alex's entry through the existing restore rules. `networkClassEvidence` is removed from `PilotState`.
- **Deployment page:** it shows attendance and assessment controls for each registered learner. **Register a learner** (the shared assisted-registration dialog, now one piece used by Program Classes and this Class) enrolls a learner record while registration is open, through the shared direct-registration command.
- **Reporting:**
  - The national, regional and local **Distributed Class evidence** and organization measures derive from the roster records.
  - The single-learner row **Assessment points (0–5)** is replaced by **Assessed learners** and **Assessment points (total)**.
  - Unrecorded values stay unavailable, not zero.

## Walked and verified

`cross-workspace-learner-journey`:

1. With local registration open, the site leader registers a new learner, **Sam Okoye**, from the deployment page. Alex Morgan registers himself.
2. Alex is recorded present and Sam absent, and both survive a reload. Alex's assessment stays held until his pinned activities are complete.
3. National, regional and local reporting show 2 registrations, 1 attended session record, 1 assessed learner, 4 assessment points and 1 reviewed completion.

Unit tests:

- `distributed-class-operations.test.ts`, rewritten for per-learner evidence:
  - roster guard;
  - invalid code;
  - independent attendance for two learners;
  - assessment held until activities are complete, per learner;
  - out-of-range score;
  - clearing one learner's attendance leaves the other's;
  - the legacy restore kept for migration.
- `state.test.ts`: migration of an older save into the per-learner records, the reporting rows, malformed and empty states.

## Verification

- `reference:test` passed 205/205. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all twelve journeys in one run (`BRENTWOOD_REFERENCE_PORT=4194`).
- GitHub CI was not observed.

## Not covered (still open)

- **Self-registration:** only Alex Morgan and assisted registration enroll in the distributed Class. Personal learners cannot self-register through the public Class page.
- **Facilitator:** still the fixed seeded instructor ("Assign Jordan Williams").
- **Completion review:** the distributed Class's completion review remains Alex-only.
