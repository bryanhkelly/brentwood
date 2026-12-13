# SHCU adult noncredit community education — executable product specification (v2)

**Proposed assignment:** SHCU-ADULT-NONCREDIT (coordinate ID with existing reference owner)  
**Target:** `bryanhkelly/brentwood`, `main`; reference app and canonical presentation surfaces  
**Scenario authority:** Becomuna SC-03, extended with incremental acceptance cases  
**Status:** Proposed owner intake, not yet dispatched or registered. P0 first; P1 after P0 is verified. Supersedes the previous intake; no additional workstream implied.  
**Date:** December 13, 2026

## 1. Mission

Build the missing adult, noncredit, non-degree community-education experiences needed to operate South Hayward Community University (SHCU) and comparable institutions. The product should combine excellent consumer registration, accessible neighborhood learning, trustworthy instructional delivery and useful community outcomes. Optimize for participation and usefulness, not account creation or academic administration.

This is a **new-screen and connected-journey implementation assignment**, not merely an audit, a wireframe exercise, a component utilization exercise, or a recovery of old CAN OS pages. Agents may design and implement genuinely new product pages, contextual workspaces, panels, forms and interaction sequences using the canonical Brentwood components, page patterns, tokens and established design practices. Existing screens should be extended when that is the better experience. Do not force a new requirement into an unsuitable legacy screen, nor create a new screen simply to satisfy a count.

Becomuna remains the authority for domain concepts, APIs, permissions and persistence. The reference remains a realistic, browser-local simulation. Use native Classes and the existing Event model according to their actual canonical semantics; do not invent a parallel noncredit LMS, SIS or registration engine. The four policy axes below are requirements to reconcile against current contracts, not authorization to add production fields or change schema.

## 2. Read and reconcile before implementing

Refresh current `main` in Brentwood and Becomuna. Read both repositories' `AGENTS.md`, development coordination and applicable engineering standards; Brentwood `docs/development/STATE.json`, `docs/product/page-catalog.json`, `docs/LEVEL-0-PARITY.md`, `docs/OPEN-GAPS.md`, `docs/development/intake/reference-acceptance/EXECUTION-BRIEF.md`, `apps/reference/README.md`, routes, fixtures and browser tests; Becomuna `docs/scenarios/03-SOUTH-HAYWARD-UNIVERSITY.md`, `SCENARIO-COVERAGE-MATRIX.md`, `SHARED-DEMONSTRATION-ECOSYSTEM.md`, `CAPABILITY-GAP-REGISTER.md`, API reconciliation intake and current generated OpenAPI/SDK. Inspect original CAN OS only where behavior is relevant, not as a ceiling on new experiences.

Sources for the business brief:
- SHCU preview: https://shcu.bryanhkelly.workers.dev/ ; repository https://github.com/bryanhkelly/shcu (reviewed `75b0ae4`, including `programs.html`, `getting-started.html`, the five offering detail pages and `impact.html`). The five announced classes are free; schedules, exact instructors and registration arrangements are forthcoming. The AI session count is not confirmed. Do not publish fictional schedules as fact.
- Owner-supplied feedback, December 13, 2026: four independent policies, low-friction registration, assisted access, accessibility, content stewardship, facilitator kits, partner operations, interrupted participation and lightweight outcomes. Incorporate these as delta requirements below.
- *From Fragmentation to Flourishing: Understanding Addiction, Family Healing, Community Restoration, and Human Flourishing*, based on the Theo-Therapeutic Model™ (TTM), by Dr. Gregory K. Alex, Dr. Dora R. Krasucki and Dr. Shannon A. Austin. Source references: `TTM_F2F_Session_Workbook.docx`, `TTM_F2F_Participant_Workbook.docx`, `TTM_F2F_Facilitator_Guide.docx`, `F2F_Handout_Packet.docx`. The short workbook is for 60–90 minutes; the guide supports eight facilitated sessions. Proprietary assets require permission; use synthetic substitutes in the reference. Do not commit source workbooks or reproduce their exercises.
- Initial source-review pins from the prior review: Brentwood `80ecc950739489a508371b057125b3f3755c15d3`; Becomuna `42c74ca162d8c0083ec8b2b2414a3e9bd59a4c9a`. Refresh and record exact current revisions rather than treating these as release pins.

### Anti-overlap contract

| Already assigned / existing capability | Consume; do not rebuild |
|---|---|
| Launch Studio, template portfolio, Website Renderer | Institution setup, branded site, publishing and public routing |
| Reference Acceptance / Level 0 | Existing shared product pages, login, direct enrollment, standard waitlists, withdrawal/transfer, native Classes, events, rosters, attendance, calendars, credentials |
| Knowledge-to-Product / curriculum | Extraction, authoring, generation, versioning, approval, publication and delivery pipelines |
| Classroom Connect / LMS | Media, instructional activities, pairing, learning progress, assessments and standard delivery |
| Communications, groups, questionnaires, intelligence | Shared messaging, campaigns, survey/assessment engines, community spaces and report components |
| Independent educator / commerce / funding / SC-04 / SC-05 | Faculty affiliations, bookings, mentoring marketplace, payments, license and sponsorship lifecycles |
| API reconciliation / platform | Canonical schemas, SDK, auth, role grants and production authorization |

At dispatch, the coordinator assigns disjoint incremental journey/screen ownership inside the existing reference initiative, registers or links the intake via the existing STATE/work convention, and preserves concurrent work. No duplicate standing backlog or independent permanent scenario registry. If another agent already covers a requirement, consume it and record its owner, route, revision and evidence; only complete the missing connection or exceptional behavior. Do not assume a named component, route or OpenAPI operation proves a complete journey. Classify each requirement as existing verified, existing unverified, assigned elsewhere, incremental gap, or intentionally deferred. No routine stop for approvals; actual scope or architectural conflicts require documented coordination.

## 3. Shared fictional ecosystem and policy model

Extend the existing SHCU/GTCDC ecosystem with synthetic adults (including an older resident without a smartphone/email, a companion, a working adult who misses a session, a returning learner and a prospective contributor), site coordinator/registrar, instructor, facilitator/co-facilitator, program reviewer, scoped GTCDC partner and unrelated actor. Use stable identities across all flows. Real authors and program titles are source attribution, not real user accounts or partnership confirmation. No actual outreach, publication, payments, health data or external service calls.

