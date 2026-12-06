# Product page standard

## Authority and ownership

CAN OS supplies retained functional intent; Brentwood owns the fixed product presentation and reusable page compositions; Becomuna owns routes, authorization, API/SDK integration, business rules, evidence and persistence. Reconcile actual source before adding pages. Public partner branding stays outside the authenticated design system. Preserve native Class and shared credit/noncredit architecture. No extra design system, runtime page engine or local visual overrides.

## Composition and generation

Use existing archetypes and components. Promote proven compositions to typed React exports with caller-provided view data, capability decisions, action callbacks and interaction states. Storybook and Becomuna must consume the same page export. Keep route adapters and synchronization outside Brentwood. Pages receive only authorized projections and do not infer completion or access. Build-time generation is allowed for standard pages; generated pages follow the same review and type contract as engineered pages. Do not introduce a new runtime framework. Class details and instructor context precede media. Extend InstructionalMedia rather than inventing a competing player.

## Acceptance

Each page needs a catalog identity, evidence of source coverage, typed data/action contract, realistic fictional stories for applicable delivery/role/state variants, keyboard and responsive behavior, visual capture, accessibility and package consumption. Confirm actual APIs and permitted actions before marking integration-ready. Preserve existing story identifiers and regression coverage. Follow AGENTS.md export governance, freeze controls and analytics ownership. Record implementation, visual review, package release, application integration and business verification separately. No production acceptance from mock data or a rendered screenshot alone.

## Enterprise directories

Use a recognizable primary identity, not raw technical identifiers: an Avatar with caller-authorized photo or initials, clear name and optional secondary identifier. Show business-relevant role, scope and explicitly supplied status; never collapse person, account and role assignment authority into one inferred status. Use a trailing row-specific OverflowMenu for secondary actions and preserve explicit selection, sorting, filters and bulk commands. Existing inline actions remain available for compatibility where justified. Menus must be keyboard operable, escape-dismissable, independently permission-gated and usable inside scrollable tables. Use the same canonical directory composition across people, staff, learners and other applicable records. Keep owner-supplied data, authorization and mutations outside the page.

## Directory family and learner collection

Standard product directories use fixed domain columns, readable identity, caller-projected display labels and optional permitted open actions, with the shared DirectoryPage and DirectoryTable. Prefer this composition over repeating a custom table. Preserve cursor and authorization semantics; never require a total count or expose a raw identifier as a substitute for a verified display name. Learner class collections use a card grid with delivery, dates, supplied lifecycle and optional authoritative progress. Missing progress is not zero. Preserve credit/noncredit in one class collection.

## Person and professional profiles

Use one PersonProfilePage composition for all authorized person identities. Show a real owner-supplied photo when available, otherwise initials, with name, role or context, readable biography and explicitly authorized connections. Person identity, account security, relationships, professional background, qualifications and published faculty biographies remain separate projections. Do not show hidden fields merely because a role is selected; omit unauthorized tabs and commands entirely. Professional edits create private versions; publication and consent require independent actions and verified state. Keep the account access and security pages separate. For launch faculty and class instructor views reuse the authorized published professional snapshot, not an unsaved draft.

## Administrative records

Use the shared record header, overview facts, controlled content tabs and named related collections for organization, deployment and native Class records. A missing collection is not an authorized empty result. Preserve read and command permissions per collection and per row; caller-owned pagination, pending states and related actions remain independent. Use recognizable names, avatars for people and authorized record navigation. Do not infer publication, placement, attendance, credentials or access from a displayed record. Lifecycle forms and credential commands require their own complete contracts and verification.

## Competitive experience and information completeness

A promoted reference story is not a best-in-class page merely because it renders, passes interaction tests or uses canonical components. Review actual mature SIS, LMS and enterprise software workflows before implementing or accepting each page family. Borrow interaction and information architecture, not branding or competing libraries.

