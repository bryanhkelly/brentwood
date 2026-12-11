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

Use PageFrame, PageHeader dashboard appearance, DashboardLayout, DashboardShortcut, DashboardPanel, DashboardTaskQueue, DashboardResumeActivity, DashboardProgress, DashboardPreviewList, MonthCalendar compact density, DashboardTimeline and RotatingDashboardBanner. Greeting and editorial campaign content remain semantically distinct within the shared home hero. Approved wallpaper belongs to the design system, not consumer CSS. Keep one implementation per capability and use semantic tokens; no local className/style overrides. Use a bounded contextual rail, reading order on narrow screens and keyboard-operable controls. Role home pages use `PageFrame width="dashboard"`. DashboardLayout adapts shortcuts and the rail to allocated width; resume activity belongs in the primary column when schedule context should appear alongside it. Rotation must pause for focus, hover and reduced motion. Include only relevant, authorized actions; unknown data is not zero. Calendar arithmetic, date labels, action ranking and data projections are caller-owned.

## Role content and personalization

Learners: resume, assigned work, released results, schedule, community and credentials where applicable. Guardians: represented learner selection, released information, attendance, enrollment and conferences. Instructors: next session, grading, missing work, participation, follow-ups and conferences. Independent educators: practice, offerings, opportunity and earnings. Facilitators: assigned session, room and attendance; never infer grading authority. Registrars: admissions, enrollment, exceptions, records. Site and organization leaders: program readiness, staffing, operational work, enrollment and impact. Network: geography, partnerships, funding and outcomes. Platform: account and operational governance.

Progressive personalization: role, scope, individual activity, optional pinned preferences, then authorized recommendations. Do not require a widget editor for parity. Credit and noncredit share native Class, with different authorized measures.

## Universal home hero and editorial channel

Every authenticated home, including personal, operational and executive roles, must provide the shared dashboard hero. This includes adult learners, independent educators, facilitators, registrars, site and organization leaders, network executives and platform administrators. Functional workspaces and detailed reports do not require a hero. Recover the historical CAN OS photographic composition and evergreen mountain wallpaper, with a stable personalized greeting and date, serif headline, semantic contrast scrim and responsive shortcut placement. Use an approved asset bundled by Brentwood; no consumer styling or hotlinking. User preferences may reduce or disable decorative media and automatic rotation without removing access to the information.

The hero is an owned editorial communications placement, not a separate notification inbox or ad network. Campaigns can replace the evergreen background and provide a short headline, supporting text, explicit action, publisher attribution and optional approved media; the greeting remains stable. Example programming includes Black History Month, holidays, cultural and community observances, learning opportunities, featured faculty, registration and platform announcements. Display the evergreen treatment when there is no eligible publication. Editorial content must not conceal urgent operational or safeguarding notices.

Reuse the existing campaign authoring, approval and publication domain; add a dashboard placement alongside other channels rather than inventing a second campaign manager. The existing email campaign delivery snapshot is not proof of an active dashboard placement. Platform, network, organization and site publishers have explicitly delegated scopes. An authorized projection includes publication and version identifiers, placement, audience and workspace scope, effective start and end with timezone, priority, locale, media rights and alternative text, approved destination, attribution and preference policy. Selection, scheduling, approval, conflict resolution and eligibility are owned by Becomuna. Show only approved, currently effective publications relevant to the active context. Do not infer a person's race, religion or other sensitive attributes for targeting. Support previews, expiry, withdrawal, audit history, and aggregate impression and action measurement without exposing individual learner behavior to sponsors. Label sponsorship and provide age-appropriate editorial review; no behavioral ad targeting.

Extend the existing dashboard header and rotating banner presentation rather than introduce a parallel carousel. Maintain accessible text and actions independently of the background image; preserve keyboard focus, manual navigation, pause, reduced-motion behavior and high-contrast fallbacks. Avoid forced modal interruptions. A campaign can be represented in the notification center separately when it warrants a notification; viewing the hero is not acknowledgement, receipt or consent. Keep required notices available even when promotional content is disabled.

