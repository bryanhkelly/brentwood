# Reference foundations slice 20: curriculum and Programs owned by organizations — 2026-12-14

## Baseline

Continued from `d25b2659` on `main`. Before this slice, institutional curriculum and Programs were one shared pool:

- Every institutional course appeared in one curriculum library, and a created organization had no library of its own.
- Programs had no owning organization. Any Program's Class could use any course, including the community's national digital-skills course, at any organization's site.
- A created Site leader could not reach curriculum or Programs at all.

## Implemented

- **Records:**
  - `AuthoredCourse` (owning fixture `src/reference/fixtures/curriculum-state.ts`) carries an optional `organizationId`; an independent educator's courses have none. `createAuthoredCourse` validates and keeps it, and restore preserves it.
  - `ProgramPlan.organizationId` is required (`community` or a created `org-N`).
  - State restore drops institutional courses whose organization is not in the registry, and Programs whose organization, Class curriculum owner or Class site organization does not match (`programOwnershipValid`).
- **Commands and selectors** (`state.ts`): `courseOrganization`, `organizationCourses` (the community's library includes the national digital-skills course), and `programOwnershipValid`. `configureProgramClass` refuses another organization's course or site.
- **Curriculum library per organization** (`routes.ts`, `curriculum.tsx`): created organizations use `/organizations/:org/curriculum`; the community keeps `/curriculum`. The canonical `CurriculumLibraryPage` lists only that organization's courses and creates courses owned by it; course codes stay unique across institutional courses. A course record resolves its own organization. Libraries and courses of organizations the actor does not administer show **Curriculum unavailable**. Ask-created curriculum is owned by the acting organization.
- **Programs** (`program-create-setup.tsx`, `admin.tsx`): creation asks for the **Organization** among active organizations the actor administers, and the review lists it. The Programs page lists only Programs of administered organizations (the community pilot Program only for the community's administrators) and shows each Program's organization. **Open curriculum** without a Class opens the owning organization's library.
- **Class setup** (`program-class-setup.tsx`): offers only the Program organization's curriculum and active sites. A Program of an organization the actor does not administer shows **Program unavailable**.
- **Catalog**: the community catalog lists the community's own curriculum.
- **Created Site leaders** can open their organization's curriculum library, course records, Programs and Class setup; their navigation adds **Curriculum** and **Programs**. The community library stays outside their grants.
- Created organization records link to their **Curriculum library** and **Programs** for administrators.

## Walked and verified

`blank-slate-institution`:

1. Harbor's library, opened from the Harbor record, starts empty and does not list the community's **AI & Digital Skills**. **Harbor Financial Basics** is authored and published there; the community library does not list it.
2. **Harbor money matters**, **Spring** and **Summer** are created for **Harbor Learning Collective**; the Program shows its organization. Class setup offers exactly **Harbor Financial Basics** and exactly the two Harbor sites. The rest of the existing Harbor lifecycle (instructors, registration, attendance, assessment, completion, waitlist, credentials) passes unchanged.
3. Acting as Lena Ortiz (Harbor Site leader), Harbor's library lists Harbor Financial Basics. The community library is outside her grants, and the community course record shows **Curriculum unavailable**. Her Programs list holds only the Harbor Programs.

Unit coverage: course ownership kept and orphans dropped on restore; a Harbor Program refuses the community course and the community center; `organizationCourses` per organization; restore drops a Program whose organization does not own its Class curriculum. Program Class tests now use a Harbor-owned course.

## Verification

- `reference:test` passed 212/212. Reference and library typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`), including `learner-dashboard-and-workspace-primitives`.
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- Licensed marketplace curriculum is not yet usable by created organizations' Programs; licenses remain pinned to the center's pilot Class.
- Seeded network organizations (national, regional and the others) keep their fixture curriculum and offerings.
- Pilot Class setup (`/catalog/setup` without a Program) remains the community's.
