# Reference foundations slice 18: organization correction and archive, site rename — 2026-12-14

## Baseline

Continued from `5bbe5b01` on `main` (level with `origin/main`). After slice 17, organizations and sites could be created, and sites archived and reopened, but:

- An organization's name and type could not be corrected, and an organization could not be archived.
- A site could not be renamed or retyped.
- The organization directory showed every organization as **Active**.

## Implemented

- **Commands** (`institution-state.ts`):
  - `updateOrganization` corrects an active created organization's name and type. Name validation is the creation rule, except that a record may keep its own name (`organizationErrors(..., editingId)`).
  - `setOrganizationStatus` archives or reopens a created organization. An organization with an active site cannot be archived. Sites keep their own status, so reopening an organization does not reopen its sites. An archived organization cannot add sites, reopen sites or be corrected (existing `createSite` and `setSiteStatus` rules).
  - `updateSite` renames or retypes an active site. Duplicate names are refused within the organization (`siteErrors(..., editingId)`). The time zone stays fixed because published Class schedules are pinned to it.
  - Seeded network organizations keep their fixture names, because seeded offerings and reporting match on them; the Community Learning Network and Community Learning Center are named through Launch Studio and Settings. `organizationEditable` and `siteEditable` state this.
  - Restore applies seeded site corrections before created records (which were validated against the corrected names), restores created organizations and sites from their saved values, and archives organizations last so their sites restore first.
- **UI** (`admin.tsx`), canonical `ActionDialog`, `Field`, `Input` and `Select` with `description="Required."` and `useFormValidation`:
  - Created organization record: **Edit organization**, **Archive organization** (disabled while a site is active, with an **Archive** fact giving the prerequisite) and **Reopen organization**. An archived record shows **Archived** and its archive fact.
  - Site record (any site except the Community Learning Center): **Edit site** while active.
  - The organization directory reads each organization's status.
- Names are read live from the registry everywhere (`siteLocator`, staff choices, Class setup, breadcrumbs), so a rename reaches every consumer without migration.

## Walked and verified

`blank-slate-institution`, after the existing Harbor site archive and reopen:

1. On **Harbor Annex**, **Edit site** refuses `harbor main campus` (duplicate within the organization), then saves **Harbor Waterfront Annex** as a community venue. After reload the record heading and type are updated, and **Invite staff** offers **Harbor Waterfront Annex · Harbor Learning Collective**.
2. A second organization, **Tidewater Learning Studio** (`org-2`), is created from the directory. **Edit organization** refuses `harbor learning collective`, then saves **Tidewater Learning Cooperative** as a school.
3. With its site **Tidewater Studio** active, **Archive organization** is disabled and the record explains why. After the site is archived, the organization archives with confirmation.
4. After reload: **Reopen organization** shows, **Edit organization** is gone, the site's **Reopen site** is disabled, **Add site** is absent, and the directory lists Tidewater as **Archived** while Harbor stays **Active**.
5. Reopening the organization survives reload and re-enables the site's **Reopen site**.

Unit coverage (`institution-state.test.ts`, 2 new tests): correction validation and own-name exception, seeded records refused, other records unchanged, archive blocked by active sites, archived organization closes site creation, reopening and correction, restore round trips, and a seeded site renamed and archived whose former name a created site then took.

## Verification

- `reference:test` passed 211/211. Reference typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`), including `learner-dashboard-and-workspace-primitives`.
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- Seeded network organizations (National Denomination and the others) are not editable; their names are fixture identities matched by seeded offerings and reporting.
- Site time zone changes are not offered.
- Still open from the assignment: permissions derived from role grants, curriculum and Program ownership by organization, completion revocation history, acting-instructor portrait and messaging, opening authorization for created sites, learner record merge, self-registration into the distributed Class, and the intermittent mini-player browser timeout.
