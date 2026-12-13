# Reference application completion and integrated acceptance

## 1. Mission and ownership

P0. One agent implements and owns the full reference application completion initiative. The coordinator records assignment ownership in STATE upon dispatch. Do not create parallel work IDs or hand off individual functional areas to other implementation agents. Independent review remains separate and mandatory. Main is the sole integration baseline.

The outcome is a fully operational simulation of Becomuna: a user can establish an institution, recruit staff, create and distribute curriculum, run classes, enroll and teach learners, assess and issue records, operate a marketplace, and measure outcomes without dead ends. All operations use realistic fictional browser-local data. Brentwood owns presentation, the reference app owns simulation, and Becomuna owns production authorization, business execution and persistence.

Read AGENTS.md, ENGINEERING-GOVERNANCE.md, LEVEL-0-PARITY.md, PRODUCT-CAPABILITY-COVERAGE.md, OPEN-GAPS.md, the canonical product page catalog, STATE, reference README, routes, persona definitions, state modules, existing browser tests and relevant current Becomuna API/SDK reconciliation. Inspect current main, existing assignments and CI before editing. Treat the pinned CAN OS source as the minimum retained capability baseline; respect approved exclusions and newer owner decisions.

## 2. Owner-directed performance deferral

Do not spend this initiative optimizing bundle size, lazy loading or transfer performance. Keep the existing budgets, CI checks and measurements intact. Report the actual performance-only failures separately, with exact revision and owning workstream. The documented baseline failures are not grounds to stop independent functional reference implementation. Do not intentionally increase the baseline, hide new regressions, alter thresholds, disable checks, misreport CI, bypass repository protections or promote an unverified package. Repair unrelated failures before progression. If a performance-only red gate prevents integration under repository protections, record it and continue independent work where possible; do not bypass it. Functional reference completion and technical release clearance are distinct. The package pin and release performance gates remain unchanged.

## 3. Ordered execution

### A. Inventory and baseline

- Pin and record current main and inspect exact current deployment/build evidence.
- Reconcile every canonical identity, retained legacy route, contextual surface, role variant, navigation entry, deep link, and fallback. Prior review found 69 identities, 67 statically referenced route IDs, 12 personas, 196 legacy routes and 11 named browser journeys; regenerate counts, do not assume these remain current.
- Trace all visible controls to meaningful commands, queries, destination or documented prerequisite. Identify disconnected fixtures, fixed IDs, inert callbacks, duplicates, missing lifecycle states, incomplete routes and unsupported interactions. Distinguish missing, partial, implemented-unverified, verified, and intentionally out of scope.
- Use the existing page catalog and existing development evidence; do not create a competing permanent inventory. Record source, owning contract, affected roles/entities, acceptance scenario and disposition.

### B. Shared operational ecosystem

- Reconcile existing state modules and fixtures around stable entity identities and coherent relationships: organizations, sites, people, role scopes, curriculum versions, programs, deployments, Classes, sessions, enrollments, attendance, assignments, submissions, assessments, records, credentials, communications, finance and evidence.
- Reuse existing simulation state and typed command/query boundaries; consolidate duplicated authority rather than rewrite functioning code. No second production domain model or independent production rules. Commands update shared records and affected views; derived projections compute from those records.
- Preserve reload, reset, deep links and persona switching. Test deterministic fixture seeding, storage restoration, invalid transitions and cross-workspace consistency. Keep synthetic permissions explicit and do not claim real authorization. No live API/database/authentication, AI, payment, notification or publication calls.

### C. Institutional operations