| Program fixture | Participation and reason for inclusion |
|---|---|
| Diabetes Management | Eight-week cohort; assisted registration, companion seat, missed session, accessible resources, optional educational follow-up. Never collect diagnosis, glucose, medications or treatment history. |
| Artificial Intelligence (AI) | Selectable session series; illustrative four-session fixture allowed, not a confirmed public schedule. Include a recurring drop-in practice lab as a proposed extension. |
| Emergency Preparedness | Train-the-trainer; reviewed competency and separately authorized subsequent delivery, not professional certification. |
| Community Air Health Ambassadors | Learning plus supervised community contribution and downstream reach. |
| Small Business Classes | Independent workshops or series; practical resources and opt-in next steps/referral, not individualized financial advice. |
| From Fragmentation to Flourishing | Proposed, not an announced SHCU offering. One 60–90-minute facilitated introduction and a separate eight-session facilitated curriculum (approximately 12 contact hours in the illustrative setup). Restricted facilitator kit, optional private reflection, group covenant, co-facilitator readiness, appropriate resource referral and optional follow-up. No clinical intake, treatment, compelled disclosure or public participant list. |

For offerings, reconcile four independent policy axes; use valid combinations and understandable defaults, never a single `noncredit` switch to imply everything:

| Axis | Required variants |
|---|---|
| Participation | One-time, fixed cohort, selectable series, recurring open/drop-in |
| Registration | Interest-only before opening, direct whole-class, selected occurrence(s), waitlist where supported, assisted and permitted walk-in channels, invitation/approval only when justified |
| Completion | None, attendance-based, activity/competency-based, facilitator-reviewed; explicit minimum and missed-session/makeup policy where needed |
| Recognition | None, participation badge, noncredit attendance/completion certificate, governed external recognition only with genuine authority; no automatic professional certification or academic credit |

Keep interest, registration, attendance, completion, recognition and follow-up distinct. One participant, one canonical identity when known; no fake email to satisfy account creation, no shared household login or unnecessary duplicate enrollments. Session selection must not create academic Sections or a parallel enrollment domain. Resolve exact Class/event/session and capacity semantics with the canonical owner; flag unsupported contracts instead of pretending they exist.

## 4. Agent execution map (read before coding)

### 4.1 What is fixed vs. what is delegated

**Fixed:** incremental scope; persona goals; semantic distinctions; authorization and privacy boundaries; functional outcomes; synthetic evidence; required acceptance IDs; canonical Brentwood presentation; existing Becomuna domain authority. **Delegated:** visual composition, exact route structure, component selection, information hierarchy, responsive reflow, sensible defaults and whether a task uses a page, panel, dialog or existing screen. The agent must research relevant current products, explain the design choices briefly and implement the strongest experience. The tables below specify what users must be able to see and do, not pixel layouts or a new database schema. No acceptance by screenshot alone.

### 4.2 First implementation checkpoint (mandatory, not a separate planning phase)

Inspect and pin both repositories. For each acceptance ID in this file, identify its existing route/page, simulation owner, current test and SDK operation (if any). Record one of `REUSE-VERIFIED`, `REUSE-UNVERIFIED`, `EXTEND`, `NEW-EXPERIENCE`, `OWNED-ELSEWHERE`, `BLOCKED-CONTRACT`, or `DEFERRED-BY-OWNER`. A row may use multiple existing capabilities; record the incremental portion separately. If another agent is actively implementing the same behavior, coordinate and consume that work rather than reimplement it. Do not stop at this checkpoint: implement independent deltas immediately.

Required traceability row (use existing development log/catalog conventions, not a parallel backlog):

| Requirement ID | Persona / goal | Current source + revision | Disposition | Surface / owner | Query + command mapping or exact gap | Test ID / result | Evidence |
|---|---|---|---|---|---|---|---|
| A-01 | Visitor wants schedule updates | Inspect current capture + tests | TBD | Existing or extended public detail | Inspect `captureWebsiteInterest`; verify consent and dedup semantics | A-01 / not run | TBD |

A `BLOCKED-CONTRACT` means production semantics are unresolved, not that the UI is necessarily blocked. For a safe isolated simulation use a typed adapter and explicitly document the synthetic behavior and missing contract. Never imply production capability or bypass an authority gate; if no safe simulation is possible show an actionable unavailable state. An acceptance case may be partially executed but cannot pass if its required outcome is blocked. Record the blocker and proceed with disjoint cases.

### 4.3 Roles and task ownership

| Persona | Primary tasks in this slice | Explicit boundary |
|---|---|---|
| Anonymous visitor | Browse, view offering, express interest, ask for help | No private rosters, history, support records or participation identities |
| Adult learner | Register/select sessions, manage own participation, request help, review permitted resources, respond to optional follow-up | Own data only; no requirement to create account merely to attend |
| Assisted participant | Same educational rights through authorized staff channel; optional later account activation | No fake email, shared credential or unverified account claim |
| Companion | Reserve own seat if applicable; receive own instructions | No implicit access to primary learner information |
| Registrar/check-in staff | Find/create authorized minimal participant, manage registration, check-in and corrections | Assigned site/offering only; no default access to private support notes |
| Program coordinator | Demand planning, offering policy, schedule changes, approved communications, program measures | No unapproved publisher or credential authority |
| Instructor/facilitator | Assigned sessions, delivery kit, roster, activity/attendance evidence, follow-up | No private disclosures or accommodation details beyond necessary arrangements |
| Co-facilitator | Assigned preparation, support and delivery duties | No authority beyond assigned role |
| Content reviewer / issuer / trainer authorizer | Independently scoped approval, withdrawal, review or issuance | Separate rights, competence, recognition and authorization; roles not interchangeable |
| Support coordinator | Restricted inquiry/accommodation queue, response and resolution | Purpose-limited access; do not expose to public or unassigned staff |
| GTCDC partner representative | Delegated announcements, assigned support, permitted aggregate outcomes | Explicit grant, no implied ownership or full admin access |
| Contributor / trainer / supervisor | Apply, accept assignment, conduct permitted activity, verify contribution | Scoped and revocable; no staff access before approval |
| Unrelated actor | Negative test for every private action | No cross-site, cross-person or cross-organization access |

Use existing personas where possible. Add fictional personas only to cover genuine missing authority/behavior. Reference role switching is a simulation, not proof of production authorization.

### 4.4 Deterministic demonstration data

Use existing canonical fixture IDs and dates if present; below are logical test aliases and illustrative values, not new institutional facts or prescribed database IDs. Map aliases to actual stable IDs. Use a fixed test clock and site timezone (America/Los_Angeles) where available; displayed dates must be clearly fictional in the demo. Never publish this test schedule to SHCU. Distinct cases get isolated fixture resets or unique records, not dependent test ordering.

