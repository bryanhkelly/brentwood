# Dashboard experience standard

## Historical baseline and authority

CAN OS at `db9c2de072b98ddb6bbfaca253315a269e6c01f3` (November 20, 2026) is the minimum experience baseline, including shared home greeting, hero, shortcuts, daily priorities, schedule, announcements and role-specific work. Brentwood owns presentation; the reference app assembles fictional projections; Becomuna owns authorization, business rules, persistence and APIs. Never override Brentwood in consumers.

## Three archetypes

| Archetype                  | Primary job                                          | Audience                                                                   |
| -------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| Personal workspace         | Resume, act, plan, see progress and community        | Learner, guardian, teacher                                                 |
| Operational command center | Prioritize work, exceptions, readiness and decisions | Registrar, facilitator, site and organization leaders, platform operations |
| Executive intelligence     | Explore outcomes, trends, geography and funding      | Network and organization executives                                        |

Home answers what requires attention, what is scheduled, where work was left, how progress is going and what is happening in the community. Reports answer comparative and historical questions. Reuse the analytics-owned executive components; do not duplicate them.

## Canonical composition

Use PageFrame, PageHeader dashboard appearance, DashboardLayout, DashboardShortcut, DashboardPanel, DashboardTaskQueue, DashboardResumeActivity, DashboardProgress, DashboardPreviewList, MonthCalendar compact density, DashboardTimeline and RotatingDashboardBanner. Greeting and editorial highlights are separate. A future approved wallpaper belongs to the design system, not consumer CSS. Keep one implementation per capability and use semantic tokens; no local className/style overrides. Use a bounded contextual rail, reading order on narrow screens and keyboard-operable controls. Role home pages use `PageFrame width="dashboard"`. DashboardLayout adapts shortcuts and the rail to allocated width; resume activity belongs in the primary column when schedule context should appear alongside it. Rotation must pause for focus, hover and reduced motion. Include only relevant, authorized actions; unknown data is not zero. Calendar arithmetic, date labels, action ranking and data projections are caller-owned.

## Role content and personalization

Learners: resume, assigned work, released results, schedule, community and credentials where applicable. Guardians: represented learner selection, released information, attendance, enrollment and conferences. Instructors: next session, grading, missing work, participation, follow-ups and conferences. Independent educators: practice, offerings, opportunity and earnings. Facilitators: assigned session, room and attendance; never infer grading authority. Registrars: admissions, enrollment, exceptions, records. Site and organization leaders: program readiness, staffing, operational work, enrollment and impact. Network: geography, partnerships, funding and outcomes. Platform: account and operational governance.

Progressive personalization: role, scope, individual activity, optional pinned preferences, then authorized recommendations. Do not require a widget editor for parity. Credit and noncredit share native Class, with different authorized measures.

## Acceptance

Use the same canonical page in Storybook and reference; populate realistic shared fictional state, not unrelated samples. Preserve contextual links and state across roles. Verify desktop, tablet and mobile, accessible names, focus and keyboard, empty/loading/error states, reduced motion, visual PNGs and complete role journeys. Record separate source, build, browser, visual and integration evidence. Passing component tests or a sparse demo does not establish Level 0. Reference remains static, with no live API. Prioritize restoring historical capability before optional enrichment.
