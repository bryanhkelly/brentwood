# V7 product capability comparison

Source: [CAN OS main e8a513c](https://github.com/bryanhkelly/can-os/tree/e8a513cded5e3140551f92e2ef464444b49f3324), read-only. Baseline registry: [v61-registry.json](https://github.com/bryanhkelly/can-os/blob/e8a513cded5e3140551f92e2ef464444b49f3324/docs/design-coverage/v61-registry.json) and [layout-catalog.md](https://github.com/bryanhkelly/can-os/blob/e8a513cded5e3140551f92e2ef464444b49f3324/docs/design-coverage/layout-catalog.md). The registry explicitly says its classifications are proposed, not evidence of adoption. This pass reconciles all 174 registry entries by layout and samples concrete source components; it is not an exhaustive review of every route's behavior.

## Legacy layout coverage

| V6.1 family | Entries | V7 composition | Gap |
| --- | ---: | --- | --- |
| Directory | 58 | Collection, matrix, resources | Entity pickers, distribution and selection results; specialized operations |
| Guided | 21 | Guided workflow, form | Long-running generation and activation state, multi-audience launch |
| Record | 16 | Record, matrix | Rich evidence and document rendering |
| Review | 13 | Master-detail, assessment | Split review, rubric scoring, save draft vs release, return/revision |
| Public | 12 | Not a product archetype | Public website and partner-brand renderer remain separate; shared auth/access controls only |
| Communication | 11 | Conversation, form | Notification feed, campaign composer, distribution, Go Links and AI content patterns |
| Builder | 9 | Form and guided | Explicit editor studio: navigator, editable content, inspector/preview, ordering and publication |
| Dashboard | 8 | Dashboard | Teacher/facilitator command center, cross-org scope, maps |
| Learning | 8 | Instructional workspace, assessment | Native media, live/recorded mode, teacher and facilitator session controls, assignment author/review |
| Settings | 7 | Form, record, collection | Identity/account context, role-specific configuration, no authorization logic in V7 |
| Report | 5 | Analytical report, matrix | Report document/print/export, geographic presentation and evidence drilldown |
| Calendar | 3 | ScheduleWeek agenda | Month/week time-grid, date/time input and appointment selection |
| Non-page | 3 | Out of scope | Routing/API/export boundaries |
| Total | 174 | 159 entries in the 11 non-public page categories | Proposed classification only |

The 13 current V7 archetypes are an initial set, not a ceiling. Editor studio and split-review composition are required additions to the archetype catalog or explicit variants; do not invent a second form or page framework. No legacy Section entities or Section-specific props should be restored. Use Classes and credit-neutral terms.

## Confirmed component-level gaps and delivery order

| Priority | Capability | Concrete source evidence (relative to source revision) | V7 action |
| --- | --- | --- | --- |
| P0 | Reliable build | Latest run 46963387485 | Correct actual failures; verify package and rendered stories |
| P1 | Rubric and review | src/components/learning/RubricScoreFields.tsx; GradebookScoringEditor.tsx; GradebookReviewActions.tsx; GradebookReviewQueue.tsx | Adapt criterion fields and controlled total; demonstrate draft score and explicit release; preserve missing vs zero |
| P1 | Editor studio | src/components/workspace/studio-layout.tsx; src/components/launch-studio/CanonicalBlueprintWorkspace.tsx | Extract slot-only editor geometry and demonstrate a curriculum/assessment content builder with ordinary controls |
| P1 | File selection | src/components/workspace/file-selection-field.tsx; src/components/learning/CurriculumPdfPicker.tsx | Adapt native file chooser and clear, validation and file name; upload transport stays outside V7 |
| P1 | Instructional media | src/components/learning/ClassVideoPlayer.tsx; ClassroomMediaSurface.tsx; ClassroomMediaStage.tsx; FacilitatedRoomPlayer.tsx | Explicitly activated native media renderer, captions, unavailable/error states, separate live join action; app owns source, resume and attendance |
| P1 | Teacher/facilitator work | src/components/workspace/persona-layouts.stories.tsx; src/routes/class.tsx; src/routes/teacher.gradebook.tsx | Native Class/session-focused teaching reference, work queue, attendance and review |
| P1 | Scheduling | docs/design-coverage/layout-catalog.md identifies CalendarMonthGrid, CalendarWeekGrid, LocalDateTimeField and CalendarAgendaList | Inspect and adapt existing primitives; appointment time selection, range navigation, day/week layout; app owns timezone and booking |
| P1 | Geography and reporting | docs/design-coverage/layout-catalog.md identifies ReportMetricCard; registry reports and ReportDocumentView | Inspect report source; supplied geographic data, legend, accessible table, scope selection and report document |
| P1 | Communications | Registry communication routes, CalendarInviteesPicker, DistributionDialog and EntityPicker patterns | Reusable recipient selection, notification feed, message composer and delivery feedback |
| P1 | Launch and setup | src/components/launch-studio/LaunchStudioShell.tsx; LaunchStudioOverviewV61.tsx | Guided multi-stage site setup, progress and asynchronous operations; public rendering separate |
| P2 | AI and content interaction | src/routes/ask.tsx; registry communication classification | Inspect actual AI answer, sources, streaming and retry presentation before adding primitives |

## Completion definition

For each retained capability record source evidence, V7 canonical component or composition, interaction/visual story, test result at the exact revision, and any application-owned boundary. Do not claim functional parity from route counts, a source port or fictional examples. Keep public exports candidate until acceptance. Verify representative workflows across teacher, learner, guardian, registrar, facilitator, site and national organization views. No APIs, DB, auth/session logic, actual business transactions or public site branding belong in this repo. The original repo remains unchanged.

## First implementation pass

- RubricScoreFields and ScoreCriterion adapted from original rubric fields without application imports. Submission-review story exercises out-of-range feedback, recorded zero, private draft, confirmation cancellation and explicit release. No grading rules imported.
- FileSelectionField adapted from original native picker. Uses Field validation, controlled file selection, clear and focus restoration. Story covers actual browser File selection and reselection, not upload or storage.
- StudioLayout recovered unchanged from the original independent slot-based layout. Editor studio example exercises selecting, editing, previewing, ordering and saving a fictional draft. Editor studio is now a fourteenth composition family; split review is a specialized variant. No publication engine or partner-brand code introduced.
- New candidates and stories await CI. Next: instructional media and teacher/facilitator workspace, then calendar grids and appointment interaction. Keep all unverified gaps explicit.

## Instructional delivery pass

- Verified Actions run 46964582932 on 23b124b3: 31 foundation tests, 102 browser stories, 110 captures, package catalog 116 exports (80 runtime values). Clean install, typecheck, package and static Storybook all passed; manual rendered approval remains separate.
- InstructionalMedia candidate recovers the explicit-activation native-media aspect of ClassVideoPlayer/ClassroomMediaSurface. Caller controls idle/loading/ready/unavailable/error, approved source/captions and playback observations. No source signing, embed providers, durable bookmarks, attendance or completion calculation. Story uses original two-second silent WebM fixture and WebVTT track; opens after simulated source failure, retries and executes native playback. Learner example uses the same renderer and resets media when the lesson changes. Real live-meeting integration and provider embeds remain outstanding.
- Teaching and room-facilitator reference variants reuse PageFrame, Grid, WorkspacePanel, InstructionalMedia, RecordMatrix and ActionDialog. Local session open/close, explicit attendance save/discard, and teacher-only review example. Session closure does not infer attendance or completion. The teacher review example records review only; rubric-based feedback is separately demonstrated in Submission review. Feature owners supply permitted actions. No legacy Section or service logic.
- Added three capture states at five widths (125 planned screenshots). New code awaits full CI and visual review. Next: advanced calendar/date-time and appointment selection; inspect original calendar components first.

## Advanced scheduling pass

- Run [46967044727](https://github.com/bryanhkelly/design-system/actions/runs/46967044727) on 3f5cd4f0 passed foundations, typecheck, package and Storybook build; 111/112 browser stories passed. Only ActivationAndPlayback failed because synthetic events did not establish user activation for video.play(). The silent fixture is now muted during that test, preserving actual playback/ended assertions and leaving product controls unchanged. Rerun required.
- Inspected source CalendarMonthGrid, CalendarWeekGrid and LocalDateTimeField. Adapted them without router, business feed, timezone conversion, drag-and-drop or mutation dependencies. CalendarMonthGrid accepts caller-supplied weekday labels and month cells with blanks, uses a named scroll region and native date/event buttons. CalendarWeekGrid stacks dates at narrow widths and displays seven columns on wide screens. Both use the existing ScheduleDay/ScheduleEntry contract. LocalDateTimeField uses Field/Input and explicitly names the supplied timezone. Added interactive month/week/agenda story with selection, event details, focus return, period navigation and local time confirmation. Week overview is not a time-axis grid.
- Appointment selection example reuses SelectionCard, Field/Select, ActionDialog, RecordFacts and feedback. Exercises unavailable slots, date change invalidating selection, review cancellation, confirmation and cancellation of an illustrative appointment. Actual availability, conflicts, reservation, rescheduling and notifications remain application responsibilities. No new appointment component or booking engine.
- Three additional capture cases (140 planned screenshots). New components and stories await full CI. No dependencies or application service changes. Next: geographic evidence and recipient selection/distribution.

## Geographic evidence and distribution pass

Inspected V6.1 ReportGeographyFilter, geographic-intelligence architecture, EntityPicker, DistributionDialog and NotificationFeed. Geographic visualization was explicitly follow-on work in the old architecture; do not claim an existing map implementation was ported. Adapted ReportGeographyFilter and EntityPicker using V7 primitives. Added GeographicEvidence candidate with caller-supplied projected SVG paths, supplementary scope highlight, exact-value table and native selection controls. Example geometry is a clearly labeled fictional schematic, not real geographic boundaries. Unknown/no reported value is distinct from zero and from absence of geometry. The application supplies authorized scope, source, geometry and counts; do not infer residence, sum overlapping cohorts or authorize from a map. No mapping engine or provider added. Recipient distribution example preserves selections across result filtering, disables ineligible options, confirms the selected recipients and message, retains drafts after simulated failure and distinguishes command acceptance from delivery. Reuses ActionDialog rather than restoring a duplicate distribution modal. Notification feed, full campaign scheduling, real maps and report export remain gaps. Added two capture states at five widths, bringing the matrix to 150 planned views. New source and browser assertions await execution verification. Next: Launch Studio and asynchronous operations, AI presentation and developer guidance.

## Launch Studio and asynchronous operations

- Verified green Actions run [46969353873](https://github.com/bryanhkelly/design-system/actions/runs/46969353873) on cd9f42f1: 31 foundation tests, 121 browser stories, 150 captures and 128 exports (87 runtime values). Manual visual approval remains separate.
- Inspected original action-state.tsx, SiteGenerationStatus, LaunchStudioShell, LaunchStudioOverviewV61, LaunchModuleDestinationV61 and LaunchReadinessPanelV61. Recovered ActionStateIndicator, SaveAction (original GovernedSaveAction), AsyncOperationStatus and their state types. Controlled save/operation outcomes distinguish failed, partial, conflict and unavailable. A possibly committed save is reconciled by refreshing, not blindly resubmitted. Gallery and recovery story exercise this without a command service.
- Added Launch Studio reference using the agreed Overview, Establish, Introduce, Prepare, Open stage names (the inspected historical source uses Shape, Share, Prepare, Launch). Uses PageFrame, panels, existing controls and new feedback. Demonstrates profile save, outreach preparation, queued/running/partial content status, refresh, readiness review, website publication and separate enrollment activation. All milestones and readiness gates are illustrative local example state; the application owns actual requirements, permissions and recorded outcomes. No legacy shell, public website rendering or generation service imported. Two new capture states, 160 planned screenshots. Full verification of this revision remains pending.
- Next: notification feed and AI interaction patterns; developer guidance and actual visual acceptance. Full workflow coverage for the various Launch Studio modules is an application implementation concern, not established by this reference.

## Notifications, assistant presentation and developer resources

- Verified green run [46971336512](https://github.com/bryanhkelly/design-system/actions/runs/46971336512) at f7405004: 31 foundation tests, 126 browser stories, 160 screenshots, 133 exports (90 runtime values). All previous candidate implementations have passed automated checks; manual visual approval remains open.
- Inspected original NotificationFeed and AskCanConversation. Adapted NotificationFeed to controlled items, read/unread/dismissed state and owner-provided destinations. Notification center story exercises unread filtering, individual and bulk read, restoring unread state and dismissal. No notification service, subscription or delivery logic.
- Added AssistantMessage with explicit author, plain-text response, owner-supplied evidence references and proposed-action decision. Assistant workspace stories exercise failed request and retained draft, observed answer preparation, evidence, confirmation cancellation, approval, independently observed partial result and refresh, and decline. No provider, streaming transport, tool execution or permissions imported; no actual commands sent. This is a single-turn demonstration, not a complete multi-thread assistant or proof of AI feature parity.
- Added developer guide and Storybook developer resources. Two additional capture cases (170 planned screenshots). Latest execution pending. No dependencies or original repo changes. Remaining design work includes report-document/print composition, public API consolidation, deeper real geographic/media integration boundaries, and actual visual approval before release. Do not equate the coverage registry with exhaustive route parity.