| Alias | Test setup / purpose |
|---|---|
| P01 | Older adult, no email or smartphone, reachable by authorized phone channel; assisted participant |
| P02 | Working adult, existing account, misses a cohort occurrence |
| P03 | Adult interested in AI; opts in for updates and later registers |
| P04 | Adult interested in AI; withdraws update consent before opening |
| P05 | Adult requesting accessibility arrangements; no diagnosis or medical documentation |
| P06 | Companion with own seat if required |
| P07 | Returning learner, prospective volunteer/trainer |
| P08 | Unrelated site actor / negative access test |
| O01 | Diabetes cohort: eight occurrences, fictional 12-seat capacity; illustrative completion rule six eligible attended occurrences; no grade, no clinical intake |
| O02 | AI series: four illustrative independently selectable occurrences, capacity 2 on one occurrence and 4 on another; one deliberately full |
| O03 | AI practice lab: recurring drop-in, two distinct occurrences, capacity 4 each; no completion or award |
| O04 | Emergency Preparedness: reviewed competency and optional noncredit recognition, separate trainer approval |
| O05 | Air Health Ambassadors: training plus distinct supervised contribution activity |
| O06 | Small Business workshop: no formal completion; resources and voluntary next step |
| O07/O08 | TTM introduction (60–90 minutes) and separate eight-session facilitated program, proposed only; synthetic resources, private reflection and co-facilitator cases |
| R01/R02 | Approved synthetic learner handout and restricted facilitator guide, different access audiences; revised version and withdrawn version |
| S01 | Restricted support request tied to P05; test ordinary faculty, partner and unrelated actor denial |
| G01 | Synthetic GTCDC delegation limited to assigned inquiry and aggregate reporting; negative test for other records |

For the O01 acceptance fixture, six attendances meet the sample rule; five do not; a missed occurrence is never rewritten as attended. An approved makeup counts only if policy explicitly defines equivalent evidence, preserving original and replacement occurrence IDs. O02 enrollment/registration counts must reflect the canonical occurrence model; do not fabricate a second enrollment entity to satisfy these examples. If these sample thresholds or modalities cannot be represented canonically, use a supported equivalent and document exact difference/expected result.

### 4.5 Shared state and UI behavior contract

These are conceptual state transitions to reconcile with the current API, not proposed enum names or database fields. Preserve canonical terminology and map differences explicitly.

| Concept | Required distinguishable states and rules |
|---|---|
| Offering | Coming soon / interest open; scheduled but closed; registration open; full or waitlisted (capacity-derived, occurrence-specific when relevant); closed; cancelled; completed/archived. Schedule publication is not automatic registration opening. |
| Interest | Active request; withdrawn or consent withdrawn; notified only if allowed; optionally linked to later registration. No automatic enrollment, no seat held, no conversion of historical interest into attendance. |
| Registration | Confirmed / waitlisted / cancelled / transferred as supported. Explicit selected sessions; capacity rechecked at confirmation; waitlist withdrawal and promotion follow existing policy. No silent overbooking. |
| Attendance | Pending, attended, absent/no-show, corrected; check-in separate from completion; occurrence-specific; preserve correction evidence. Never official academic daily attendance. |
| Completion | Not applicable, not yet eligible, eligible/pending review where configured, completed, corrected/revoked as supported. No completion just for sign-in or event registration. |
| Recognition | Not offered, eligible, issued, corrected/revoked as supported; no transcript credit or professional authority by implication. |
| Support | New, acknowledged, in progress, arranged, unavailable, closed/cancelled. No promised accommodation before confirmation. Private details restricted even in error/notification output. |
| Resource | Draft/unreviewed, approved, superseded, withdrawn or restricted; authorization and approved audience checked at access; pinned history remains accurate. |
| Trainer / contributor | Interest, review, approved limited responsibility, assigned, declined/withdrawn, expired/revoked; recognition is not authorization. |
| Follow-up | Eligible by consent and configured window, invited, responded, declined/opted out, not responded; missing values not zeros; denominators explicit. |
| Community evidence | Self-reported, submitted, returned for revision, verified, corrected or voided; never treat unverified reach as verified. |

On every mutating screen: present prerequisite, action label and consequence; validate before applying; show pending only where meaningful, success and recoverable error; reject duplicate submission safely; refresh affected views; preserve state on reload and sensible back navigation. Use shared notification history with synthetic delivery status and permission checks, not pretend email/SMS delivery. Sensitive data is not written to browser logs, URLs, screenshots or public aggregate views. The reference uses fictional data only; do not ask a real user for personal information.

## 5. Scenario specifications (business intent)

Identifiers below are proposed subcases of SC-03, not new engineering workstreams. P0 is the initial product slice; P1 adds multiplication and community participation. All rows need meaningful UI, persisted local synthetic state, role-aware cross-view readback, and negative tests. Reuse existing state/commands, including for standard operations used inside these journeys.

### SC-03A — Demand-to-programming lifecycle (P0)
- Public visitor sees a coming-soon offering and can join an update list without enrollment, ask a question, or suggest a topic. Capture minimal contact, explicit purpose-specific update consent, preferred schedule, language and location optionally. Anonymous browsing remains available; no promised schedule. Deduplicate interest for the same person/offering without conflating interest with waitlist or enrollment.
- Program coordinator reviews aggregated topic demand, filters unmet needs, converts a validated request into a proposed offering using existing setup and opens registration through its existing lifecycle. Interested residents receive simulated schedule/open notification only if opted in. They choose whether to register; do not auto-enroll.
- Proof: two interests, one withdrawn consent, one actual registration after opening; demand, registrations and consented notification history reconcile. Existing website capture is reused; the delta is conversion and operational follow-through.

### SC-03B — Unified assisted participation (P0)
- One staff registration/check-in workspace accepts web, phone, in-person, authorized partner and permitted walk-in channels. Find/create a minimal consenting participant without a mandatory login or invented contact details. Support printable confirmation/directions and a no-smartphone check-in alternative. Optional companion reserves an actual seat only when policy requires it; avoid exposing the primary participant's private data.
- Staff records attendance/no-show against the same occurrence and capacity used online. Existing placement, waitlist and attendance tools remain authoritative. Later account claim requires safe verified binding, explicit match/review where ambiguous, and correct access to historical records; simulate pending verification without implying real identity proof.
- Proof: older adult registers by phone, receives printed instructions, arrives without device, attends; another adult walks in if space; duplicate attempt resolves to existing identity, full occurrence rejects or waitlists; companion counts accurately; verified synthetic account link preserves one history; unrelated actor denied. Never expose a roster publicly.

