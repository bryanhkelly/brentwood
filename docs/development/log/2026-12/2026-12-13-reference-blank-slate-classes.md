# Reference foundations slice 2: Program Classes at any site with the organization's instructors — 2026-12-13

## Baseline

- Continued the generalized operational foundations (execution brief section 8) from `842bff8d` on `main`.
- From the audit in `2026-12-13-reference-blank-slate-organizations.md`, the open defects taken here are:
  - A Program Class deployment could only run at the Community Learning Center or `east-bay`.
  - Every Class was led by the seeded instructor (`facultyId: "teacher"`).
  - The offering projection named every Program Class's organization **Community Learning Network**.

## Implemented

- `LocalDeploymentPlan` holds any registry site id and any lead instructor. The instructor is `teacher` (the seeded community instructor) or an Instructor staff record. Restore validates both formats.
- `eligibleFaculty(state, site)` lists the active Instructors at a site. It also includes the seeded instructor at community sites, so another organization's site cannot borrow the community instructor. `facultyName` resolves a lead instructor's name.
- `configureProgramClass` rejects inactive or unknown sites and ineligible instructors. It cannot move a published Class to another site.
- Program Class publication and registration commands reject a Class whose site is archived or whose lead instructor has lost active access, with explicit messages.
- **Program and class setup** offers every active registry site and a **Lead instructor** choice limited to eligible instructors at that site. With none available, it shows **No active Instructor at this site**, and the step is held with the reason.
- `programOfferings` resolves organization and site names through the registry (`siteLocator`). Discovery and public Class pages therefore show the owning organization and site.
- The Program record shows **Class site** and **Lead instructor**, and its Classes list the Class's own site. Each site's Programs tab lists only its own Classes.

## Walked and verified

`blank-slate-institution` continues after staffing:

1. Author **Harbor Financial Basics**, then add content, approve it and publish version 1.
2. Create the **Harbor money matters** Program.
3. Set up its Class at Harbor Main Campus. While the instructor's access is inactive, the instructor list offers no one and setup is held with the reason. After the instructor is reactivated in the Harbor People directory, the draft has kept the chosen site and offers exactly **Priya Natarajan**.
4. Create the Class, then publish it and open registration. The Program shows the Harbor curriculum version, site and instructor, and survives a reload.
5. Harbor Main Campus lists the Class (0 / 12, registration open), and **Archive site** is disabled. The Community Learning Center does not list it.
6. An independent adult learner opens the public Class page, which shows Harbor Learning Collective and Harbor Main Campus. The learner registers, and the registered Class survives a reload.

Unit test: Program Classes run at any active registry site with an active Instructor there. It covers eligibility before and after activation, community-instructor isolation, invalid site and instructor values, rejected moves, the registry names in the projection, persistence, and rejection after lost access or an archived site.

## Verification

- `reference:test` passed 192/192. Reference typecheck, focused ESLint and Prettier passed.
- Full `reference:browser` passed all twelve journeys (`BRENTWOOD_REFERENCE_PORT=4194`).
- GitHub CI was not observed.

## Not covered (still open)

- The instructor's own teaching workspace: the classroom instructor persona is the seeded instructor. Priya has no workspace to teach, take attendance or assess the Harbor Class. This is the next slice, an acting staff identity distinct from simulated authorization.
- Curriculum and Programs are not owned by an organization: the curriculum library and Programs directory are shared across organizations.
- The pilot Class singleton state, fixed learner and guardian identities, educator site types, the site leader dashboard metrics and Launch Studio for created sites remain open, as listed in the slice 1 audit.
