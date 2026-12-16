# Reference foundations slice 30: licensed curriculum pinned to any site's Classes — 2026-12-14

## Baseline

Continued from `b31681e6` on `main`. Licenses were already per site (a license grants one registry site one curriculum version), and any site could acquire one. Adoption was pilot-bound:

- `classPins` was a list of license ids, accepted only for Community Learning Center licenses, and implicitly meant the pilot Class.
- The licensing page offered **Pin to institutional class** only at the center. Elsewhere it said pinning was available at the center only.
- Program Classes showed no curriculum or supplements to their instructor or learners.

## Implemented

- **Pins per Class** (`licensing-state.ts`):
  - A pin is a `{ licenseId, classId }` pair.
  - `pinLicensedCurriculum(state, licenseId, classId, classSite)` pins only when the Class is held at the license's own site. A license may supplement several Classes at its site, each once.
  - `licensePins` lists a license's Classes. `licensedMaterials(state, courses, classId)` gives one Class's supplements.
- **Restore** (`state.ts`, `restoreLicensing(raw, courses, classSites)`): pins are kept only for existing Classes whose site matches the license. The site map comes from the pilot (center) and each Program Class's deployment site.
- **Licensing page** (`licensing.tsx`):
  - **Pin to a Class** chooses among the Classes at the licensed site (the pilot at the center, and Program Classes there).
  - The adoption column lists the adopted Classes.
  - A per-site **Class adoption** panel links each adopted Class.
  - The center-only notice is removed.
- **Class curriculum** (`class-materials.tsx`): `ProgramClassCurriculum` shows a Program Class's pinned version of its organization's course and its licensed supplements. It appears in the instructor's Program Class **Resources**, and in the learner's Class **Materials**, built from the full state (as for discussions). The pilot views pass the pilot Class.

## Walked and verified

`blank-slate-institution`, at the end of the journey:

1. Marcus Johnson publishes his course and lists it at $90.
2. The site leader opens the listing, chooses **Harbor Main Campus**, and completes the simulated purchase: payment, seller allocation and fulfillment (**License active**).
3. On Licensed curriculum for Harbor Main Campus, **Pin to a Class** pins the license to **Harbor money matters · Spring**; after reload the adoption lists that Class.
4. Priya Natarajan's Spring Class **Resources** shows **Harbor Financial Basics curriculum** and **AI for Small Business · Licensed supplement**.
5. Danielle Mitchell's Spring Class **Materials** shows the supplement.

The existing marketplace journey (center license, settlement) passes unchanged.

Unit coverage:

- A license pins only to Classes at its site: an East Bay Class and an unknown Class are refused.
- The pilot and a center Program Class can both be pinned, each once.
- Restore keeps valid pins and drops a pin whose Class moved site or no longer exists.
- `licensePins`, and per-Class `licensedMaterials`.

## Verification

- `reference:test` passed 221/221. Reference typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`).
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- A licensed version is a supplement only; it cannot replace a Program Class's own curriculum source.
- Unpinning is not offered; pins persist with the license.
- The licensing pages' site choices are not yet scoped by the actor's grants; that follows the same `authority.can` rule in a later slice.
