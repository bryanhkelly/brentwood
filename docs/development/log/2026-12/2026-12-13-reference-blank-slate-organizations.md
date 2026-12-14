# Reference foundations slice 1: blank-slate organizations, sites and staffing — 2026-12-13

## Direction

Owner direction of December 13 (execution brief section 8, `dc54a89f`): fixtures may seed records but must not supply functionality. The application must establish and operate an institution from a blank slate, with multiple independent records, through the UI only. This slice starts at the root of that requirement: organizations, sites and staff.

## Audit (fixture-dependent operational defects found so far)

Classified as operational defects unless noted. "Fixed" means fixed in this slice. The others are open and are taken in later foundation slices.

| Defect                                                                                                                                                                            | Where                                                                    | Status                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| **Create a site** opened the seeded `community/sites/center/launch`; no organization or site could be created                                                                     | `main.tsx` sign-in, `admin.tsx`                                          | Fixed                                                                                    |
| Organization directory rows hardcoded (community plus `demoOrganizations`)                                                                                                        | `admin.tsx`                                                              | Fixed: one registry                                                                      |
| Organization record sites hardcoded to `center` and `east-bay`                                                                                                                    | `admin.tsx`                                                              | Fixed                                                                                    |
| Site record existed only for `east-bay`; route resolved only that id                                                                                                              | `admin.tsx`, `routes.ts`                                                 | Fixed: one record and route for every registry site except the Community Learning Center |
| Staff invitation site limited to `center`/`east-bay` (`PracticeSite`)                                                                                                             | `staff-state.ts`, `admin.tsx`                                            | Fixed: any active registry site in the acting organization                               |
| People directory mixed every organization; no per-organization directory                                                                                                          | `admin.tsx`, `routes.ts`                                                 | Fixed: `/organizations/:org/people`                                                      |
| Community Learning Center keeps its established route and launch-driven name                                                                                                      | `routes.ts`, `state.ts`                                                  | Seed, retained                                                                           |
| Independent educator affiliations, agreements, offerings, licenses and opportunities typed to `center`/`east-bay`                                                                 | `educator-state.ts`, `licensing-state.ts`, `opportunity-state.ts`        | Open                                                                                     |
| Program Class deployment site limited to center or `east-bay`; instructor fixed to `facultyId: "teacher"`                                                                         | `deployment-state.ts`                                                    | Open                                                                                     |
| Pilot Class singleton state (`completed`, `attendance` keyed `alex:<meeting>`, `completionAwarded`, `applicantEnrolled`, `assessment`) rather than per-Class, per-learner records | `state.ts`                                                               | Open                                                                                     |
| Learner and guardian identities fixed (`Alex Morgan`, field trip learner, guardian-managed offering)                                                                              | `field-trip-state.ts`, `guardian-change-state.ts`                        | Open                                                                                     |
| Seeded route regexes for demo offerings and organizations                                                                                                                         | `routes.ts`                                                              | Seed routes, retained; created records use generic routes                                |
| Site leader dashboard metrics computed from the pilot only                                                                                                                        | `admin.tsx` `siteHome`                                                   | Open                                                                                     |
| Campaign audiences, professional-service clients and grant-registry people are fixed lists                                                                                        | `campaign-state.ts`, `professional-state.ts`, `operational-examples.tsx` | Open                                                                                     |
| Launch Studio operates only the seeded center                                                                                                                                     | `launch` routes                                                          | Open                                                                                     |

## Implemented

- `institution-state.ts` holds one organization and site registry. Seeds are the Community Learning Network with its two sites and the network organizations. Commands: create organization, create site, archive and reopen site. Validation covers required names, case-insensitive duplicate organization names, duplicate site names within an organization, type and time zone. A site with open staff access or a published Class cannot be archived. Restore drops malformed, orphaned and out-of-sequence records. Unit tests: `institution-state.test.ts` (3).
- **Create a site** on sign-in opens **Create organization**. Organization directory and records read the registry. Every organization record lists its sites with **Add site**. Created organizations use `/organizations/org-N`, and their sites use `/organizations/:org/sites/site-N`.
- One site record serves every registry site except the Community Learning Center. It offers **Archive site** (with confirmation, blocked while in use), **Reopen site** and **Invite staff**.
- Staff invitations accept any active site in the acting organization. Staff lifecycle row actions and dialogs are shared by the People directory and site records. Each organization has a People directory scoped to its own sites. Community seed people appear only in the community directory.

## Walked and verified

New `blank-slate-institution` browser journey, using the UI only:

1. Sign in through **Create a site**. Empty and duplicate organization names are rejected. Create **Harbor Learning Collective**.
2. Add **Harbor Main Campus** and **Harbor Annex** with different time zones. A case-insensitive duplicate site name is rejected. The sites table lists exactly the two sites after a reload.
3. Invite an instructor from the main campus record. The site choices are only Harbor sites. Accept and activate the invitation in the Harbor People directory, then reload. The Harbor directory contains no community people, and the community directory does not contain the Harbor instructor.
4. **Archive site** is disabled while the instructor is active. After deactivation the site archives, shows **Reopen site** after a reload, and drops out of invite choices. Reopening restores it.

`public-community-and-sign-in` now expects **Create a site** to open **Create organization**.

## Verification

- `reference:test` passed 191/191, including `institution-state.test.ts`. Reference typecheck, focused ESLint, Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` run of twelve journeys: eleven passed and `entity-headers` failed. Network organization records now show an Overview and Sites tab, so its expectation for `/organizations/shcu` was updated, and `entity-headers` then passed on rerun. Runs used `BRENTWOOD_REFERENCE_PORT=4194`.
- `docs:check` and `docs:test` passed. GitHub CI was not observed.

## Not covered

- Everything marked Open above. Later slices continue `blank-slate-institution` through curriculum, Programs and Classes at created sites, discovery, registration, instruction, attendance, assessment, completion, recognition and reporting, and then a second cohort.
- Organization archive, organization editing and site renaming are not implemented.
- Simulated permissions do not yet derive from grants. Any signed-in administrative persona can create organizations.
