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
| Program Class deployment site limited to center or `east-bay`; instructor fixed to `facultyId: "teacher"`                                                                         | `deployment-state.ts`                                                    | Fixed in slice 2: stable registry site/staff IDs                                         |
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

## Slice 2: independent organizations, curriculum and multi-Class Programs

### Implemented and corrected

- Programs and authored curriculum now have explicit organization ownership. Program creation, curriculum libraries, setup drafts and restoration preserve that scope. The seeded digital course is available only to its owning community organization.
- A Program owns multiple independently identified Classes. Each Class has its own title, curriculum pin, delivery record, schedule, capacity, publication and registration state. The first Class retains its Program ID for existing links; later cohorts use global `class-N` IDs.
- Class setup selects only active sites and active Instructors belonging to the Program organization. Capacity is validated against current registrations. Publication and registration commands require both Program and Class IDs; closing registration remains available when operating readiness is lost.
- Instructor revocation closes discovery registration without deleting the Class, enrollment or learning history. Restoration applies the same rule. Publication, discovery, calendars and personal/public Class routes consume every configured Class.
- Program selection is route-backed, including independent Class selection and cohort creation. Creating or editing curriculum in one organization no longer replaces or removes other organizations' courses.
- Unit coverage creates a new organization, site, Instructor and original course, configures two Classes, verifies independent discovery/registration and persistence, and rejects reopening registration after Instructor revocation.

### Actual browser proof

`blank-slate-institution` now establishes **two** independent institutions through the UI without record injection:

1. Harbor Learning Collective: two sites, two active Instructors, original approved/published curriculum, one Program and three cohorts. The first two cohorts use different sites and capacities, and registration closes/opens independently. Danielle Mitchell registers for the Annex cohort; its capacity becomes `1 / 12` while the first remains `0 / 20` after reload.
2. Cedar Community Workshop: a separate site, active Instructor, original approved/published curriculum, Program and Class. Its setup cannot select Harbor curriculum, sites or staff. Danielle registers through the same public flow; Cedar becomes `1 / 8` while both Harbor cohort counts remain unchanged.
3. Harbor's first Main Campus cohort then registers Danielle and Evelyn Brooks. Priya Natarajan records Danielle present and Evelyn absent, confirms only Danielle's completion, and cannot be replaced by the seeded community instructor. Learner outcome and credential readback, site reporting and organization reporting reconcile with those operations.
4. A third Harbor cohort at Main Campus uses the same Add cohort workflow. Danielle registers; Priya adds valid sessions, rejects an invalid time range, cancels a session, and records attendance across both remaining sessions before completion. Main Campus finishes with two published Classes, three enrollments, `3 of 4 recorded attended`, and two completions; the Annex remains without attendance evidence.
5. The journey includes validation, staff/site lifecycle exceptions, direct public routes, reload persistence and cross-organization readback. Desktop and mobile captures were inspected at `artifacts/reference-application/blank-slate-two-cohorts-desktop.png` and `blank-slate-two-cohorts-mobile.png`; no consumer styling override was introduced.

### Integrated verification for this slice

- Integrated the incoming organization Instructor, per-Class instruction, learner credential/reporting and multi-session work before verification. The instructor route now accepts both first-Class `program-N` and later-cohort `class-N` IDs, with regression coverage.
- `npm run reference:test`: 226/226 passed.
- `npm run reference:build`: passed, 2,458 modules transformed. The existing bundle-size warning remains within the authorized performance deferral.
- `npm run reference:design`: 0 direct violations; 0 inherited fixture findings.
- `BRENTWOOD_REFERENCE_JOURNEYS=blank-slate-institution,administration-routes,community-education-connected-operations,community-education-fresh-records,community-education-exceptional-states node apps/reference/browser-test.mjs`: all five passed against the integrated working revision.

### Remaining foundation work

This slice does not generalize the seeded pilot's per-person attendance, assessment, completion, recognition or reporting records. Those operations, scoped permissions and their fresh-record browser lifecycles remain mandatory later slices. Independent acceptance and production authorization are not claimed.

## Slice 3: UI-created learner lifecycles

### Implemented and corrected