- Account entry, registration, access/invites, membership and scope changes; organization and multiple site configuration, staffing, onboarding and ongoing site operations.
- Launch Studio from establish through introduce, prepare, publish and open; link actual simulated milestones, versioned preview, approval, enrollment activation and ongoing Site Operations. Public branded rendering is a separate production service: demonstrate its approved interaction boundaries without implementing a competing renderer.
- Complete programs, curriculum import/authoring, versions, review, publication/retirement, deployments, class creation/scheduling, instructor/room assignment, capacity and discovery. Demonstrate the Knowledge-to-Product review and release workflow using existing approved contracts and simulated processing; coordinate any missing presentation contract, do not invent a parallel pipeline.
- A published class must appear in discovery, registrar, teacher/facilitator workspaces, calendars and reporting as appropriate.

### D. LMS and SIS

- Adult and minor enrollment, guardian consent, application/review/placement, waitlist, capacity, transfer, withdrawal, cancellation and history. Handle duplicates and invalid transitions.
- Self-paced, recorded, scheduled/live, synchronized/facilitated and completed Class variants; instructional media, notes, resources, assignments, embedded assessments, threaded discussion, progress and recognition.
- Teaching and facilitation: rosters, attendance, delivery, assignment creation, draft feedback/scoring, explicit release, resubmission, intervention and participant assistance.
- Academic periods, gradebooks, report cards, transcripts, issuance/corrections and guardian views. Keep missing versus zero, draft versus released, noncredit completion versus formal credit, and attendance versus academic records distinct.
- Completion eligibility, review, credential issuance, evidence/verification and revocation where applicable. Connect every action to downstream records, dashboards and calendar/communications as appropriate.

### E. Educator, marketplace, funding and shared capabilities

- Independent educator practice, affiliations, offers, curriculum, publication, site approval, scheduling, agreements, enrollment, simulated earnings and settlements; support multiple legitimate records instead of a single fixture-specific flow.
- Curriculum marketplace and version-pinned licensing, procurement, professional services, simulated payments and entitlements. Sponsored opportunities from distribution through local application, endorsement, outcome and deployment. No real payments or claims of partnership.
- Complete messaging, attachments, notifications, audience selection, campaigns, calendar invitations and cancellations, shared search/help/Ask, profile and community discovery, groups, conferences, surveys, managed links, platform administration and remaining retained catalog capabilities. Model simulated effects; don't send real messages or expose real data.

### F. Operational intelligence

- Derive participation, enrollment, capacity, attendance, assessment, completion and funding measures from shared simulated records wherever the metric represents demo activity.
- Connect national, regional, institutional, site, class and participant drill-through with consistent scope, attribution and evidence; prevent double counting. Explain any intentionally illustrative external dataset.
- Expose relevant operational insights to teachers, facilitators, registrars and site leaders, not only executives. Preserve analytics ownership and canonical presentation; do not add custom charts or competing reporting components.

### G. Interaction and experience closure

- Audit all routes, tabs, commands, links, menus, forms, search, filters, overlays, back/deep links, actions, lists and cards. Every enabled affordance works; unavailable commands explain real prerequisites. Eliminate placeholder destinations and no-op actions. Include empty/loading/error/retry, validation, permissions, unsaved changes, cancellation and recovery.
- Use canonical exported Brentwood pages, components, tokens and layouts; zero consumer styling overrides, private presentation imports, copied pages, obsolete aliases or parallel implementations. Fix presentation defects at the owning contract and migrate all affected consumers; coordinate existing owners rather than silently redefining their work.
- Verify all applicable canonical adaptation widths, keyboard/focus, reduced motion, zoom, light/dark, density, RTL, and responsive behavior. Preserve existing enforcement. Do not force every public primitive into product UI if it has no legitimate use; explain utilization dispositions.

### H. Integrated verification and handoff

- Map each query/command to existing Becomuna canonical SDK operation, inputs/outputs, scope, validation, errors and lifecycle states; mark exact gaps and hand them to the existing API reconciliation owner. Do not add APIs or change the production package pin here.
- Run docs, boundary/design, state, build, package, Storybook, browser and applicable consumer checks. Execute journeys on the exact integrated revision, record actual results and captures, distinguish performance-only deferred failures from new or unrelated failures. No source-only completion claims.
- Keep existing catalog and OPEN-GAPS truthful; log exact revisions, actual tests, screenshots, limitations, measured counts, and independent review findings. Review and reconcile concurrent changes before acceptance. Independent reviewer must attempt to disprove closure; integration owner records acceptance. Do not retire incomplete intake, self-approve or claim production cutover.

