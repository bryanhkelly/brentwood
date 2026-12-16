# Reference foundations slice 8: the Community Learning Center reports every Class from shared evidence — 2026-12-13

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `38f02594` on `main`.
- The site leader dashboard computed learners, Classes and attendance coverage from the pilot Class alone:
  - **Learners** was the pilot roster.
  - **Programs** was 1 plus the seeded center offerings.
  - Attendance coverage was pilot meeting `m3` ("Pilot session").
- Program Classes run at the center were ignored, and the center site record reported no Class evidence.
- This is the first step of moving the pilot Class onto the shared per-Class records. The pilot already keeps session attendance per learner and meeting (`person:meeting`) for its roster. What makes it a singleton is that it is the one Class stored at the top level and read directly by dashboards.

## Implemented

- **Shared projection:** `classEvidence` now includes the pilot Class as one Class at the Community Learning Center, through an adapter over its existing records. The roster is the enrolled people, the sessions are its three meetings, attendance is session attendance, and a completion is the confirmed pilot completion credential.
- **Expected records:** the projection also reports expected attendance records (roster × scheduled sessions) for every Class.
- **Site leader dashboard:**
  - **Learners** is the enrollments across every Class at the site.
  - **Programs** counts those Classes plus the seeded center offerings.
  - **Attendance records submitted** is recorded out of expected across every Class, described as "Across N Classes at this site".
- **Center site record:** it shows the same Class evidence facts as every other registry site.

## Walked and verified

- `cross-workspace-learner-journey`: after **Community digital confidence** is published at the center and a learner registers, the site leader dashboard reads **Across 2 Classes at this site**. The center site record shows **Published Classes** with the pilot and the Program Class counted together.
- Unit test (in `class-instruction-state.test.ts`): site evidence counts the pilot Class and Program Classes at the same site together. It checks the pilot alone, explicit pilot attendance (one present, one absent) together with a Program Class at the center, expected records, and that Harbor counts only its own Classes. The existing site-isolation assertion now compares the center before and after Harbor activity, rather than assuming zero.

## Verification

- `reference:test` passed 201/201. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all twelve journeys in one run (`BRENTWOOD_REFERENCE_PORT=4194`).
- GitHub CI was not observed.

## Not covered (still open)

- **Storage:** the pilot's storage is unchanged. Moving its attendance, assessment and completion into per-Class records, and its pages onto the shared commands, is the next step.
- **Dashboard scope:** the site leader dashboard still belongs to the Community Learning Center persona. A created organization's site leader has no dashboard of their own.