### SC-03C — Flexible participation and interruption recovery (P0)
- Compare an eight-week cohort with an AI series and open practice lab. Set valid independent policies and display the practical commitment clearly. For selectable series choose individual sessions, show each capacity and prevent duplicate or conflicting bookings according to approved policy. Drop-ins can return without new full-course enrollment. Use existing event waitlist and Class lifecycle wherever semantics match.
- A learner misses a cohort session; show resources, ask whether follow-up is wanted, offer a permitted makeup or later cohort transfer; no automatic withdrawal. A room/date changes or session cancels: affected learners see revised schedule, scoped communications and replacement options. Do not mark makeup attendance as attendance at the original occurrence.
- Proof: full one occurrence but availability in another; waitlist withdrawal and promotion behavior, eligible cancellation/transfer, reschedule/notification, drop-in return; series attendance and fixed-cohort completion reconcile without fabricated credit. Standard waitlist/transfer implementation stays with its existing owner.

### SC-03D — Train-the-trainer and governed replication (P1)
- Emergency Preparedness participant completes configured learning and demonstrates competence; authorized reviewer records a noncredit award only if appropriate. Explicit, independently approved trainer/content/delivery authorization follows; a badge alone never grants staff authority, content rights or licensure. Authorized trainer creates a downstream workshop from an approved version using existing class creation and delivery.
- Proof: unreviewed learner cannot deploy; authorization limited to approved scope/version/site; revoke or expire prospective rights without corrupting history; resulting workshop attendance is distinct from original training; distinguish direct verified reach, downstream verified reach and self-reported reach without double counting.

### SC-03E — Applied community learning and service (P1)
- Air Health Ambassador participates in an approved community activity tied to their learning. Use existing groups, events, assignments and evidence where appropriate; add only missing service milestone, contribution record and supervisor review interactions. Track optional service hours and community reach with source and verification status. Do not collect residents' health details, private addresses or names merely to count outreach.
- Proof: participant logs synthetic activity, supervisor verifies or returns it, correction preserves history; public aggregate excludes personal detail and distinguishes reported from verified impact. Service recognition is not academic credit or professional certification.

### SC-03F — Longitudinal nonacademic outcomes and useful next steps (P0)
- Configure optional one-question baseline and two/three-question post-learning evaluation; add optional 30-/90-day follow-up for relevant programs using existing surveys, invitations and reporting. Separate satisfaction, knowledge/confidence, self-reported application, observed competence, completion and awards. Permit declining or skipping without penalty unless a separately disclosed completion requirement genuinely applies; never require personal health or trauma disclosure.
- Show useful next steps after attendance/completion: another class, approved resource, community service, practice session, optional follow-up or external referral with consent. Do not fabricate formal prerequisites or academic pathways.
- Proof: matched baseline/post subset and later responses show correct denominators and response rates, missing data remains missing, opt-out suppresses follow-up, correction reconciles reports; small cells and sensitive topic participation are protected. Do not claim clinical improvement, causality or verified behavior from self-report.

### SC-03G — Participant-to-contributor pathway (P1)
- Returning adult expresses interest in volunteering, helping with technology or mentoring; scoped coordinator reviews suitability, approvals/orientation, availability and matching. Use existing role/instructor/professional services onboarding as appropriate; volunteer activity is not paid marketplace work by default. Separate interest from appointment and actual authority.
- Proof: same learner identity/history survives contributor role transition; pending applicant has no staff access; approved contributor can see only permitted assignment, accepts/declines, records contribution; revocation/reassignment blocks future access. Overlap with SC-03D is intentional reuse, not a second trainer authorization mechanism.

### SC-03H — Accessible participation, questions and scoped partner support (P0)
- Public visitor or registered learner can ask a question or request practical accommodations outside or during registration. Minimal optional needs (language, mobility, sensory, digital access, companion, other) and contact preference; no diagnosis or medical proof to ask. Restricted support queue with new/acknowledged/in progress/arranged/unavailable/closed, owner, timestamps and private response. Learner can view permitted status and modify/cancel request. Do not promise accommodation until confirmed.
- GTCDC-style partner sees only explicitly delegated responsibilities: assigned inquiries, approved offering status, relevant schedule changes, consented outreach and permitted aggregate metrics. Internal roster/support detail is not automatically accessible. Avoid a second partner CRM; use existing scoped workspace primitives and communications.
- Proof: pre-registration request, staff response and confirmation, cancellation, denied access by unrelated/ordinary faculty, no sensitive detail in roster, notifications or public reports; assisted channel can make request with permission. Provide non-digital contact/print option and accessible resources. Use synthetic partner grants, not claims about actual GTCDC operations.

### SC-03I — Trusted content and facilitated delivery, including TTM (P0)
- Exercise existing curriculum version/approval, Files, rights/licensing and instructor delivery contracts to display ownership, qualified reviewer, review date, approved audience, resource provenance, disclaimers, translation review, correction/withdrawal and access status. If these exist, connect rather than invent another registry. Show a useful unavailable state when a resource is not approved or licensed. A corrected resource is versioned; withdrawal blocks future unauthorized distribution, preserves evidence according to policy, and notifies affected users through existing channels.
- Facilitator session kit: session plan, role-specific guide, learner handouts, room/equipment checklist, accessibility and inclusion arrangements, check-in instructions, escalation contacts, cancellation contingency and follow-up links. Readiness is not legal/clinical certification. Use approved placeholders and version-pinned files. Show kit before and during delivery; learner never receives facilitator-only material accidentally.
- TTM case: proposed intro and eight-session format share attribution but retain distinct policies, approved versions and resources. Introduction is not a mandatory prerequisite unless owner authorizes it. Support paper/offline private reflections and optional participation; no upload or grading of personal disclosures by default. Show group expectations, ability to pass on questions, nonclinical scope, confidentiality limits and verified local help resources. The facilitator guide calls for a co-facilitator and preparation for difficult disclosures; represent assignment/readiness and human escalation without storing narratives or building a clinical triage tool. Do not copy Washington-specific referral contacts into a Hayward fixture; local resource approval is required. No group recording by default; any recording/adaptation requires explicit rights and consent. No public participant lists or recommendations that reveal sensitive topic participation.
- Proof: facilitator/co-facilitator readiness, appropriate role-scoped kit, unavailable/withdrawn asset, corrected version, intro attendance without full-course completion, series learner chooses to skip reflection and can still participate, follow-up opt-out respected, no real disclosures in any fixture. Do not release the actual materials or imply author permission, instructor involvement or SHCU adoption.


## 6. Executable experience and acceptance contracts

Use the following as implementation tickets inside the registered assignment, not as new workstreams. Each test ID is required unless existing verified evidence covers the exact outcome or the integration owner approves deferral. For each case, assert the visible outcome, the shared synthetic record consequence and at least one relevant cross-persona or public projection. Existing shared functionality is a dependency, not a request to rebuild. Add tests to the existing harness using current runner conventions; no second application or duplicate domain model.