- Organization People directories now create learner records through a shared **Add learner** workflow. Email is optional for assisted and non-digital participation; no account, invitation or invented contact address is created. Restoration validates identifiers and record shape. Organization ownership was not yet persisted in this slice and is corrected in Slice 7.
- Program administration registers eligible learners into a selected Class. The operation validates publication, registration readiness, admission, capacity and replay safety. Seeded ecosystem learners and UI-created learners use the same placement, roster, attendance, completion, credential and persistence operations. Cross-organization learner isolation remained open in this slice.
- Discovery derives availability from current placements and closes new confirmed registration at capacity. Program administration distinguishes **Published · Class full** from an operator-closed Class; existing placements and instruction continue. Full Classes offer assisted **Join waitlist** and public waitlist participation while operator-controlled registration remains open. Public registration for created Classes uses the same capacity-checked operation.
- SDK reconciliation records a genuine contract gap: no canonical operation creates an organization-scoped learner independently of staff invitation or enrollment, while `enrollInClass` requires an existing learner. The new contracts remain in the browser-local simulation layer and do not add an API client or service.

### Actual browser proof

The `blank-slate-institution` journey now adds Rosa Delgado without an email address and Sam Rivera with an email address through Cedar's People directory. Both persist after reload and Harbor staff remain absent. Staff register both into Cedar practical arts, whose capacity is `3 / 3` after Danielle's existing public registration. Registration then disables in administration; public discovery explains that the Class is full and offers Evelyn Brooks a waitlist instead of registration.

Amina Okafor teaches her own Cedar Class, records Rosa present and Sam absent, and can confirm only Rosa's completion. The outcome survives reload. Cedar site reporting derives one published Class, three enrolled learners, `1 of 2 recorded attended`, and one completion from those operations. Harbor's independent capacities and subsequent multi-cohort lifecycle remain unchanged. The original full-Class evidence in this slice concerned public registration; current assisted administration also offers **Join waitlist** at capacity.

Desktop and mobile evidence was inspected at `artifacts/reference-application/blank-slate-learners-desktop.png` and `blank-slate-learners-mobile.png`. Both use the canonical People composition without consumer styling overrides or horizontal overflow.

### Integrated verification for this slice

Upstream Class waitlists, instructor substitution and instructor-scored assessment were integrated before this evidence run. Full Classes offer a waitlist only while operator-controlled registration remains open; withdrawals promote the first eligible learner. Substitution addresses the selected Class across every cohort and preserves attendance, completions and visible instructor-change history. Assessment definitions and scores remain Class-scoped and contribute to completion and recognition. General Program creation now requires an explicit owning organization instead of silently assigning records to the seeded community organization.

- `npm run reference:test`: 230/230 passed.
- `npm run reference:build`: passed, 2,459 modules transformed. The existing bundle-size warning remains within the authorized performance deferral.
- `npm run reference:design`: 0 direct violations; 0 inherited fixture findings.
- `BRENTWOOD_REFERENCE_JOURNEYS=blank-slate-institution,administration-routes,community-education-connected-operations,community-education-fresh-records,community-education-exceptional-states node apps/reference/browser-test.mjs`: all five passed against the integrated production build.

The seeded pilot's remaining singleton and fixture-specific records, scoped permissions, broader regression and exact-revision documentation remain open. Independent acceptance and production authorization are not claimed.

## Slice 4: derived pilot completion evidence

### Implemented and corrected

- Removed the seeded pilot's duplicate `completionAwarded` operational flag. Reviewed completion decisions and actual lesson activity now provide the single derived confirmation used by learning, site, home, instructional and organization reporting.
- Completion corrections immediately recalculate confirmation while preserving the reviewed decision and issuance history. Credential issuance remains separate from confirmation.
- Restoration supports the legacy serialized flag only as a migration when no structured completion record exists. A flag without complete activity evidence cannot create confirmation or a credential; current snapshots no longer persist the duplicate flag.
- Regression coverage proves incomplete evidence remains unconfirmed, valid legacy completion migrates, current reviewed completion drives confirmation, and approved correction supersedes the credential without deleting history.

### Verification for this slice

- `npm run reference:test`: 230/230 passed.
- `npm run reference:build`: passed, 2,459 modules transformed. The existing bundle-size warning remains within the authorized performance deferral.
- `npm run reference:design`: 0 direct violations; 0 inherited fixture findings.
- `BRENTWOOD_REFERENCE_JOURNEYS=blank-slate-institution,administration-routes,community-education-connected-operations,community-education-fresh-records,community-education-exceptional-states node apps/reference/browser-test.mjs`: all five passed against the production build.

The remaining seeded pilot singleton enrollment, distributed-Class evidence, offering-completion and scoped-permission defects remain open. Independent acceptance and production authorization are not claimed.

## Slice 5: multi-learner pilot placements

### Implemented and corrected