## 4. Permanent operational scenarios

Extend existing fictional ecosystem and existing scenario identifiers rather than replace them; reconcile actual names and coverage in the current source. Cover SHCU/community adult education; generic national ministerial education with regional/local distribution; formal school with academic records; after-school youth with guardian consent and room facilitation; independent educator and curriculum/service marketplace; sponsored workforce learning and outcome reporting. Use shared records and realistic cross-scenario relations where appropriate, not six disconnected applications. Avoid real-person records or implied real partnerships.

## 5. Required browser acceptance matrix

Extend existing journeys, not a competing harness. Use stable traceability to the existing scenario IDs; the following are coverage requirements rather than new permanent IDs.

| Coverage                               | Required proof                                                                           |
| -------------------------------------- | ---------------------------------------------------------------------------------------- |
| Establish/open a site and invite staff | Setup, preview approval, activation and downstream operations                            |
| Curriculum and Knowledge-to-Product    | Create/import, version, review, publish, revise, learner readback                        |
| Class and deployment                   | Publish, schedule, assign staff, discovery, role projections                             |
| Adult and minor enrollment             | Consent, placement, capacity, waitlist, transfers, withdrawals                           |
| Learning delivery                      | Self-paced and facilitated/live-simulated activity, notes, discussions, resources        |
| Assignments and assessment             | Author, submit, draft grade, release, return, retry/correction                           |
| SIS                                    | Attendance, gradebook, report card, transcript, guardian readback, correction            |
| Credentials                            | Eligibility, review, issue, verify, revoke where supported                               |
| Communications/calendar                | Send simulated messages, attachments, invitations, campaigns, schedule changes           |
| Educator and commerce                  | Affiliation, offer, publish, register, license, purchase, service, settlement simulation |
| National program and funding           | Distribution, local adoption, sponsored participation, completion and scoped drilldown   |
| Intelligence                           | Mutations change correct metrics and reconcile with underlying evidence                  |
| Platform and exceptional states        | Scoped roles, invalid operations, recovery, account access, not found                    |
| Responsive journeys                    | Key workflows on mobile/tablet/desktop, keyboard and focus                               |

Every applicable journey verifies successful and invalid operations, persistence after refresh, downstream cross-role state, meaningful feedback and no runtime network dependency for simulated operations. Test route reachability and fallback separately. Capture actual rendered results. Use existing reference test commands and extend assertions, not merely screenshots.

## 6. Definition of done

All retained capabilities and page identities have justified dispositions and evidence; all supported personas and major workflows are connected and functional; no unresolved required route, enabled no-op, critical accessibility defect, duplicate authoritative implementation or consumer override. All major state transitions and downstream effects are verified. Actual non-performance gates pass; performance-only deferrals are explicitly separated with evidence and no release clearance. The acceptance matrix runs against exact main; independent reviewer and integration owner accept the integrated reference scope. All production API gaps are recorded, not silently substituted. No production readiness, stable release, actual authorization, payment or partnership claims.

## 7. Execution discipline

Own the entire implementation sequence. Do not stop at a plan or request routine phase approval. Work in small coherent slices directly on main, refresh before committing, preserve other authorized changes, respect STATE dependency sequencing and existing component ownership. For every slice, implement, migrate, remove superseded code, test and record exact evidence. Continue independent work through genuine blockers. Never weaken tests, acceptance or repository protections. Escalate scope changes or actual unresolved dependencies with concrete evidence. The coordinator retires the existing intake only after accepted closure or explicit disposition.
