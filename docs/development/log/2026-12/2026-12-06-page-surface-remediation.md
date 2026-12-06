# Page consolidation and duplication remediation — 2026-12-06

Owner decision: preserve the original 00–09 Storybook architecture and consolidate presentation, not rebuild the component library. This branch (PR 27) preserves all 69 inventory identities and route/legacy crosswalks, now classified by intended surface. Classification is a review decision, not evidence of actual API support or cutover. page: 41; page-family: 11; dedicated: 10; contextual: 7.

## Decisions

| Experience                                 | Disposition                                                                                                                                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Messages                                   | Retain one global page; inbox and reading states; existing MessageComposer in drawer.                                                                                                                         |
| Class discussion                           | Remove private-message mode from Class discussion; embed one academic DiscussionPanel using existing thread and composer in learner/instructor Class.                                                         |
| Study group discussion                     | Reuse DiscussionPanel in existing study group record; visitor restriction preserved.                                                                                                                          |
| Announcement editor and list               | Remove standalone generic compose/queue wrappers; reuse AnnouncementFields and DirectoryTable in existing site record; campaign integration is separately scoped.                                             |
| Moderation                                 | Rehouse topic-level lock within staff Class. Unverified generic reported-post queue is not a production page. Retain authorization and hide/reply commands in route adapters; no fabricated central workflow. |
| Attendance, gradebook, roster, submissions | Existing staff Class tabs retained; daily attendance and scoring remain real cross-record or dedicated experiences.                                                                                           |
| Calendar                                   | One CalendarPage with month/week/agenda states.                                                                                                                                                               |
| Profiles                                   | Retain shared record identity and distinct owner record pages.                                                                                                                                                |

Removed the two branch-only page wrappers and corresponding freeze declarations; preserved reusable underlying controls. Added the embedded discussion composite and sample interaction stories. No physical source directory reorganization. Existing production shells remain intact. A Storybook-only review shell applies to the explicitly enumerated previously bare promoted page stories; production Becomuna must supply its own actual context and route adapters.

## Inventory review

| Catalog identity                 | Surface     | Context                                                                          |
| -------------------------------- | ----------- | -------------------------------------------------------------------------------- |
| learner.class                    | page        | Full product experience; verify actual authorized route and navigation.          |
| learner.dashboard                | page        | Full product experience; verify actual authorized route and navigation.          |
| learner.my-learning              | page        | Full product experience; verify actual authorized route and navigation.          |
| learner.work                     | page-family | Distinct route or view states; reuse shared compositions and record context.     |
| learner.records                  | page-family | Distinct route or view states; reuse shared compositions and record context.     |
| learner.classroom-connect        | dedicated   | Separate task or presentation experience; shell policy depends on entry context. |
| guardian.dashboard               | page        | Full product experience; verify actual authorized route and navigation.          |
| guardian.study-groups            | contextual  | guardian.dashboard                                                               |
| instruction.dashboard            | page        | Full product experience; verify actual authorized route and navigation.          |
| instruction.class                | page        | Full product experience; verify actual authorized route and navigation.          |
| instruction.session              | dedicated   | Separate task or presentation experience; shell policy depends on entry context. |
| instruction.display              | dedicated   | Separate task or presentation experience; shell policy depends on entry context. |
| instruction.scoring              | dedicated   | Separate task or presentation experience; shell policy depends on entry context. |
| instruction.attendance           | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.registrar         | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.site-dashboard    | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.programs          | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.catalog           | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.curriculum        | dedicated   | Separate task or presentation experience; shell policy depends on entry context. |
| administration.deployments       | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.deployment-detail | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.classes           | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.class-record      | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.enrollments       | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.completion        | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.organizations     | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.organization      | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.people            | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.relationships     | contextual  | administration.organization                                                      |
| administration.classification    | contextual  | administration.organization                                                      |
| administration.settings          | contextual  | administration.organization                                                      |
| administration.accounts          | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.launch            | dedicated   | Separate task or presentation experience; shell policy depends on entry context. |
| administration.website-editor    | contextual  | administration.launch                                                            |
| administration.surveys           | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.campaigns         | page-family | Distinct route or view states; reuse shared compositions and record context.     |
| administration.student-services  | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.safeguarding      | page-family | Distinct route or view states; reuse shared compositions and record context.     |
| shared.student-care              | contextual  | learner.class                                                                    |
| shared.dashboard                 | contextual  | learner.dashboard                                                                |
| shared.calendar                  | page-family | Distinct route or view states; reuse shared compositions and record context.     |
| shared.notifications             | page        | Full product experience; verify actual authorized route and navigation.          |
| shared.messages                  | page        | Full product experience; verify actual authorized route and navigation.          |
| shared.profile                   | page        | Full product experience; verify actual authorized route and navigation.          |
| shared.person-profile            | page        | Full product experience; verify actual authorized route and navigation.          |
| shared.activity                  | page        | Full product experience; verify actual authorized route and navigation.          |
| shared.conferences               | page        | Full product experience; verify actual authorized route and navigation.          |
| shared.discovery                 | page-family | Distinct route or view states; reuse shared compositions and record context.     |
| shared.registration              | dedicated   | Separate task or presentation experience; shell policy depends on entry context. |
| shared.survey-response           | dedicated   | Separate task or presentation experience; shell policy depends on entry context. |
| shared.assistant                 | page        | Full product experience; verify actual authorized route and navigation.          |
| shared.account                   | dedicated   | Separate task or presentation experience; shell policy depends on entry context. |
| shared.not-found                 | dedicated   | Separate task or presentation experience; shell policy depends on entry context. |
| commerce.services                | page        | Full product experience; verify actual authorized route and navigation.          |
| commerce.funding                 | page        | Full product experience; verify actual authorized route and navigation.          |
| commerce.purchasing              | page        | Full product experience; verify actual authorized route and navigation.          |
| commerce.billing                 | page-family | Distinct route or view states; reuse shared compositions and record context.     |
| intelligence.intelligence        | page-family | Distinct route or view states; reuse shared compositions and record context.     |
| intelligence.reports             | page-family | Distinct route or view states; reuse shared compositions and record context.     |
| shared.study-groups              | page-family | Distinct route or view states; reuse shared compositions and record context.     |
| administration.field-trips       | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.school-years      | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.go-links          | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.interest-events   | page-family | Distinct route or view states; reuse shared compositions and record context.     |
| administration.enrichment        | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.workflow          | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.site-profile      | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.program-profile   | page        | Full product experience; verify actual authorized route and navigation.          |
| administration.course-profile    | page        | Full product experience; verify actual authorized route and navigation.          |

## Outstanding

No cutover to Becomuna in this work. Confirm actual application consumer compatibility, permissions, persistence, package budgets, broader regression and visual acceptance before merge. This classification audit is not a full implementation or route-consumer audit of every candidate.
