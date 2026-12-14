# Reference foundations slice 14: distributed Class facilitator choice and per-learner completion review — 2026-12-14

## Baseline

- Continued from `7c1ac1d0` on `main`.
- The distributed Class (`network-local`) could be facilitated only by the fixed seeded instructor:
  - the "Assign Jordan Williams" command;
  - `facilitatorId: "jordan" | null`;
  - readiness required `"jordan"`.
- Its reviewed completion existed for one learner only: a single `offeringCompletions["network-local"]` snapshot for Alex Morgan, while the roster already held every registered learner.
- Reporting counted that one snapshot.

## Implemented

**Facilitator assignment** (`distributed-class-operations.ts`, `ecosystem-state.ts`, `admin.tsx`):

- `assignFacilitator` takes a `facilitatorId` and validates it against the eligible facilitators in the command context. Eligible means the seeded instructor, or any active Instructor or Room facilitator in the institution registry.
- Reassigning replaces the facilitator; delivery readiness and Class evidence stay in place.
- Restore keeps `jordan` or `staff-N`.
- The deployment page has a **Facilitator** picker and **Assign facilitator**.
- The deployment and Class record facts name the facilitator from their record, so the instructor's edited profile name shows.

**Per-learner completion review** (`state.ts`, `routes.ts`, `learning-operations.tsx`, `admin.tsx`, `record-access.ts`):

- Snapshots are keyed by `offeringCompletionKey(offering, learner)`. Alex Morgan keeps the existing key, so older saves are unchanged.
- Restore keeps only snapshots for learners registered for the offering.
- `offeringCompletion(state, id, learnerId)` reads the learner's own placements and activity evidence.
- `/completion/network-local?learner=…` reviews that learner, and unknown learner ids are missing.
- The Class record's roster lists every registered learner with completion status and a **Review completion for …** row action. The summary adds **Completions confirmed**.

**Shared credential projection:**

- The award projection is lifted out of `credentialProjection` into `projectCompletionAwards`, used for every learner.
- `reviewedCompletionCredentials(state, learner)` gives learners other than Alex their issued reviewed-offering credentials in their credential records.

**Reporting:** distributed Class completions are counted from every registered learner's confirmed review (`distributedEvidence(state).completions`). This is used by operational reporting, scoped analytics, current intelligence and home intelligence.

## Walked and verified

`cross-workspace-learner-journey`:

1. The deployment's Facilitator picker initially offers only the seeded instructor.
2. **Assign facilitator** assigns them and holds after reload.
3. A site leader invites, accepts and activates **Kai Fernandez** as a Room facilitator, then reassigns the Class to Kai. The choice, and Alex Morgan's recorded assessment, persist after reload. The Class record shows Kai.
4. On the Class record's Roster tab, **Review completion for Sam Okoye** (the learner created through assisted registration) opens Sam's own review. Confirmation is held because Sam has no completed activities.
5. After Alex's completion is confirmed and issued, the roster shows **Alex Morgan … Completion confirmed** and does not show Sam as confirmed.

Unit coverage:

- Facilitator validation: an ineligible id is refused, reassignment works, and restore keeps the assignment.
- Per-learner snapshot keys and restore drop unregistered learners.

## Verification

- `reference:test` passed 207/207. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12.
- After that run I reverted an untested change: opening `network-local` to self-registration routes. Afterwards `cross-workspace-learner-journey` and `public-community-and-sign-in` passed again, and unit tests passed 207/207.
- GitHub CI was not observed.

## Not covered (still open)

- **The Local Congregation is a demonstration organization outside the institution registry.** It has no sites or staff of its own, so facilitators come from active registry staff in any organization.
- **Self-registration for the distributed Class by personal learners:** registration remains assisted, or Alex's confirmed registration.
- **Assessment as a completion requirement:** a created learner's completion still depends on their learning activity evidence, as for Alex. Local assessment points do not gate confirmation.
