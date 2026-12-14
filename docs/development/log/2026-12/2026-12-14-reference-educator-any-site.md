# Reference foundations slice 15: independent educators at any registry site — 2026-12-14

## Baseline

- Continued from `d73985b3` on `main`.
- The independent educator's practice was limited to the two seeded sites (`PracticeSite = "center" | "east-bay"`). This covered:
  - faculty relationships and agreements;
  - class proposals and offerings;
  - curriculum licensing orders and licenses;
  - opportunity distribution and candidates;
  - the faculty invitation and onboarding intake records and their work drafts;
  - every site picker. Pickers coerced any other value to `center`.
- A site created through the institution registry could not host independent faculty.

## Implemented

**Practice sites** (`educator-state.ts`):

- `PracticeSite` is any registry site id, checked by `isPracticeSite`.
- `practiceSitesIn(registry)` lists active registry sites for pickers.
- `affiliationAt` reads a relationship, with `none` for sites never invited. Only invited or active relationships are stored; older saves with explicit `none` entries restore unchanged in effect.
- Restore keeps relationships only for sites that exist, so offerings and agreements at a missing site drop with them.
- `practiceSiteName` is removed. Pages name sites with the shared `siteLabel`.

**Faculty intake** (`intake-records.ts`, `work-drafts.ts`):

- Faculty invitation and onboarding specifications are keyed by pattern (`siteHome:faculty-invite:<site>`, `practice:faculty-onboarding:<site>`) instead of per seeded site.
- `facultyIntakeSite` names the site. Restore keeps a faculty record only while its site exists and the relationship is in the right state.
- Work draft keys accept any registry site.

**Licensing and opportunities** (`licensing-state.ts`, `opportunity-state.ts`, `routes.ts`): site validation uses `isPracticeSite`, and the procurement and opportunity routes accept created sites. Pinning licensed curriculum to a Class remains at the community learning center (its pilot Class). The notice for other sites says so.

**Pages:**

- The host site pickers on the faculty, offerings, licensing, opportunities and commerce pages list registry sites and keep the chosen site.
- The affiliations page shows a panel per registry site.
- The educator's public profile lists active affiliations by site name.

## Walked and verified

`blank-slate-institution`, after the owner creates **Harbor Main Campus**:

1. The site faculty page's Host site picker offers it, and the site leader sends **Invite independent faculty** with the interview intake.
2. In the educator view, **Review faculty invitation** completes onboarding and **Accept faculty invitation**.
3. After reload, exactly one relationship is active, with **Manage offerings**.
4. The proposal setup's Host site list includes Harbor Main Campus.

Unit coverage (`state.test.ts`):

- At a created site: invitation, acceptance and refusal of non-registry ids.
- The faculty intake record restores, and a class proposal is approved and published at the created site and restores.
- A proposal at a site without a relationship is refused.
- Without the site, its relationship and faculty evidence are dropped.

## Verification

- `reference:test` passed 208/208. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12.
- GitHub CI was not observed.

## Not covered (still open)

- **Site leader scoping:** the community site leader's faculty page lists every registry site, including other organizations' sites. Persona scoping by organization remains open, together with grant-derived permissions.
- **Analytics site filters:** the intelligence pages' site filters (`reporting-state.ts`, `current-intelligence.tsx`) remain the two seeded sites. Changing them is analytics-adjacent and was left for coordination.
- **Licensing to created-site Classes:** licensed curriculum can be acquired at a created site, but Class pinning remains with the pilot Class.