Reference authorities for this review (reviewed 2026-12-06):
- [Infinite Campus Student Profile](https://kb.infinitecampus.com/help/profile), [Teaching Center](https://kb.infinitecampus.com/help/teaching-center), [Advisory](https://kb.infinitecampus.com/help/advisory-campus-instruction) and [Early Warning](https://kb.infinitecampus.com/help/early-warning): cross-domain learner context, intervention workflows, academic/attendance evidence, and restricted tool rights.
- [PowerSchool Teacher](https://ps.powerschool-docs.com/pssis-teacher/latest/get-started), [Student Profile](https://ps.powerschool-docs.com/pssis-admin/latest/student-profile) and [Dashboards](https://ps.powerschool-docs.com/pssis-admin/latest/dashboards): daily instructional operations, student records, sortable and filterable attendance views.
- [Canvas Instructor Guide](https://community.instructure.com/en/instructure/kb/canvas-lms-instructor-guide), [Course Analytics](https://community.instructure.com/en/instructure/kb/articles/662739-what-is-course-analytics) and [Student Context Cards](https://community.instructure.com/en/instructure/kb/articles/660965-unknown): learning workflow, assessment, participation, submission exceptions, contextual drill-down.
- [Moodle Dashboard](https://docs.moodle.org/502/en/Dashboard) and [Schoology parent accounts](https://uc.powerschool-docs.com/en/schoology/latest/manage-parent-accounts-overview): deadlines, course overview, calendar and authorized family visibility.
- [Blackbaud Academics](https://webfiles-sc1.blackbaud.com/files/support/helpfiles/education/teachers/content/sis.html): integrated academic and learning management.

### Role workspace requirements

The following are target capability coverage, not permission grants or statements that every projection already exists. Where a capability is relevant and authorized, put its actionable summary on the landing page, with a direct path to the record, queue or detailed analysis. Do not dump every detail onto the landing page. Define data freshness, period, population and denominator, independent loading/error/empty/unavailable states, and meaningful drill-down.

| Experience | Expected coverage |
| --- | --- |
| Learner home | Next action and schedule; active and upcoming Classes; progress and prerequisites; due/late assignments; released feedback and grades where applicable; attendance; resources, messages, achievements and credentials; credit/noncredit appropriate records. |
| Guardian home | Authorized dependent switcher and family overview; upcoming and missing work; released academic results and attendance; enrollment and consent actions; teacher communication and meetings; calendar and payment obligations only where authorized. |
| Teaching home | Assigned Classes and session schedule; attendance capture exceptions; grading/review queue by age and Class; missing work and participation evidence; learner support follow-up; Class performance and authorized learner context; quick links to roster, gradebook, curriculum, communications and professional profile. |
| Facilitator home | Assigned rooms and sessions; roster and check-in; readiness and equipment; delivery/connection status; attendance record coverage; unresolved operational tasks and escalation; no teacher-only scoring actions without separate grant. |
| Registrar | Admissions pipeline and document exceptions; enrollment, transfers, waitlists and capacity; academic student records, terms, placements, grades, credits, transcripts and graduation where applicable; guardian authority/consent issues and records requiring correction. |
| Site leader | Enrollment and capacity; daily schedule, staffing/room coverage and session delivery; attendance and evidence completeness; readiness and launch status; outcomes, support queues and financial/funding summaries where supported and permitted. |
| Student/learner 360 | Identity and authorized relationships; enrollment history and schedule; assignments and released grades; participation, attendance and learning progress; official academic records and credentials where applicable; authorized intervention/support timeline and communication. Health, safeguarding and restricted records remain purpose-bound and separately gated; do not reveal existence without permission. |
| Instructor 360 | Photo, biography, expertise, qualifications and authorized assignments; teaching schedule, scoped performance/evidence and professional development; private version and published faculty snapshot separated. |
| Class administration / instruction | Roster, session schedule, curriculum/version, instructional media, staff, registration, capacity, assignments, gradebook, attendance, discussions, resources, progress, outcomes and credential paths appropriate to the delivery and participation model. |

### Product quality gate

For each catalog page: review source references and relevant competitor workflows; document a field/action-level coverage matrix against retained CAN OS capability and current Becomuna API/SDK; distinguish available, projection-needed, missing capability, intentionally excluded and restricted. Link evidence to the single canonical inventory, not a competing backlog. No new API may be invented in Brentwood, and no sensitive or unverified facts may be inferred.

Use compact, useful landing-page summaries with contextual navigation, tables or cards chosen for the task, accessible density and responsive prioritization. A banner or next-session hero must not dominate an operational screen at the expense of the day's workload. Use the existing compact mode, semantic tokens and native controls; do not add visual overrides or arbitrary chart decoration. Prefer sortable exception queues, explicit period/scope controls, useful status labels, role-specific shortcuts, and identity context cards leading to full records. Missing information is not zero. Distinguish recorded attendance from attendance coverage, released grades from draft grades, learner activity from verified learning evidence, and operational indicators from predictive risk. No unvalidated risk scoring or implicit behavioral judgment.

Test realistic populated stories (multiple Classes, sessions, learners and competing actions), sparse pilot stories, completed and empty states, and permission/partial/error cases. Exercise drill-down and keyboard behavior. Capture the actual exported component at desktop, tablet and mobile widths; review information density and role-appropriate usefulness. Preserve current CI gates and package budgets. An implementation candidate must not be promoted to accepted merely for passing unit or browser tests. Revisit the already promoted pages before bulk generation; quality and coverage precede page count.

## Existing CAN OS experience parity

The historical CAN OS application and the earlier [CAN OS demo](https://can-os-demo.netlify.app/) are mandatory experience references, not simply route inventories. Inspect the actual source composition, populated page, navigation, detail views, actions, role variants and empty/error behavior before replacing an experience. Preserve the strongest existing interaction and information design; then improve it against the external SIS/LMS benchmarks. A page with reduced authorized information or lost workflows is not accepted solely because it consumes Brentwood components.

Use the existing product catalog as the page inventory and the active template work specification to track remediation. Compare the previous page's fields, visual hierarchy, summaries, detailed sections, actions and navigation with the replacement. Classify each difference as retained, improved, intentionally excluded with rationale, or unresolved. Demo metrics, ratings, predictive risk labels and reputational signals are examples of presentation, not verified production facts. Expose them only when supported by a real, permitted projection and defined meaning; otherwise record a capability gap and omit the display. Preserve distinct public faculty snapshots, private professional profiles and authorized staff/learner records.

## Entity-first record and profile header

All identifiable entity detail pages use the same canonical RecordHeader: a prominent leading identity image, entity type, title, short contextual subtitle, explicit status, optional compact metadata and caller-authorized actions. Person identities use a circular portrait; organizations use square logo marks; sites use a square facility image; program, course, Class and deployment identities use square artwork. Fallbacks are initials for people and semantic product icons for other entities. Images are supplied by the owner; do not infer photo or logo availability, add external network image dependencies, or expose private assets. Preserve one h1 and a semantic named action group. At narrow widths wrap actions below the identity, and maintain reading order in RTL.

Show authorized key measures immediately after the identity in the shared optional summary grid, followed by existing section navigation and overview, related records, activity, and other domain-specific content. Keep real operational data, action availability and permissions in the route adapter. Use the compact text-only PageHeader for lists, dashboards, forms and unidentified states. Never create a parallel ProfileHeader; extend RecordHeader and Avatar and reuse their identity contract across directories, detail pages and learner Class. Decorative cover banners are not required and must not displace useful information. Existing record consumers with leading content remain supported. Capture representative image, no-image, error/fallback, small-screen and RTL variants.