## Marketplace marketing and discovery

Home is an editorial distribution channel for the learning marketplace. Reuse the shared rotating hero and existing campaign domain. The reference spotlight promotes a real public fixture destination with publisher attribution and an explicit action; it is not paid advertising, an inferred personal recommendation or an enrollment grant. Use approved artwork when supplied, honor editorial and decorative media preferences, and keep the stable greeting, tasks, schedule and resume activity independent. Registered learners should not be solicited for the same class in the featured learning slot. Nonlearner workspaces can view a public spotlight without changing persona or acquiring registration authority.

Discovery is the browse and comparison experience; My Learning is participation and achievement. Retain collections, meaningful recommendation reasons, search, provider, site and delivery-format filters, result counts and recovery. Keep the full available public catalog discoverable even if a learner already has a placement; distinguish existing registration from discovery. The reference inventory is fictional; Becomuna owns approved offers, payment, access, campaign eligibility, dates, analytics and publication. Do not create a separate campaign engine, infer sensitive attributes or imply that an internal spotlight is a paid placement.

## Universal scoped Reporting & Intelligence

Every authenticated role receives a consistent Reporting & Intelligence destination within its own workspace, plus a small actionable summary on Home. A role switch changes the authorized reporting scope; it must not switch a learner or guardian into an executive persona or expose a broader data set. The same analytics primitives and evidence contract govern all levels. Provide period, scope, freshness, definitions, exact values and permitted drilldowns; detailed reporting supports appropriate filters and exports. Personal progress and operational counts are not automatically comparable institutional outcomes.

| Audience               | Intelligence scope and examples                                             |
| ---------------------- | --------------------------------------------------------------------------- |
| Learner (credit)       | Own released grades, attendance, assignment timeliness, progress, credits   |
| Learner (noncredit)    | Own participation, skills, milestones, completion and credentials           |
| Guardian               | Authorized represented learners; released progress, attendance and records  |
| Instructor             | Assigned classes; grading backlog, participation and learning outcomes      |
| Independent educator   | Own practice; offerings, registrations, retention, earnings and settlements |
| Room facilitator       | Assigned sessions and rooms; readiness, attendance capture and exceptions   |
| Registrar              | Authorized enrollment funnel, capacity, waitlists and record completeness   |
| Site leader            | Site delivery, enrollment, attendance, staffing and program outcomes        |
| Organization leader    | Authorized multi-site performance, resources and outcomes                   |
| Network executive      | Authorized geography, funding, reach, partnerships and community impact     |
| Platform administrator | Authorized reliability, account operations, governance and service health   |

Use the [analytics presentation contract](../ANALYTICS-CONTRACT.md) and existing reporting page families. Extend presentation contracts in coordination with the intelligence workstream. Becomuna owns measure computation, row-level authorization, aggregation, suppression, provenance and export permissions. Show missing data as unavailable, never zero; no unauthorized comparisons, learner rankings, or predicted risk labels inferred from sparse observations. Distinguish guardian representation, instructional assignment, delegated operations, executive aggregation and platform administration: none grants unrestricted access to personal records. Reference fixtures must derive personal and institutional views from consistent fictional records and distinguish simulation from actual evidence.

Acceptance includes every authenticated persona having both an editorial home hero and a scoped reporting destination; campaign preview, schedule, expiry, opt-out and role/organization-switch scenarios; and cross-role reporting isolation, measure consistency, authorized drilldown and appropriate empty/loading/error states. Source implementation, browser verification and visual approval are separate gates.

## Acceptance

Use the same canonical page in Storybook and reference; populate realistic shared fictional state, not unrelated samples. Preserve contextual links and state across roles. Verify desktop, tablet and mobile, accessible names, focus and keyboard, empty/loading/error states, reduced motion, visual PNGs and complete role journeys. Record separate source, build, browser, visual and integration evidence. Passing component tests or a sparse demo does not establish Level 0. Reference remains static, with no live API. Prioritize restoring historical capability before optional enrichment.

## System-wide visual consistency