### A — Demand-to-programming (P0)

**Entry:** public offering detail in coming-soon state, anonymous visitor; staff demand view reachable from existing program/catalog workspace.

| Experience | Required information and interactions | Completion / downstream effects |
|---|---|---|
| Coming-soon offering | Title, audience, free cost, anticipated timing labeled unconfirmed, language/accessibility info where known, `Get updates`, `Ask a question`, save/share if available. Interest form: existing contact or minimal contact channel, specific update consent, optional availability/language/location. | Confirmation explicitly says no seat is reserved; manage/withdraw updates via appropriate verified mechanism. |
| Topic suggestion | Topic, optional practical goal, optional scheduling preferences, optional contact/consent. | Request becomes a demand signal, not an automatically published class. |
| Demand workspace | Distinct interest totals and topic requests; breakdown by preference with missing values; filters; consent-eligible count; linked offering state; actionable empty state. Row detail only where role permits. | Coordinator can initiate existing program creation using topic/context; link origin to resulting offering. |
| Opening handoff | Review schedule and registration status; eligible audience preview; existing campaign/notification action. | Only opted-in recipients appear; existing public detail reflects opening; interested learner registers voluntarily. |

| Test ID | Given / when | Then (required assertions) |
|---|---|---|
| A-01 | O02 coming soon; P03 and P04 express interest; P03 repeats submission | Two distinct interests, no registrations or reserved seats; repeat does not inflate count; confirmation and staff readback match. |
| A-02 | P04 withdraws consent; coordinator publishes schedule but leaves registration closed | P04 excluded from outreach; neither person auto-enrolled; public status is scheduled/closed. |
| A-03 | Coordinator opens registration and previews/simulates consented outreach; P03 registers | P03 eligible notification, one confirmed registration, interest attribution retained; counts reconcile without mixing interest and enrollment. |
| A-04 | Anonymous visitor suggests topic; coordinator reviews and starts existing offering setup | Draft linked to request, not automatically public; no personal contact in aggregate public view. |
| A-05 | Unrelated actor opens private demand detail; no matching interests/filter | Denial without leakage; useful empty/reset-filter state; duplicate/invalid input handled. |

### B — Assisted and walk-in participation (P0)

**Entry:** staff roster/registration actions for selected site and offering; learner's public registration path stays available. Design an efficient staff task, not a new CRM or an academic admissions form.

| Experience | Required information and interactions | Completion / downstream effects |
|---|---|---|
| Find participant | Search minimal existing identity/contact fields; identify potential matches without broad record disclosure; choose existing or authorized create. | One identity; ambiguous match requires review, not automatic merge. |
| Assisted registration | Offering/occurrences, real-time simulated availability, contact channel (including none), consent, registration channel, companion count and policy. No mandatory email or password. | Existing authoritative roster and capacity change exactly once. Confirmation can print; no claim of external delivery. |
| On-site check-in | Today's occurrence, confirmed roster, name lookup, manual check-in and allowed walk-in action, capacity and pending/no-show indicators; QR optional. | Attendance linked to same registration/occurrence; corrections use existing history; no second attendance list. |
| Claim history | Clearly explained optional activation, verification/pending/review states; no exposure until identity binding is verified in the simulation. | Prior attendance remains associated with original person; own records appear after approved binding only. |

| Test ID | Given / when | Then |
|---|---|---|
| B-01 | P01 calls to register for O01 with permission, no email/device | Confirmed through staff channel; printable confirmation, one participant and seat; no invented credential; same roster as online. |
| B-02 | P01 arrives, staff searches name and checks in twice | One occurrence attendance; retry is unchanged or clear duplicate response; no smartphone required. |
| B-03 | Allowed walk-in and companion reservation with one remaining seat | No overbooking; show exact seats needed/available and permitted alternative; successful two-seat case consumes two, each distinct identity where required. |
| B-04 | Existing participant matched, then ambiguous/unverified claimant attempts to claim history | No duplicate person or unauthorized history; pending/review route; verified synthetic binding exposes correct history only. |
| B-05 | Staff corrects mistaken attendance; unrelated actor attempts roster access | Corrected state, preserved evidence; enrollment unchanged; denied access and no private details in print/public outputs. |

### C — Flexible and interrupted participation (P0)

**Entry:** existing offering setup, public offering details, adult learner schedule and staff session roster. Compare O01/O02/O03/O06; do not make every class an event or every event a full course.

| Experience | Required information and interactions | Completion / downstream effects |
|---|---|---|
| Policy setup | Participation, registration, completion, recognition independently configurable using appropriate supported controls; preview learner commitment; show invalid combinations and prerequisites. | Saving draft does not publish or open; approved policy/version retained; existing enrollment semantics preserved. |
| Session selection | Whole-cohort schedule or selectable occurrence list, dates, time, format/location, available/full status and selected summary; explicit confirmation. | Only permitted chosen sessions reserved, capacity reconciled; full occurrence does not block unrelated available occurrence. |
| Drop-in | Recurring occurrence list, open/closed/full, optional registration policy, on-site attendance path. | Returning learner joins another occurrence without duplicate program/person records; no artificial completion requirement. |
| Missed/change recovery | Next session, changed time/location, missed resources, permitted makeup or future cohort transfer, opt-in contact. | No automatic withdrawal; original attendance preserved; revised calendar and scoped simulated notice; allowed replacement recorded separately. |

| Test ID | Given / when | Then |
|---|---|---|
| C-01 | Coordinator configures O01 cohort, O02 selectable series, O03 drop-in and O06 workshop | Correct learner-facing commitments, recognition and completion rules; no credit/academic controls; invalid policy combinations rejected. |
| C-02 | O02 occurrence A full, B has space; learner selects B and tries duplicate selection | B confirmed only; A remains full; duplicate doesn't add seat; show waitlist or alternative per existing policy. |
| C-03 | Waitlisted learner withdraws; another vacancy opens; existing promotion process runs | Queue policy respected, withdrawn person not promoted, eligible notification shown only in simulation, capacity correct. Reuse existing tests where sufficient. |
| C-04 | P02 misses O01 occurrence; completes authorized makeup or transfers to a future cohort | Missed occurrence remains absent; makeup distinct; correct eligibility rule; history retained and no invented academic credit. |
| C-05 | O02 session rescheduled/cancelled | Only impacted participants see change; calendar and roster agree; permitted cancellation or alternative; no duplicate attendance. |
| C-06 | P07 attends both O03 occurrences | One person, two occurrence participations, no course completion or automatic award; counts survive reload. |

### D — Train-the-trainer (P1)

**Entry:** reviewed learning outcome and existing recognition record, not a new certification system.

