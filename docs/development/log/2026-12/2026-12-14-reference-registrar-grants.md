# Reference foundations slice 27: registrar and instructor authority from grants — 2026-12-14

## Baseline

Continued from `bb544bb9` on `main`. Slice 19 derived organization administration from records, but:

- Only Site leader grants conferred anything. A Registrar grant did nothing, and a created Registrar could not act.
- **Defect from slice 19:** the acting staff member was recognized only when the route's own persona matched their role. An acting Instructor who opened an administration route (for example `/organizations/org-1/people`) became the seeded site leader, with that persona's authority, including inviting staff.
- Learner record access was persona-driven: any site leader or registrar persona could correct any created learner, and any instructor persona could view any.
- On the Programs page, everyone who could see a Program could publish, set up, substitute and register for it.

## Implemented

- **Site capabilities** (`institution-state.ts`): `institutionAuthority(...).can(siteId, capability)`, with capabilities `administer`, `register` and `instruct`.
  - Organization administrators (establishing actor, active Site leader, platform) administer and register at every site of the organization.
  - Otherwise each active grant at the site confers its role's capabilities: Site leader administers and registers, Registrar registers, Instructor and Room facilitator instruct.
  - The seeded registrar persona registers at community sites and the seeded instructor instructs at the Community Learning Center: the community's seeded grants. Inactive access holds nothing.
- **Acting staff** (`persona.ts`, `main.tsx`):
  - `staffRoleWorkspaces` maps Instructor → teaching, Site leader → site administration and Registrar → registrar.
  - An acting staff member's role now defines their workspace on every route, and their authority always comes from their own grants. This fixes the slice 19 defect.
  - Active created Registrars appear in **Switch workspace**; acting as one opens the Programs page, under their own `registrar:staff-N` data key, with their own identity.
- **Route guard:** one guard per acting role. Shared communications, calendar, account settings and learner records (which check their own permission) are always reachable.
  - Site leader: organization administration within their grants (as before).
  - Registrar: the Programs page.
  - Instructor: their teaching home and the Program Classes they lead.
  - Anything else shows **Not available** with a link to the staff member's own workspace.
- **Learner records:** `learnerRecordSites` gives the sites of the learner's Program Classes. A learner placed only in the distributed Class, or with no Class (a community sign-up), belongs to the Community Learning Center, which operates both in this scenario. Viewing needs `register` or `instruct` at one of those sites; correcting and merging need `register`.
- **Programs page:**
  - A Program is listed for administrators of its organization and for registrars at its Class's site.
  - **Open/Close registration** and **Register a learner** need `register` at the Class's site.
  - **Publish class**, **Edit class setup**, **Substitute instructor**, **Open curriculum** and **Create program** need administration of the organization.

## Walked and verified

`blank-slate-institution`, at the end of the journey:

1. The seeded site leader invites **Noor Rahman** as Registrar at Harbor Main Campus; she is accepted and activated.
2. Acting as Noor, she lands on Programs with her own account menu. She sees only the Harbor Programs, with **Close registration** and **Register a learner** but none of **Publish class**, **Edit class setup**, **Substitute instructor**, **Open curriculum** or **Create program**.
3. She can correct Rosa Alvarez-Reyes's record. After reload she is still acting as herself.
4. `/organizations/org-1`, its People directory and the seeded `/registrar` queue are outside her grants.
5. Acting as Priya Natarajan (Instructor), the Harbor People directory is now outside her grants, and **Invite staff** is not offered.

The earlier Site leader, Instructor and learner record steps pass unchanged. For example, Priya can still view but not correct Rosa's record, now through her `instruct` capability at the Class's site.

Unit coverage:

- Capabilities per grant role and site; a Site leader across the organization's sites; inactive access; the seeded registrar, instructor and site leader; the platform administrator; unknown sites.
- Staff workspace keys for registrars.
- A learner record's sites before and after registration.

## Verification

- `reference:test` passed 220/220. Reference typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`).
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- Specialist, Counselor, Site staff, Paraeducator, safeguarding and website-editor grants confer no capabilities yet, and those roles cannot be acted as.
- The seeded community workspaces (registrar application queue, site overview, campaigns, settings) remain driven by the seeded test personas; their records are the community pilot's.
- Commands do not take an actor; authorization is enforced at the reference UI boundary, consistent with earlier slices. Production authorization belongs to Becomuna.