Use the primary 75/25 dashboard composition unless the role has a documented need for a wider contextual rail. Keep actionable task previews first in the rail, then a chronological agenda of scheduled commitments and due work on personal learner homes. Do not show a monthly calendar on learner homes; the dedicated Calendar page retains date planning. Other role homes may retain their compact calendar until their agenda is reconciled. Personal commitments and discovery opportunities remain distinct. The full and compact calendars use the same owner-projected events, dates, source semantics and contextual record links; compact views are not independent calendars.

Use the same EntityCard family for home, discovery, records and other contextual previews. Rich cards in narrow rails use compact density; do not create alternate card chrome. Use a whole-card link and trailing chevron for a single navigation destination, and separate accessible icon commands when the card has independent actions. Use one primary blue action per action region at the lower right. Put neutral secondary commands before it, keep navigation neutral, and use shared form/dialog/step and card footer geometry. Toolbar commands are neutral; the primary command belongs in its action footer. Preserve accessible focus and reading order when the row wraps.

Major home blocks use a consistent 12px (0.75rem) dashboard gutter: hero-to-workspace, primary/rail separation, and vertical spacing between primary and rail panels, including direct top-level Stack groups. Hidden elements must not create phantom gaps. Card content padding, typography, controls and internal content spacing remain independent of dashboard gutters.

All PageFrame widths use 16px top and inline padding on tablet/desktop, 12px on mobile. Major dashboard groups and the shared RecordLayout use 12px region gaps. Content width, reading alignment and card/panel interiors remain independent of the outer gutter.

The universal editorial hero has a content-driven height with a 176px minimum on tablet/desktop, 20px vertical padding (16px mobile), and a responsive 32–48px serif greeting. It may grow for longer localized copy, campaign actions or text scaling; never clamp or hide editorial information. The functional resume/next-session hero is independent of the editorial banner. Its content and contextual information form one shared composition, stacking below 42rem of allocated hero width (not viewport width) and using a two-thirds/one-third split above that threshold, with a readable minimum context width. Use one logical divider between regions, compact spacing when stacked and full-width primary content when there is no context. Dashboard shortcuts use readable 14px titles with wrapping and a restrained trailing navigation affordance.

### Owner direction: non-promotional home banner

The reference home hero is a personal greeting and optional wallpaper, not a marketing surface. Do not mount featured class or campaign banners in the greeting. Discovery, editorial scheduling and campaign administration remain separate capabilities.

### Owner direction: action-first learner homes (2026-12-11)

Use the canonical LearnerDashboardPage, LearnerResumeHero, ActivityHeroFrame, EnrolledClassCard, DashboardTaskQueue and DashboardTimeline. The next activity title is primary; class and instructor are context. Use existing class artwork and a specific authorized action where available. Show remaining activities or meaningful state instead of routine progress bars on learner homes and active class cards. Keep detailed progress measures in learning records and substantive program or credential journeys. Show other active classes before achievements; keep discovery separate. Use no consumer styling overrides. Selection, ordering and permission decisions are caller-owned. Full verification is deferred by owner direction until Becomuna integration; existing checks are not removed or weakened.

### Owner direction: compact Now / Up next / Agenda (2026-12-11)

Learner home uses one canonical DashboardLayout focus row spanning the full dashboard width: at wide allocated widths, current activity receives 50%, next learning 25%, and agenda 25% of the track space. All three panels stretch to the tallest natural content height without fixed card heights or filler content. At intermediate widths Now and Up next share a row and Agenda spans the following row; narrow layouts and the stacked preference use natural-height single-column flow. Other home sections begin below the focus row. The current activity consumes the same authorized coverImageSrc and coverImageFit as its class header, not a separately selected dashboard image. If no cover exists, retain the existing identity or text fallback. Up next is a compact RecordList/RecordRow preview of up to three other enrolled classes, not a large card collection. Preserve all-class navigation and the no-current-activity state. The shared resume hero uses section typography, tighter spacing and no oversized generic artwork placeholder. No reference-only styling.