| Experience | Required information and interactions | Completion / downstream effects |
|---|---|---|
| Trainer review | Training history, competence evidence, review status, separate eligibility, allowed content/site/scope and expiration if supported. | Reviewer can approve/deny or request evidence; award alone never grants delivery. |
| Trainer workspace | Authorized scope, approved pinned materials, next steps and existing class setup handoff. | New workshop links trainer and source program/version; no unsupported site access. |
| Reach view | Direct training attendance, verified downstream delivery, reported reach and denominators; drill-through to permitted evidence. | Distinguish unique known participants from aggregate estimates; no double counting or public roster. |

| Test ID | Given / when | Then |
|---|---|---|
| D-01 | P07 completes O04 but has no trainer authorization | Can see earned recognition if issued; cannot create restricted workshop or obtain restricted kit. |
| D-02 | Scoped reviewer authorizes P07 for approved version/site; P07 creates workshop and records participation | Separate authorization and class linked to origin; correct direct vs downstream reach; out-of-scope version/site denied. |
| D-03 | Authorization expires/revoked after delivery | Future restricted delivery blocked; history preserved; unrelated learner cannot access kit; public impact excludes identities. |

### E — Applied learning and service (P1)

**Entry:** O05 learning completion or eligible participation; existing group/activity/project context. No separate volunteer management platform.

| Experience | Required information and interactions | Completion / downstream effects |
|---|---|---|
| Contribution opportunity | Goal, date, role, expectations, eligibility, assigned supervisor, accessible instructions. | Participant accepts/declines or requests help; no unsupported authority granted. |
| Evidence submission | Activity type, date, optional hours, aggregate reach, approved evidence attachment only if allowed, minimal data guidance. | Submitted vs verified separately; no names/health data of community recipients. |
| Supervisor review | Evidence, return reason, approve/correct controls, history. | Reported and verified measures reconcile; contribution recognition separate from academic credit. |

| Test ID | Given / when | Then |
|---|---|---|
| E-01 | P07 completes synthetic outreach and records 2 hours, 10 reported residents | 2 reported hours/10 reported reach, no automatic verification or award. |
| E-02 | Supervisor returns record, participant corrects to 1.5 hours/8 reported, supervisor verifies evidence-supported measure | History retained, current verified measures reflect actual approved evidence; unverifiable reach remains reported. |
| E-03 | Ordinary learner attempts supervisor action or public viewer requests participant detail | Denied; public aggregate suppresses private and small-cell detail under canonical policy. |

### F — Nonacademic outcomes and next steps (P0)

**Entry:** configured offering evaluation, learner participation and existing survey/invitation flows. Do not create a survey engine or infer health/clinical outcomes.

| Experience | Required information and interactions | Completion / downstream effects |
|---|---|---|
| Evaluation setup | Choose existing survey/assessment, intended measure, timing, optionality, eligible population, follow-up consent and approved questions. | Versioned instrument linked to offering and timing; feedback distinct from completion. |
| Learner follow-up | Short optional baseline/post questions, later invitation, skip/decline, clear purpose; relevant next class, resource or referral, no fabricated prerequisites. | Response recorded only with intended permission; skip has no adverse effect unless explicitly governed requirement. |
| Outcomes view | Unique participant funnel, attendance count, eligible/invited/responded counts, matched-pair results, missing data, follow-up response rate, date window and source. | Scoped staff/partner view and authorized aggregate only; do not claim causality or measured clinical improvement. |

| Test ID | Given / when | Then |
|---|---|---|
| F-01 | Four illustrative learners eligible; three baseline responses, two paired post responses (2→4, 3→4 on a 1–5 confidence scale) | Matched sample n=2, mean change +1.5; report baseline n=3, paired n=2; no imputation or causal claim; public suppression policy still applies. |
| F-02 | Three learners invited for 30-day check-in; one responds, one declines, one does not respond | 1/3 response rate with explicit invited denominator; missing remains missing; consent withdrawal blocks future invitations. |
| F-03 | O06 has no completion policy; learner attends, skips feedback and follows resource link | Attendance remains valid; no forced completion/grade/award; next step available without false prerequisite. |
| F-04 | Correction or void of eligible response/attendance; scoped partner reads outcomes | Recompute relevant denominator and result; preserve evidence; unauthorized partner cannot access individual response. |

### G — Participant-to-contributor (P1)

**Entry:** adult profile or relevant learning/community experience, existing onboarding and permission workflows.

| Experience | Required information and interactions | Completion / downstream effects |
|---|---|---|
| Express contribution interest | Type of help, relevant skills, availability, contact consent, role expectations. | Pending interest only, no staff permissions. |
| Coordinator review and match | Candidate, assigned role/site, applicable checks/orientation, opportunity and scheduling, approval/decline. | Existing scoped grants and assignments after approval; no second person identity or automatic paid engagement. |
| Contributor home / history | Assigned commitments, accept/decline, prep/resources, completed contribution history. | Existing learner history remains intact; removal/reassignment changes prospective rights. |

| Test ID | Given / when | Then |
|---|---|---|
| G-01 | P07 expresses volunteer interest | Pending only; cannot access staff tools. |
| G-02 | Coordinator reviews, approves scoped helper assignment and P07 accepts | Same person has learner and helper projections; only assigned work accessible; no automatic paid contract. |
| G-03 | P07 declines next assignment or role is revoked | No future unauthorized access; historical contribution/learning retained; coordinator can reassign. |

### H — Access, support and partner responsibilities (P0)

**Entry:** anonymous public offering, registration or adult home; restricted support workspace; explicit delegated partner view. One support workflow, not a parallel CRM.

| Experience | Required information and interactions | Completion / downstream effects |
|---|---|---|
| Ask/request assistance | Category (question, language, mobility, sensory, digital access, companion, other), minimal optional explanation, requested contact channel; no diagnosis or documentation prerequisite. Clear purpose and response expectations. | Private request independent of registration; appropriate acknowledgement/status; no promise of arrangement. |
| Staff queue | Assigned scope, status, age, owner, category; restricted details; acknowledge, assign, respond, arrange/unavailable, close/cancel. | Response and history tied to request; only practical necessary arrangement shown to delivery staff. |
| Learner/assisted readback | Status, approved practical instructions, reply/update/cancel with permission; non-digital channel alternative. | Cancellation or revision reflected in staff queue; registration not silently changed. |
| Partner workspace | Delegated offerings/status, assigned questions, consented outreach and permitted aggregate measures; clear context. | Grant limits every query and mutation; revoked grant blocks future access; no sensitive notes exposed. |