- Removed the operational `applicantEnrolled` Boolean and singleton `applicantSeat`. Confirmed pilot placements now use the existing owner-scoped `personalLearning` ledger, while independent held, waitlisted and released requests are recorded by learner.
- The pilot roster, capacity, public registration, enrollment notifications and operational priorities derive from those records. Restoration validates organization-owned people and per-person requests, preserves their attendance and assessment cells, and migrates legacy flags without retaining singleton state.
- The original pilot Class now has a working staff **Register learner** workflow using the same canonical registration dialog as configured Program Classes. The dialog is mounted at the Class destination; registrar-created community learners can be registered independently without accounts or injected placements.
- Regression coverage creates Rosa Delgado through the shared command, registers her without changing Morgan Chen's placement, holds a separate seat, and verifies roster, capacity, attendance and reload persistence. Legacy migration and invalid-learner rejection are also covered.

### Actual browser proof

The `administration-routes` journey creates Rosa Delgado without email and Theo Bennett with email through Community Learning Network People, reloads both records, and registers each through the original pilot Class. Its roster changes from four seeded learners to six actual placements and survives another reload. The instructor records Rosa present and Theo absent for the same session, saves, reloads and verifies both independent outcomes.

Reviewed `artifacts/reference-application/pilot-multi-learner-roster.png` and `pilot-multi-learner-roster-mobile.png`: the canonical Class record, actions, metrics and responsive roster present the two new learners without consumer styling overrides or page-level horizontal overflow.

### Integrated verification for this slice

The final integration incorporates upstream per-Class attendance records and center/site evidence. Pilot attendance uses `classInstruction.digital`; the restored multi-person placement model does not reintroduce the removed top-level attendance map. Notifications now derive attendance changes from the same Class records. The upstream site-evidence test fixture was corrected to construct its additional Class through the Program's actual `classRecords` collection.

- `npm run reference:test`: 234/234 passed after integration.
- `npm run reference:build`: passed, 2,459 modules transformed. The existing bundle-size warning remains within the authorized performance deferral.
- `npm run reference:design`: 0 direct violations; 0 inherited fixture findings.
- `BRENTWOOD_REFERENCE_JOURNEYS=blank-slate-institution,administration-routes,community-education-connected-operations,community-education-fresh-records,community-education-exceptional-states node apps/reference/browser-test.mjs`: all five passed against the integrated production build.
- Regenerated desktop and mobile roster captures were reinspected after integration; both show all six independent placements and preserve the canonical responsive composition.

Per-learner pilot completion/recognition, distributed-Class singleton evidence, generalized offering completion and scoped-permission defects remain open. Independent acceptance and production authorization are not claimed.

## Slice 6: distributed-Class rosters and learner-scoped outcomes

### Implemented and corrected

- Distributed community Classes now select and reassign any eligible active facilitator instead of depending on one fixture identity. Registration, roster, attendance and assessment use the shared Class roster and independent per-learner instruction records.
- Offering completion and credential projection are scoped by learner and offering. Legacy unscoped distributed completion migrates only to its established Alex Morgan demonstration identity; current operations no longer write or consume a singleton completion value.
- Administrator credential wallets and details follow the selected learner, including recipient identity, return navigation and related-credential links. Blank-email assisted learners work through shared creation, validation, restoration and credential readback without being treated as digital sign-in identities.
- Full Program Classes offer assisted **Join waitlist** through the existing ordered waitlist operation. The shared dialog still permits creating a new learner when every existing learner is registered.
- Regression coverage verifies active-facilitator reassignment, separate learner attendance and assessment, learner/offering-scoped completion, legacy migration, blank-email handling, waitlist admission and administrator credential isolation.

### Actual browser proof

The distributed-Class journey records Alex Morgan present with a 4/5 assessment while Sam Rivera remains absent and unassessed. Alex receives reviewed completion and a credential; Sam remains incomplete with an empty administrator-scoped wallet after reload. National, regional and local evidence reconciles to two registrations, one attended record, one assessed learner, four assessment points and one reviewed completion.

The selected six-journey browser run also exercised cross-workspace learner access, blank-slate institutions, administration routes, connected community education, fresh records and exceptional states. Desktop and mobile captures were inspected for the distributed Class ready state, roster, national evidence and blank-slate learner directory:

- `artifacts/reference-application/distributed-class-ready.png` and `distributed-class-ready-mobile.png`
- `artifacts/reference-application/distributed-class-roster.png` and `distributed-class-roster-mobile.png`
- `artifacts/reference-application/distributed-class-national-evidence.png` and `distributed-class-national-evidence-mobile.png`
- `artifacts/reference-application/blank-slate-learners-desktop.png` and `blank-slate-learners-mobile.png`

