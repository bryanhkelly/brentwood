# Page templates and flagship reference

Depends on PAGE-INVENTORY acceptance. Implement typed reusable templates using existing archetypes; prove reuse with actual representative pages. Engineer the learner Class first using Brentwood InstructionalMedia, legacy native Class/recorded learning sources and Becomuna contracts. Verify live, recorded, synchronized, independent and in-person variants; details above video. Do not duplicate business logic or add a runtime renderer. Add actual exported page components and fictional stories, update export freeze deliberately, preserve package budgets, and record actual verification before bulk generation. Work on v1/page-consolidation only.

## Competitive quality remediation

Apply the competitive experience and information completeness gate in [PRODUCT-PAGE-STANDARD.md](../../engineering/PRODUCT-PAGE-STANDARD.md) to existing candidates before bulk generation. Start with teaching/facilitation, learner/guardian home, registrar and learner 360. Recover the full authorized SIS/LMS workflows and test representative high-volume and pilot variants. Create a source-bound field/action coverage map in the canonical catalog or linked page contract; record projection gaps and ownership. Preserve page status as implementation-candidate pending visual and functional acceptance. Resolve component dependency and package budget failures without weakening gates.

### Required internal reference review

Review source at CAN OS main `e8a513cded5e3140551f92e2ef464444b49f3324` and the earlier Netlify demo before each affected page is accepted. The following inspected examples are starting points, not an exhaustive audit:

| Page family | CAN OS source / earlier demo | Retain or improve |
| --- | --- | --- |
| Teaching home | [TeacherHome.tsx](https://github.com/bryanhkelly/can-os/blob/e8a513cded5e3140551f92e2ef464444b49f3324/src/components/home/TeacherHome.tsx) | Assigned Classes, active enrollments, submitted work, overdue/returned work, messages, calendar, study groups, per-Class panels. |
| Guardian home | [GuardianHome.tsx](https://github.com/bryanhkelly/can-os/blob/e8a513cded5e3140551f92e2ef464444b49f3324/src/components/home/GuardianHome.tsx) | All-child and selected-child views, admissions/offers, schoolwork, Class additions/consent, community learning, family inbox and calendar. |
| Student 360 | [Staff student record](https://github.com/bryanhkelly/can-os/blob/e8a513cded5e3140551f92e2ef464444b49f3324/src/routes/staff.students.$personId.tsx), [demo student](https://can-os-demo.netlify.app/students/caleb-rhodes) | Missing work, absences, active Classes, academic activity, open actions, support referrals, relationships, teaching team, record summary and authorized messaging/scheduling. |
| Teacher portfolio | [Professional background](https://github.com/bryanhkelly/can-os/blob/e8a513cded5e3140551f92e2ef464444b49f3324/src/components/profiles/TeacherProfessionalProfile.tsx), [demo teacher](https://can-os-demo.netlify.app/teachers/aris-thorne), [demo directory](https://can-os-demo.netlify.app/teachers) | Professional bio, subject tags, experience, courses, learner and lesson metrics, review and availability presentation if supported, meeting navigation. |
| Class | [Demo Logic II](https://can-os-demo.netlify.app/learning/logic-ii), [demo class list](https://can-os-demo.netlify.app/learning) | Teaching team, delivery cadence, enrollment, progress, due work, resource review, next actions, learner context appropriate to role. |
| Assessment | [Demo assessments](https://can-os-demo.netlify.app/assessments) | Due dates, submission/review counts, assessment types, release status, score summary when defined, review progress. |
| Communications | [Demo communication](https://can-os-demo.netlify.app/communication) | Action-required queue, unread/reply state, linked person/Class/record context, next action, meeting workflow. |
| Site/executive | [Demo sites](https://can-os-demo.netlify.app/church-sites), [demo home](https://can-os-demo.netlify.app/) | Site-level operational measures, ownership, unresolved tasks, regional and network comparisons with validated measures. |

Evidence from demo text was retrieved 2026-12-06. Live visual comparison still requires browser captures. The demo includes illustrative data and speculative indicators: do not copy those into business logic. For each row reconcile actual Becomuna API/SDK fields and permissions before integration. Existing candidates remain unaccepted until this work is complete.

Consolidate every entity-centric page on the shared RecordHeader identity and summary contract (person, organization, site, program, course, Class, deployment and applicable records). Review visual hierarchy, actual image and fallback behavior, accessibility and action placement before adding pages. Do not introduce an additional header implementation. Site and program detail routes not yet promoted must use this same pattern.