| Test ID | Given / when | Then |
|---|---|---|
| H-01 | P05 requests language or mobility assistance before registering | Request exists without enrollment or diagnosis; acknowledgement does not promise accommodation; assigned staff sees it. |
| H-02 | Staff confirms practical arrangement and P05 registers, then cancels request | Learner/authorized staff see accurate status; no sensitive details in roster, notification or public report; registration unaffected unless explicitly changed. |
| H-03 | G01 delegated partner opens assigned request and attempts another site/private record | Allowed task works; other records and actions denied; revoke grant then verify loss of access. |
| H-04 | P01 asks for help through staff-assisted channel; no personal account | Authorized request and non-digital response recorded; no fake email or medical detail. |

### I — Content stewardship and facilitator delivery (P0)

**Entry:** existing approved curriculum/resources and facilitator session. Include TTM proposed intro and eight-session fixtures; verify original materials and permissions with authorized source owner if available. Use only synthetic assets; no source workbook contents in repository or fixtures. The previous intake's author, format and facilitation details are planning inputs, not permission or independent confirmation of SHCU adoption.

| Experience | Required information and interactions | Completion / downstream effects |
|---|---|---|
| Stewardship view | Owner/source attribution, version, review status/date, reviewer where approved, audience, rights/access status, disclaimer, translation review if applicable, correction/withdrawal action via existing contracts. | Approved learner resource accessible; restricted/unreviewed/withdrawn content unavailable with meaningful explanation; no invented license. |
| Facilitator kit | Session plan, materials/room/equipment, handouts, access arrangements, role assignments, check-in, escalation/referral readiness, contingency, follow-up links; pre-session checklist with actionable missing items. | Facilitator/co-facilitator assigned and prepared; operational readiness distinct from accreditation, clinical qualification or safety certification. |
| TTM learner experience | Nonclinical educational scope, group expectations and confidentiality limits, optional private reflection/pass, printable resources, no recording by default; distinct intro and series schedules. | No compelled disclosure or upload; skipping reflection doesn't prevent participation; no public participation list or revealing recommendations. |
| Correction / withdrawal | Approved revision and affected upcoming sessions; withdrawal reason/availability; existing communication handoff. | No unauthorized future distribution; pinned historical evidence intact, new approved version offered through governed adoption. |

| Test ID | Given / when | Then |
|---|---|---|
| I-01 | R01 approved for learner, R02 facilitator-only, unrelated actor visits both | Appropriate learner resource available; facilitator kit restricted; denied deep link doesn't disclose content. |
| I-02 | TTM intro facilitator assigned but co-facilitator/preparation missing | Show clear readiness gap and next action; do not claim ready/authorized; resolve through existing assignment and checklist. |
| I-03 | P02 attends O07 introduction only, later participates in O08 and chooses to pass on personal reflection | Intro attendance distinct from series completion; no mandatory private disclosure, stored narrative, clinical intake or assessment of disclosure. |
| I-04 | R01 corrected then old version withdrawn or rights removed | Governed current access; no future unauthorized distribution; version/history preserved; learner sees approved replacement or unavailable status. |
| I-05 | Learner opts out of TTM follow-up; ordinary instructor/partner views reports | No later invitation without consent; no sensitive topic participant list, public identity, private disclosure or implied clinical outcome. |

### 6.10 Shared acceptance cases (X)

Execute across representative P0 and P1 journeys; these are cross-cutting evidence, not separate features.

| ID | Acceptance condition |
|---|---|
| X-01 | Desktop, tablet, narrow/mobile and relevant canonical adaptation widths; meaningful touch targets, focus, keyboard traversal, screen-reader labels, reflow/zoom, error association, no unusable overflow. Record manual checks separately from automated results. |
| X-02 | Reload/deep-link/back navigation, deterministic fixture reset, invalid or stale IDs, empty states, error/retry and duplicate commands; no silent data loss or no-op controls. |
| X-03 | Role and scope negative cases including direct route/deep link; no unauthorized private content in DOM, URLs, output, notifications, print or public projections. Synthetic role switch is not production auth proof. |
| X-04 | Every displayed metric reconciles to shared synthetic records with named denominator, time window, source and missing-data treatment; illustrative external data labeled. |
| X-05 | Existing design compliance and browser regression checks pass at exact integrated revision, or record precise authorized performance-only deferral separately. No consumer style overrides, private imports or duplicated page/component implementations. |
| X-06 | No real external network/service side effects in reference; all claims of simulated vs production behavior accurate. Map each query/command to SDK or exact gap. |
| X-07 | Every newly added route/experience reachable through coherent navigation with an existing page identity or justified new catalog entry; short actions use context rather than unnecessary navigation. |
| X-08 | P0 integrated journey: interest → assisted/online registration → selected or cohort participation → practical support and schedule recovery → optional outcome → appropriate next step → staff/partner aggregate readback. Verify multiple roles, refresh and negative cases. |

## 7. Screen design and implementation mandate

Design the missing experiences deliberately. Proposed surfaces are **experience families**, not prescribed route names or a minimum page count. Use the existing page catalog and register new identities only for genuinely distinct full-page experiences. Dialogs/drawers/contextual sections are preferable for short tasks; sustained multi-step operations need suitable page/workspace composition.

| Surface family | What a new or extended screen must make easy | Cases |
|---|---|---|
| Public offering and coming-soon detail | Clear audience, language, schedule status, format, free cost where applicable, accessibility, interest / register / ask action | A, C, H |
| Community demand workspace | Topic requests, interest funnel, schedule preferences, consented outreach and create-offering handoff | A |
| Assisted registration and on-site check-in | Search existing participant, minimal capture, seat/companion, capacity, print, manual check-in, correction | B |
| Flexible offering setup and occurrence selection | Clear policy configuration and consequences, series commitment, per-occurrence availability and schedule | C |
| Adult attendance and recovery experience | Next activity, joining/location, preparation, change notices, missed-session resources and allowed makeup/transfer | B, C, F |
| Support and partner work queue | Private requests, assignment/status, minimal information, permitted communications and aggregate reporting | H |
| Content stewardship and delivery kit | Source, rights, approved version, reviewer/readiness, facilitator-only resources and contingency actions | I |
| Outcome and next-step experience | Short optional questions, relevant resources, follow-up status and accessible aggregate interpretation | F |
| Trainer/contributor and applied service | Review, scoped authorization, downstream activity, contribution evidence and outcome drill-through | D, E, G |

