# Reference foundations slice 9: pilot Class attendance moves into per-Class records — 2026-12-13

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `e8497649` on `main`.
- The pilot Class (`digital`) kept session attendance in a top-level `attendance` map (`learnerId:meetingId` → code), separate from the per-Class records every Program Class uses. The staff page saved the whole map without a shared command.

## Implemented

- **Class source:** the shared Class source now includes the pilot Class.
  - Its roster is the enrolled people, and its sessions are its three meetings.
  - Its lead is the seeded community instructor, who must be active at the Community Learning Center.
  - `classRoster`, `classSessions`, `canInstruct` and `recordClassAttendance` therefore apply to it.
- **Storage:**
  - Pilot session attendance is stored in `classInstruction.digital`, including the seeded first two meetings. The top-level `attendance` field is removed from `PilotState`.
  - Restore migrates an older save that has top-level attendance and no Class records. Saved cells are carried over on top of the seed, and only known learners, meetings and the four attendance codes are kept. The unreachable legacy `partial` code is dropped.
- **Consumers:**
  - The staff attendance save applies each changed cell through `recordClassAttendance` as the lead instructor.
  - Readers use `attendanceCells`, a flat projection of the same records. These are the teaching home, live room, instructional intelligence, attendance notifications, guardian records (`attendanceFor`) and pilot session coverage.
- **Scope:** completion, assessment, sessions and waitlists remain Program-Class-only. `setClassCompletion` rejects the pilot, which keeps its existing completion review and credential issuance. `classEvidence` reads pilot attendance from the same records.

## Walked and verified

- `staff-dashboards-and-records`: the instructor records Alex Morgan present for Dec 7 and saves. After a reload, the attendance matrix still shows Present (new assertion).
- All existing journeys that read pilot attendance pass unchanged: guardian records, live room, notifications and intelligence.
- Unit tests:
  - New: the pilot Class keeps session attendance in its Class records and migrates older saves. It covers seeded records, lead-instructor, meeting and roster guards, persistence, the separate pilot completion, and migration with seed cells kept and unknown learners dropped.
  - Updated: existing pilot attendance tests now record through `recordClassAttendance`. One restore test now explicitly exercises migration of an older save.

## Verification

- `reference:test` passed 202/202. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all twelve journeys (`BRENTWOOD_REFERENCE_PORT=4194`). After the reload assertion was added, the three affected journeys were rerun and passed.
- GitHub CI was not observed.

## Not covered (still open)

- The pilot's scores (`scores`), assessment (`assessment`), completion snapshot and enrollment flag (`applicantEnrolled`) are still top-level pilot records.
- The staff page edits only the Dec 7 meeting, as before.
- The distributed Class's single represented learner, fixed learner identities, educator site types and Launch Studio for created sites remain open.