These captures preserve the canonical responsive compositions without consumer styling overrides or observed page-level horizontal overflow. They are rendered evidence, not a complete accessibility or independent-acceptance claim.

### Verification for this slice

- `npm run reference:test`: 239/239 passed.
- `npm run reference:build`: passed, 2,459 modules transformed. The existing bundle-size warning remains within the authorized performance deferral.
- `npm run reference:design`: 0 direct violations; 0 inherited fixture findings.
- `BRENTWOOD_REFERENCE_JOURNEYS=cross-workspace-learner-journey,blank-slate-institution,administration-routes,community-education-connected-operations,community-education-fresh-records,community-education-exceptional-states npm run reference:browser`: all six selected journeys passed against the production build.

Learner organization ownership, facilitator-deactivation readiness, remaining fixed hierarchy/site/capacity assumptions, scoped permissions, hardcoded metrics, complete regression and exact-revision independent acceptance remain open. No production authorization or live Becomuna service integration is claimed.

## Slice 7: organization-owned operations and learner records

### Implemented and corrected

- Created organizations now own their curriculum, Programs, staff and learner records. Organization-scoped libraries, Program creation and Class setup use only records and active sites belonging to the selected organization; cross-organization curriculum and site combinations are rejected during commands and defensive restoration.
- People workflows create real learner records with explicit organization ownership. Directories, assisted registration, instruction, completion, credentials and reporting follow that learner rather than a shared demonstration identity. Legacy learner ownership migrates only from an explicit, unambiguous single-owner mapping.
- A Program can operate multiple Classes with independent sites, capacities, instructors, rosters, schedules, attendance, assessments and completion histories. Class-site choices retain organization suffixes where remote organization records share the selection flow.
- Program Class completion reopening requires a reason and preserves an ordered per-learner history. Revoked credentials remain visible as revoked, are excluded from credentials in force and can be reissued by a later valid confirmation.
- Capacity is enforced by registration commands without silently closing discovery for a full Class. An open full Class exposes its waitlist, while confirmed registration is rejected with `This Class is full. Join the waitlist to be offered a seat.`

### Actual browser and regression proof

The blank-slate institution journey creates independent Harbor, Cedar and Tidewater records; derives their generated identifiers from the UI; isolates their staff, learners, curriculum and Programs; and operates multiple Harbor cohorts. It walks assisted and digital learner creation, registration, attendance, assessment, completion, revocation, credentials, waitlists and site evidence through the shared workflows.

The learner-outcome captures show Rosa Delgado's own optional community responses and honest missing-data denominators. They do not infer another learner's responses or convert missing follow-up into zero.

## Slice 8: distributed-Class registry lifecycle and facilitator readiness

### Implemented and corrected

- The distributed Class still uses the singleton `network-local` demonstration hierarchy, but its delivery site now comes from active sites owned by the Local Congregation registry record. Its capacity is a real confirmed-seat limit rather than a fixed display metric.
- Facilitator choices come from active instructional staff at the selected delivery site. Invitation, acceptance, activation, reassignment, deactivation and restoration use the shared staff lifecycle. Deactivating the assigned facilitator blocks registration and evidence mutation while preserving the roster, attendance and assessment records.
- Platform administrator remains active on organization, people and site routes so seeded network organization administration is reachable. Delivery then returns to the Site leader workspace. Other routes retain their existing persona defaults.
- The facilitator selector initializes from the saved distribution assignment. Distributed-Class readiness, registration, per-learner attendance and assessment, completion and reporting all consume the same registry and Class records.

### Actual browser and regression proof

The cross-workspace journey creates and activates the Local Congregation Learning Hall and Riley Facilitator, adopts and pins curriculum, sets capacity to seven, registers Alex Morgan and Sam Okoye independently, and records Alex present with 4/5 while Sam remains absent and unassessed. Kai Fernandez then takes over facilitation. Deactivating Kai produces **Preparation required**, disables evidence controls and holds registration closed; restoring an active facilitator reopens delivery without duplicating learners or deleting evidence.

Unit coverage exercises readiness with the currently assigned facilitator rather than the former facilitator, active-site and capacity constraints, per-learner evidence and completion, credential isolation, defensive restoration and aggregate reporting.

## Learner-owned community participation and completion-key migration

