# Programs, Admissions & Pathways — Brentwood experience execution brief

**Proposed joint work ID:** WS-PROGRAMS-ADMISSIONS-PATHWAYS.
**Date:** 2026-12-14. **Target:** main in both repositories. **Status:** proposed, not dispatched.
**Single accountable implementing agent:** same owner as [Becomuna joint execution brief](https://github.com/bryanhkelly/becomuna/blob/main/docs/development/intake/programs-admissions-pathways/EXECUTION-BRIEF.md). That brief is authoritative for domain semantics, scope, PAP acceptance IDs and sequencing. This is its presentation companion, not a second workstream or separate agent assignment.

## 1. Objective and boundaries

Create genuinely excellent program discovery, application, admission, progression and completion experiences for adult community, professional, ministry, workforce and experiential education. Build new screens where needed; extend existing pages where stronger. Use canonical Brentwood public exports, page patterns, tokens and interaction contracts exclusively; zero visual overrides, no private duplicate components, no production routes/API clients/business services in published library. The private apps/reference application is browser-local fictional simulation only. Becomuna owns real business decisions and authenticated consuming application. The same agent implements that consuming application in Becomuna, after exact approved package promotion.

P0: PAP-01–10 and PAP-15; P1: PAP-11–14 (career plan, employer referral, supervised practical experience and optional alumni outcomes). Exclude specialized sponsored education/grant administration and regulated vocational education/accreditation/aid/compliance. Preserve existing commerce, funding, SIS and LMS. Do not create new public website renderer or rewrite Launch Studio. Performance optimization is not assigned; preserve checks/budgets.

## 2. Baseline and overlap control

Read AGENTS.md, STATE.json, ENGINEERING-GOVERNANCE, product-page standard, page catalog, OPEN-GAPS, reference README and routes/adapters/tests, REFERENCE-ACCEPTANCE brief, and SHCU-ADULT-NONCREDIT-INTAKE-V2. Refresh both main heads and active PRs. Inspect existing program detail/builder, admissions queue, learner/registrar/institution workspaces, requirements, credentials, competency, Files, questionnaires and calendar patterns. Follow common PAP reconciliation in the Becomuna brief. Confirm disjoint ownership with the reference acceptance and API reconciliation agents; consume their existing work, not parallel replacements. SHCU V2 remains proposed unless explicitly dispatched; do not silently absorb it. One linked assignment, same owner, common PAP IDs, registered by coordinator before dispatch.

Use actual public reference research from the eight institutions listed in the Becomuna brief; compare at least three relevant public application/program experiences, recording specific design decisions, not copying branded layouts. Benchmark discovery, clarity of requirements, application continuity, reviewer efficiency, and program progress. Design for real adults, including older adults and users with limited digital experience. Do not make external institutional representations or use real applicants.

## 3. Experience inventory (reconcile before creating)

The rows describe user goals, not mandatory new route count. Choose existing page, tab, contextual drawer, dialog, or new page based on frequency and complexity. Use established page archetypes; any genuinely new shared component needs canonical API, catalog, independent consumption, story and tests.

| Surface / persona | Required information and actions | PAP |
| --- | --- | --- |
| Program discovery / visitor | Program cards distinct from Classes; title, institution, artwork, delivery, duration, availability, recognition and clear Apply/Register action; search/filter through canonical patterns | 02,15 |
| Program profile / visitor | Canonical entity header with banner/thumbnail, institution, audience, learning outcomes, curriculum and pathway, prerequisites, application steps/dates, schedule/location, cost or free, faculty, recognition and FAQ; distinguish unknown from not applicable; show correct action and availability | 02 |
| Program authoring / admin | Create/edit draft, curriculum selection, requirements, admission/participation/completion policy, deployment and publication preview; version impact and validation; no forced complex admissions for open workshop | 01,15 |
| Requirements configuration / admin | Add/reuse typed requirement, stage, applicability, evaluator, evidence source, validity, dependencies, all/any/choose-N, waiver/equivalence permissions; human-readable policy preview; clear invalid dependency feedback; published version immutable | 01,09 |
| Application workspace / applicant | Clear checklist grouped by stage, prefilled authorized evidence, requirements detail, questionnaires, document picker, statement, appointment/assessment links, save draft and resume, errors at correct stage, review and submit; privacy notices; accessible assisted flow | 03,09,10 |
| My Applications / applicant | Durable application status, pending actions and dates, evidence requests and replies, submission/decision history, withdrawal and reapplication when permitted; application receipt not live status | 03,04,05 |
| Admissions workspace / registrar | Scoped queue with status filters, search, deadlines, assignment and exception indicators; real counts; preserve selected row/navigation and empty/error states; no unscoped private data | 04,05 |
| Application review / reviewer | Master-detail evidence checklist, document/assessment review, source/expiry, reason, visible vs private notes, request more information, decision preview/confirm, conditional offer and correction; stale conflict recovery | 04,05,09 |
| Admission offer / applicant | Offer, conditions, due dates, expiry, acceptance/decline, next step; clarify accepting is not Class enrollment; expired/revoked states and alternatives | 05,06 |
| Program placement / registrar/learner | Program enrollment, Class options and availability, waitlist, prerequisite/consent gates, status and next step; reuse existing registration/placement surfaces | 06,15 |
| My Programs / learner | Within My Learning where appropriate, active/completed pathways, next meaningful task, progress by real required elements and distinct application status; multiple concurrent programs | 07,08 |
| Program detail/progress / learner | Curriculum map required/elective groups, status and evidence, prerequisite dependency, approved substitution, milestone/next Class, planned vs completed requirements; completion and recognition history | 07,08,09 |
| Program participants / director | Scoped roster, progress, missing requirements, advising/referral action where authorized, correction and completion review; clear denominators and no sensitive evidence leakage | 07,08 |
| Development plan / advisor and learner (P1) | Career/learning objectives, agreed milestones, actions, advisor appointment and follow-up; permissions | 11 |
| Employer and opportunity / learner/coordinator (P1) | Employer profile/affiliation, opportunity detail, referral consent, status and placement follow-up; no general employer access to learning record | 12 |
| Practical experience / learner/supervisor (P1) | Assigned supervisor, plan, dated hours log, observed competency and evidence, review/correction, verified vs claimed hours; no fabricated professional certification | 13 |
| Alumni follow-up / authorized coordinator (P1) | Voluntary outcomes and source, consent, bounded aggregate view and opt-out | 14 |

### Design requirements

- Program profiles should match the quality of teacher/institution/Class profiles. Reuse standardized RecordHeader/entity-header, artwork, cards, navigation, collection header, lists/tables, forms and status/overlay contracts. Use live text rather than baking titles into artwork. No eyebrows, ad hoc type/color/spacing, purple accents, arbitrary card styles, or bespoke page frames. Public institution branding remains separate.
- Application is a focused, resumable experience, not one enormous generic form. Make next required action prominent; distinguish incomplete, submitted, verified, waived, expired, not applicable and under review with text, not color alone. Use counts only when denominator meaningful; no decorative progress bars. Show stage prerequisites rather than blocking all inputs with a single unexplained disabled button.
- Applicant and reviewer share the same requirement identity/version and evidence status; different permissions and views. Review work should efficiently surface missing/expired evidence, clear decision scope, and confirm consequential actions. Avoid unnecessary navigation and duplicate tabs.
- Program learner experience should complement My Learning rather than introduce competing dashboards. Next action, upcoming work, requirement evidence, courses/Classes and credentials take priority over vanity metrics. Use progressive disclosure for detailed policy.
- Use canonical responsive layout, focus order, keyboard navigation, labels, validation, dialog focus restoration, accessible status announcements and mobile-friendly attachments. Test narrow widths and zoom; no clipped primary action or unlabelled status icon. No fake file uploads, fake live AI, or invented completion state.
- Render loading, empty, errors, conflict/stale refresh, partial/unavailable, saved draft, read-only/denied and correction states as appropriate. Reuse canonical feedback and retry patterns; never display success before confirmed command outcome.
- The agent may make visual composition and route choices consistent with these standards. Capture rationale and rendered evidence; do not seek owner signoff for every routine page.

## 4. Connected reference scenarios

Use the Becomuna brief's shared synthetic fixtures and acceptance IDs. The same applicant must progress from public program detail → draft application → evidence → reviewer request → resubmit → offer → acceptance → enrollment → required/elective Classes → completed program → credential. Use a direct-entry workshop to show admission complexity is not forced on every user. Include contrasting leadership program, an equivalence/waiver, two simultaneous programs, a rolling practical pathway, applicant/dependent/assisted flow and an unrelated actor. Reuse established SHCU identities/fixtures where appropriate and avoid invented schedules or claims on SHCU's public site. P1 adds connected advisor and supervisor paths with employer consent and optional outcome follow-up.

Reference interactions must persist browser-locally through reload and persona switch, using the shared typed reference state/adapter (no isolated per-page pretend success). Respect reference simulation limits: do not implement a competing production eligibility/authorization engine or add real services. Match current canonical SDK shapes; mark real missing contracts with explicit typed gaps, not fake transaction acceptance. Never call a simulation a live business operation. Coordinate owned domain changes in Becomuna; do not ask another agent to implement this assignment's necessary APIs.

## 5. Execution and evidence

1. Establish both exact revisions and PAP mapping; inspect existing pages, components and APIs, then implement genuine gaps in coherent vertical slices. Consume approved main prerequisites; continue independent work through documented blockers.
2. Extend shared primitives only if actual consumer need and existing ownership permit. Use the established page catalog and canonical page exports; migrate all affected consumers and remove superseded implementations. No page duplication to inflate coverage.
3. Add representative stories and browser workflows for each PAP case; demonstrate reload, persona switching, error/retry, version correction and negative/denied states. Validate no state bleed across institutions/persons. Reference tests are experience evidence, not production authorization proof.
4. Render representative pages and complex states on desktop, tablet and mobile, light/dark, keyboard/zoom where applicable. Review actual rendered quality and semantic structure; run component, package, docs and browser checks and compare exact revisions. No budget/threshold weakening.
5. Promote exact approved Brentwood artifact under existing release rules; implement/verify consuming Becomuna screens against generated SDK and real scoped persistence as part of same assignment. Do not mark production complete while the UI is simulated or package pin stale.
6. Use the common PAP acceptance mapping, existing page catalog, capability/scenario records and dated development logs. Record both main SHAs, package version/pin, route/SDK mapping, test results, screenshots and blockers, independent reviewer findings and integration disposition. Do not maintain a second acceptance register.
7. Complete P0 plus regression PAP-15 before dependent P1. Main-first integration, independent review and approval remain mandatory. The same implementing owner may not independently accept their own work. Retire this intake with its Becomuna companion only after coordinated acceptance.

## 6. Definition of done

The reference and real application provide connected, high-quality program experiences for every authorized PAP case, with verified persisted transactions in Becomuna and explicitly separated reference simulation. Existing SHCU noncredit and general SIS/LMS workflows remain intact; no obsolete duplicate UI, noncanonical tokens or new platform architecture. An agent report or screenshots alone do not meet acceptance. Record and continue through genuine blockers; report what is not implemented, integrated, accepted or deployed.