Study contemporary best-in-class registration/event tools (e.g., Eventbrite, Humanitix), community/continuing-education catalogs, adult learning and accessible public-service workflows. Capture a short comparison of relevant interaction patterns, what is being adopted and why, without copying external visual branding. Starting references: https://www.eventbrite.com/features/registration/ ; https://www.eventbrite.com/features/waitlist/ ; https://www.eventbrite.com/help/en-us/articles/594538/ (printed check-in list); https://help.humanitix.com/en/articles/18320283-enable-and-manage-a-waitlist-for-your-event-new ; W3C WCAG 2.2 https://www.w3.org/TR/WCAG22/ . These are design references, not production requirements to clone.

- Use canonical Brentwood page/layout, header, card, form, list/table, calendar, status, action, overlay and intelligence components. Zero consumer styling overrides; no private imports, copied components or alternate token systems. Extend the canonical component only if a reusable presentation gap is established and coordinate with its owner. No app-specific state, permissions, fixture behavior or SDK calls inside the design-system library; put simulation in `apps/reference` and reusable caller-controlled presentation in its proper canonical layer.
- Compose sophisticated, finished product screens, not generic grids of cards or placeholder dashboards. Primary action and information hierarchy should be obvious. Prefer plain adult language, one clear next step, limited fields, progressive disclosure, clear success/error/recovery, accessible print outputs, and optional digital account activation. No academic grades/progress bars unless genuinely useful and configured. Support date/time/location, directions and accessible contact in context; respect the current header/layout standards.
- Design for mobile, tablet, desktop, keyboard, focus, screen-reader semantics, contrast, 200% zoom/reflow, reduced motion, touch targets and accessible authentication against WCAG 2.2 AA and Brentwood's adaptation matrix. Test actual rendered flows and state changes; do not assert WCAG compliance without verification. Do not introduce new dependencies or weaken existing checks.
- Every control must lead to a meaningful action, query, destination or explanatory unavailable state. No mockup-only work, dead-end CTA, fixed-record shortcut, fake live message, or hidden duplication. Use shared fixtures and realistic cross-persona changes; preserve reload, reset and deep-link behavior. Production unsupported states must be visible in evidence, not silently solved by mock policy.

## 8. Delivery order, evidence and acceptance

1. **Baseline and design:** reconcile delta matrix and current ownership; choose shared fixtures, page identities, state boundaries and screen designs. Record existing vs new vs extended screens, policy mapping and design rationale. Preserve all concurrently working scenarios.
2. **P0 slice 1:** SC-03A/B/H, coming-soon interest, assisted access, practical support, unified roster and scoped communications. Verify account-optional participation and consent.
3. **P0 slice 2:** SC-03C/I, eight-week cohort, selectable AI series, drop-in, interrupted participation and TTM intro/full-course facilitated delivery. Verify distinct attendance/completion and content rights/scope.
4. **P0 slice 3:** SC-03F, actionable follow-up, minimal outcomes and evidence-backed partner reporting. Verify the complete interest → registration → attendance → optional completion → next-step funnel across channels.
5. **P1:** SC-03D/E/G, trainer replication, applied community service and contributor lifecycle. Reuse the same authorization, evidence and reporting primitives.

Use the acceptance IDs in Section 6 as slice gates. Do not mark an entire scenario complete if only its happy path or first screen is implemented. After each slice, record exact revision and actual browser/state tests with positive and invalid transitions, no-network assertions, cross-persona readback, refresh, mobile and desktop captures, and regressions. Run repository-prescribed lint/typecheck/design boundary/state/build/browser and applicable accessibility/visual checks. Existing performance deferral applies only as already authorized; do not adjust thresholds, bypass protections or declare release clearance. Independent review and integration-owner acceptance remain mandatory. Extend the existing browser harness; no second test application.

Map every incremental user command/query to current Becomuna API/SDK operation and shape, scope and error behavior, or an exact gap. Examples to inspect: `captureWebsiteInterest`, `createConsentedProspect`, `enrollInClass`, `joinClassWaitlist`, `withdrawClassEnrollment`, `transferClassEnrollment`, `recordSessionAttendance`, `checkInRoomPresence`, `publishCompletionPolicy`, `recordClassCompletion`, `issueClassCompletionAward`, survey operations and resource/grant contracts. Existence of an operation is not proof of guest registration, identity claim, occurrence reservation or any other required semantics. Coordinate gaps with the existing API reconciliation owner; no production API/DB changes under this assignment. Preserve typed simulation adapters, no second authoritative business model. For unsupported semantics use clearly labeled synthetic behavior only within the reference or a visible blocked state; never claim production support. Keep coverage at the appropriate evidence level.

Deliver in the existing governance structure: implementation code on main in coherent coordinated slices, updated canonical page catalog and scenario dispositions, actual screen captures, browser evidence, source/contract traceability, and a short handoff of remaining exact gaps, their owners and acceptance tests. Do not mark unrelated legacy routes accepted or create competing permanent documentation. Record actual revisions, verification status, failures, and independent-review status separately.

### Required handoff format

For each slice, record the following in the existing dated development evidence location:

- Exact Brentwood and inspected Becomuna revisions, existing assignment and owners coordinated with.
- Requirements covered (A-01 etc.), actual user journey and route(s), reused/extended/new presentation and rationale, fixture aliases and adapter names.
- Actual commands executed, pass/fail/not-run per acceptance ID, evidence screenshot paths and any reproducible failure. Record independent acceptance separately; self-review is not independent.
- Query/command reconciliation: operation ID, method/path, request/response compatibility, scope, idempotency, state transition, and exact gap if unresolved. Do not assume HTTP operation presence proves semantics.
- Explicit deferred items, affected scenarios, responsible existing owner and next concrete test. No unsupported readiness percentages.

A sample screen-level design record: `B / assisted registration — existing registrar page action + contextual panel; primary action Confirm registration; required states participant search/no match/ambiguous match, availability, validation, confirmed, capacity changed; B-01/B-03/B-04; existing roster and participant adapters; mobile composition and print capture; API gaps documented separately.` Use this level of specificity, not a large design essay.

**Done means** the incremental scenarios are navigable and genuinely interactive across relevant roles, with shared records, coherent policy consequences, appropriate access and privacy, meaningful outcomes, and no regression or duplicate architecture. The reference is not a live SHCU deployment, partner approval, clinical service, professional certification, production authorization or release acceptance.

### Explicit exclusions

No separate mobile app, new LMS/SIS, academic admission/transcript/graduation, clinical records or therapy workflow, actual proprietary curriculum distribution, professional licensure, new marketing/CRM engine, funding/payment implementation, elaborate gamification, large social network, recommendation engine or redesign of already accepted surfaces. Do not repeat existing Knowledge-to-Product, Website Renderer, Launch Studio, communications, classroom, marketplace or core enrollment implementation. Standard capabilities are dependencies, not deliverables unless the incremental connection actually requires a change within the owner's authority.