Community demand, assisted participation, support, schedule, outcomes and contribution records now bind to explicit learner or fictional participant owners. The two-learner community journey proves that one learner's registration, reflection choice and outcome responses do not appear in another learner's workspace. Public-demand persistence reselects P02 after reload and verifies that the default P03 has not inherited P02's pass; passing stores no private reflection narrative.

Offering completion keys are canonical `offeringCompletionKey(learnerId, offeringId)` values in `learner:offering` form. Restoration treats an old offering-only key as the established Alex Morgan demonstration completion, migrates recognized former `offering:learner` keys, and keeps completions only for registered learners. It does not interpret an arbitrary key as a different owner or merge two learners' outcomes.

## Merge reconciliation and final regression coverage

The work was reconciled with `origin/main` at `5a0c546a`, including upstream organization/site correction, grant authority, organization curriculum, completion revocation and operational cleanup. Merge reconciliation removed duplicate browser-test declarations, updated stale Harbor names and capacities, made Cedar use the shared Program creation flow, corrected assisted registration to the actual Spring Class, and retained remote organization labels in Class-site options.

The `entity-headers` browser journey checks 19 administrative, teaching, learner and public record routes at 1280 px and 390 px. It verifies the canonical profile kind, title containment, back-navigation position, optional cover/date/tabs, at most one leading primary action and no document-level horizontal overflow.

### Final verification and rendered evidence

- `npm run reference:test`: 248/248 passed.
- `npm run reference:build`: passed, including reference TypeScript checking; 2,460 modules transformed. The existing large-chunk warning remains.
- `npm run reference:browser`: all 16 journeys passed against the final production build, including blank-slate institution, cross-workspace learner, entity headers and all four community-education journeys.
- `npm run reference:design`: 0 direct violations; 0 inherited fixture findings.
- `npm exec eslint -- apps/reference`: passed after removing three unused imports left by reconciliation.
- `npm run docs:check`: documentation and page catalog structure passed; source coverage and product acceptance remain separate.
- `npm run docs:test`: 6/6 passed.
- Targeted Prettier checking of the final reconciled source files passed with `--end-of-line auto`; `git diff --check`, `git diff --cached --check` and the unresolved-merge check were clean before final documentation was appended.

The following regenerated desktop and mobile captures were inspected:

- `artifacts/reference-application/blank-slate-organization-isolation-desktop.png` and `blank-slate-organization-isolation-mobile.png`
- `artifacts/reference-application/blank-slate-two-cohorts-desktop.png` and `blank-slate-two-cohorts-mobile.png`
- `artifacts/reference-application/blank-slate-community-learner-outcomes-desktop.png` and `blank-slate-community-learner-outcomes-mobile.png`
- `artifacts/reference-application/distributed-class-ready.png` and `distributed-class-ready-mobile.png`
- `artifacts/reference-application/distributed-class-roster.png` and `distributed-class-roster-mobile.png`
- `artifacts/reference-application/distributed-class-facilitator-inactive-desktop.png` and `distributed-class-facilitator-inactive-mobile.png`
- `artifacts/reference-application/distributed-class-facilitator-restored-desktop.png` and `distributed-class-facilitator-restored-mobile.png`

They preserve the canonical responsive compositions and show the expected organization isolation, two-Class capacity, learner-owned outcomes, per-learner distributed evidence, inactive-facilitator hold and restored delivery. Fixed mobile navigation in the stitched captures is not treated as horizontal overflow. This visual inspection is not a comprehensive accessibility review.

### Remaining limits and aggregate blockers

- The distributed hierarchy remains the singleton `network-local` fixture. Only active Site leader grants currently confer created-organization administration; other role workspaces and the platform grant fixture remain separate. Other persona-specific seed mappings also remain.
- Not every fresh-record lifecycle is exercised end to end. No Becomuna checkout was available through `../becomuna` or `BECOMUNA_REPO`, so live SDK reconciliation and `reference:sdk` were not run.
- An earlier repository-wide `npm run check` was not green because `core.autocrlf=true` caused Prettier to report 931 files expecting LF. The repository was not reformatted to bypass that environmental blocker.
- Earlier pre-final-merge size observations were whole library 208.1 kB gzip versus 150 kB, core 51.3 versus 49.5, patterns 174.5 versus 160 and domain 83.4 versus 68. Analytics passed at 62.2 versus 63; button/core-controls passed. These are pre-merge observations, not final-revision size results.
- No independent acceptance, production readiness, live Becomuna integration or comprehensive accessibility compliance is claimed.
