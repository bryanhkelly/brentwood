# Reference foundations slice 3: acting instructors teach their own Classes — 2026-12-13

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `c3affaf2` on `main`.
- Open defects taken from the slice 1 audit:
  - The classroom instructor persona was always the seeded instructor, so a created organization's instructor had no workspace.
  - Class attendance and completion existed only as pilot singletons (`attendance["alex:<meeting>"]`, `completionAwarded`) or as single represented-learner records on the distributed Class (`networkClassEvidence`).

## Implemented

- **Per-Class instruction records** (`class-instruction-state.ts`):
  - Session attendance (present, late, absent, excused) and completion for every Program Class, keyed by Class and learner.
  - The roster derives from the registrations that discovery already writes (`ecosystem` and each learner workspace's `personalLearning`).
  - Only the Class's lead instructor, with active Instructor access at its site, can record evidence, and only for rostered learners and real sessions.
  - Completion is attendance-based (every session present or late). Completion can be reopened, and attendance for a completed learner cannot be cleared.
  - Restore keeps only records for existing Classes, rostered learners, real sessions and valid codes. A completion without supporting attendance is dropped.
- **Acting instructor identity:**
  - The workspace switcher lists every active Instructor staff record (for example, **Priya Natarajan · Instructor · Harbor Main Campus**). Choosing one acts as that person in the instructor workspace, kept in session storage.
  - This is a test-persona selector, separate from simulated authorization. Commands still check the staff record's status, role, site and the Class assignment.
  - Primary navigation is limited to that person's teaching home.
- **Pages, on canonical components:**
  - `/teaching/staff/:staffId` (dashboard pattern) lists the Classes the person leads, with site and learner count.
  - `/teaching/program-classes/:programId` uses `StaffClassWorkspacePage` with roster, schedule and the attendance matrix. Roster rows offer **Confirm completion** only when attendance supports it, and **Reopen completion** after.
  - Anyone else sees a restricted state with the reason.

## Walked and verified

`blank-slate-institution` continues after the first registration:

1. A second learner (Evelyn Brooks) registers for **Harbor money matters**.
2. Switching to Priya Natarajan opens her teaching home, which lists the Class with 2 learners. The page width matches the dashboard pattern. This check caught the page using standard width, and it was fixed.
3. In the Class workspace (instructional pattern), the instructor records Danielle Mitchell present and Evelyn Brooks absent, and the attendance survives a reload.
4. The roster offers no completion action for Evelyn. The instructor confirms Danielle's completion. Danielle shows **Completed** and Evelyn **Enrolled**, after a reload too.
5. The seeded classroom instructor is refused access to the Harbor Class.

`page-patterns` lists both new routes among those that depend on setup from another journey. Their patterns are asserted in `blank-slate-institution`.

Unit tests: `class-instruction-state.test.ts` (3). They cover rosters derived from registrations, independent records for two cohorts of the same curriculum, instructor, roster and session isolation, lost access, attendance-based completion, reopening, persistence and restore rejection.

## Verification

- `reference:test` passed 195/195. Reference typecheck, focused ESLint, Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all twelve journeys (`BRENTWOOD_REFERENCE_PORT=4194`).
- GitHub CI was not observed.

## Not covered (still open)

- **Recognition and learner readback:** a confirmed completion is not yet shown to the learner and does not issue a credential. Site and organization reporting do not yet count these records.
- **Sessions:** a Program Class has one scheduled session (its first), and there are no recurring sessions or schedule changes.
- **Assessment:** there is no per-Class assessment beyond attendance-based completion.
- **Instructor workspace:** the acting instructor's account menu still shows the seeded instructor's portrait. Messaging, calendar and resources are not in the acting instructor's workspace.
- The pilot Class and distributed Class still use their singleton evidence. Migrating them onto per-Class records is open, along with the other open items in the slice 1 audit.
