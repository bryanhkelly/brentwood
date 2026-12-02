# V7 foundation readiness

Status: implementation candidate; **not release-ready**. This milestone precedes additional reference screens. Keep the two existing reference experiences as composition proofs.

## Experience contract

- Single fixed product identity, no institutional theme or public website assets.
- Semantic colors distinguish action, state and analytical series. Blue is not a success indicator. Text and control contrast contracts live in tests/foundations.test.mjs.
- DM Sans is the interface face; Instrument Serif is the display/section accent; JetBrains Mono is for technical values. One typography entry serves Storybook and the package.
- Retain zero-radius product surfaces pending visual review. Use responsive page gutters, shared header geometry and restrained panels. Prefer unboxed sections when content is related.
- Core controls must retain native semantics, explicit accessible names, visible focus, pending and disabled behavior. Buttons default to non-submit; explicit submit is opt-in. Fields bind their label, hint and validation to the actual control.
- Dialogs own keyboard and focus behavior. Nested dialogs must not propagate tab handling to an outer focus trap. Save/confirmation state is caller-controlled.
- Layouts and charts accept presentation data; no permission checks, route/session dependencies or data fetching. Chart null values are not zero; exact values remain accessible.
- React 19 is a peer of the package, not a bundled second React instance. Consume the typed public exports and the compiled stylesheet. No application must install Storybook to use the package.

## Verification gates

| Gate | Evidence today |
| --- | --- |
| Semantic color contrast | 26 specified pairings checked against current CSS values and passed (text >=4.5:1; control/analytical >=3:1). Broader rendered-state accessibility is not established. |
| Runtime and dependency reproducibility | Node 24 declared in .nvmrc and package engines; direct dependency versions pinned. `package-lock.json` is committed from the Node 24 tree CI resolved. |
| TypeScript | Verified green baseline: 580db25, run 46933201220. New revision pending. |
| Package build | Green baseline 580db25 (128 named exports); reduced API requires new build. |
| Installed package | Green baseline 580db25 with embedded fonts; new API maturity and internal-symbol checks pending. |
| Storybook build | Green baseline 580db25; latest candidate pending. |
| Browser interaction and axe | Green baseline 580db25, 71 reported stories. Latest candidate pending. Manual accessibility acceptance remains open. |
| Typography and geometry | Browser assertions exist for fonts, square geometry, control heights, and layout. The isolated Chromium grid matrix passed earlier. Rendered Storybook review of the current source is outstanding. |
| Responsive and visual review | 320/390/768/1280/1440 viewports configured; isolated Chromium CSS grid matrix passes; complete rendered Storybook review outstanding. |
| Independent app integration | Package smoke test only; no real application or SDK integration in this workstream. |

The CI workflow uses the committed lockfile and npm ci, runs the checks, and archives the lockfile/build/browser results. Missing or inconsistent lockfiles fail installation. A configured workflow is not evidence of a pass.

CI run [46929013547](https://github.com/bryanhkelly/design-system/actions/runs/46929013547) on f2365df passed foundations, typecheck, and the package build, then failed the consumer font check. Storybook was skipped. A configured workflow is not foundation acceptance, and a green step inside a failed run is not either.

## Exit criteria

Commit a resolved lockfile; clean install; green typecheck, package build and consumer smoke test; green static Storybook and browser interactions; reviewed visual evidence for foundation components at supported widths, keyboard and screen-reader checks, and accepted typography. Fix defects at canonical component owners. Only then resume broad screen/reference development.

## Foundation pass 2: canonical composition

- Four-pixel base spacing; semantic gap roles: compact 8, standard 16, relaxed 24, section 32 (pixel equivalents at 16px root).
- Stack, Inline, Grid and Surface provide reusable layout contracts. Inline wraps by default. Grid originally used viewport breakpoints; pass 3 replaces this with container-width sizing. Surface defaults to plain, with explicit panel or subtle alternatives. Use native semantic HTML when required. PageFrame remains the page-width contract (reading, standard, wide, dashboard).
- Field now composes Stack; PageHeader, WorkspacePanel and DashboardPanel use Inline. No replacement of the reference experiences or addition of application screens.
- Buttons, inputs and select controls share minimum-height tokens: compact 36, standard 40, comfortable 44. Select and text entry share mobile font size. Textarea retains multiline geometry. Buttons preserve busy state even if a conflicting aria-busy value is passed.
- Added forced-colors focus outlines and completed zero-radius surface roles; genuinely circular marks remain possible. Product-shell pages no longer impose a second full viewport height.
- Verified all 26 contrast pairings by computing the ratios directly from the committed CSS through repository readback. Node/browser test suite itself remains unexecuted. No rendered visual evidence yet.
- Layout/control stories assert computed gap, wrapping, columns, plain surface border, control minimum heights and busy semantics. Browser execution and visual review pending.
- No new dependencies or full-screen references introduced in this pass.

Do not expand the catalog to compensate for missing verification. The next gate is a real clean install and browser run, plus a focused review of typography roles, elevation and responsive behavior.

## Foundation pass 3: type, elevation and container sizing

- Canonical typography roles: page, section, subheading, body, reading, caption and metric. Reading is 16px at a 16px root, 1.65 line height and 70ch maximum measure. Metric figures use tabular numerals. Typography variant and native heading level are independent. Existing dashboard/workspace panels, page subtitles and metrics consume these roles.
- Flat routine panels and form fields; floating elevation for contextual surfaces and overlay elevation for modal/drawer surfaces. Tailwind shadow utilities are aligned to these levels. These are candidate design decisions, pending visual approval.
- Grid columns are a maximum, with a 16rem minimum preferred track size and actual container width determining the layout. This avoids squeezing four columns into a narrow pane on a wide screen.
- Executed an isolated real Chromium CSS test via Python Playwright: ten widths (240–1440px), four maximum column counts and five gap values, 200 combinations. The first matrix exposed 18 zero-gap failures caused by a unitless zero inside CSS arithmetic. Corrected it to 0px; rerun passed 200/200, including no horizontal overflow in the simple fixtures. Test uses the grid CSS rules and native HTML, not the compiled React package. Added equivalent regression coverage to Storybook, still unexecuted.
- Added typography/elevation stories with computed-style and semantic-heading assertions. Full React/Storybook build, fonts and visual approval remain unverified. No new screens or dependencies.
- Main still lacks a committed lockfile. Local Node is 22.16.0 and npm DNS lookup fails. GitHub workflow lookup returned no runs. Do not report the foundation as complete.

## Foundation passes 4–5: interaction and public contracts

- Shared status appearance, icon size tokens, distinct read-only text entry, selection-card accessible name and description, and configurable notice announcements are implemented in source.
- EmptyState and QueryState now share typography/layout contracts, visible defaults, and optional specific retry labels.
- Fixed a synchronous ActionDialog submission latch: separate attempts can proceed when validation leaves the dialog open. For async commands the owner sets pending immediately. Added a regression story for repeated attempts and stories for feedback recovery.
- Added docs/INTERACTION-CONTRACTS.md for component choice and content conventions.
- Package build generates a machine-readable catalog from TypeScript public exports. CI on f2365df generated 128 named exports. The installed-package check compares value exports with that catalog; it did not run there because the font assertion failed first.
- f2365df had no committed lockfile. Actions did run. Do not declare full foundation acceptance without a clean package install and a Storybook run on this source.

## Published fonts

The library entry's JavaScript import of `src/typography.ts` never reached the emitted CSS. `src/styles.css` now imports the four Fontsource stylesheets, and Storybook loads that same file. Vite library mode inlines the woff2 payloads. License files are still copied to `dist/licenses`. No new dependencies. Local checks after the change: foundations 26/26, typecheck, package build, installed-package smoke (faces, embedded woff2, and catalog value names), Storybook build, and 71 browser stories. The merged-main follow-up run is recorded below.

## Packaging acceptance follow-up

The installed-package smoke check now validates each required family/style and normal weights 400, 600 and 700 for variable fonts, plus regular and italic Instrument Serif at 400. Every matching face must contain embedded WOFF2 data with the expected file signature. The existing 12-face minimum is retained. The smoke test logs raw, gzip and Brotli stylesheet byte counts to establish a size baseline; no arbitrary size budget is imposed. Five isolated verifier fixture tests passed on Node 22.16.0. The merged revision 580db25 subsequently passed the dispatched Node 24 CI run [46933201220](https://github.com/bryanhkelly/design-system/actions/runs/46933201220), as reported by the execution agent. No product styling, dependencies or screens changed in this follow-up.

## Foundation visual acceptance follow-up

Baseline: 580db25; execution-agent report cites successful dispatched Actions run 46933201220, 31 foundation tests, typecheck, package build, installed-package smoke, Storybook build and 71 browser stories. Reported stylesheet size: 402,585 bytes raw, 279,522 bytes gzip. The agent reviewed 19 screenshots including a 390px phone width. The shared Cursor filesystem and screenshots are not accessible in this execution environment; these findings are from the report, not an independent screenshot review.

Corrections on main:
- RecordHeader retains arrival focus on its non-interactive title, suppressing only the decorative browser outline on that programmatic target (forced-colors and interactive focus remain supported).
- Modal tracks native top-layer order per document. Only the top dialog and its backdrop are visible. Covered dialogs remain mounted; closing the top restores the previous dialog and focus. No dialog framework added.
- Page titles 32–40px, record titles 30–36px, section titles 22px at a 16px root. Candidate visual hierarchy pending actual rendered approval.
- QueryState loading uses a bordered surface, readable status and decorative reduced-motion-aware spinner.
- Added assertions to existing record, nested confirmation, typography and feedback stories. Isolated Chromium 144 native fixture passed title-size hierarchy at 320/390/768/1280/1440px and record arrival focus, native modal visibility and focus restoration. Not a compiled React/Storybook test.
- Public entry now excludes buttonVariants, secondaryActionClassName, chart calculation/formatting helpers, palette and paint implementation details; retained chart specification types, ReportChart, and mark/legend presentation components. Catalog distinguishes foundation-candidate, experimental and remaining candidate exports. The prior 128-export count no longer describes this candidate; regenerate and check the installed module. WorkspaceShell, WorkspaceLinkNavigation, guided setup, dashboard widgets and report mark/legend components are experimental.
- No new screens, dependencies, or Storybook navigation reorganization. Node 24 build/consumer check, all stories and focused screenshot review required for the new revision before foundation lock.

## Canonical composition and visual evidence

- Independently inspected Actions run 46933201220 job 143647599420: every step succeeded, including clean install, package smoke and Storybook tests. This verifies the prior baseline only.
- Existing administrative collection and executive dashboard now use PageFrame/PageHeader directly. Dashboard uses Stack/Grid, no WorkspaceShell or DashboardLayout. Collection uses FilterBar and DirectoryTable without DirectoryPage. Existing interactions retained; both stories assert one named main landmark and one h1. No new screens.
- Installed-package smoke verifies required foundation exports, experimental classifications and absence of internal styling/chart helpers, in addition to catalog/runtime equality.
- `npm run review:foundation` captures six existing Storybook stories at 320/390/768/1280/1440px (30 planned screenshots), after building Storybook and installing Chromium. CI archives images and measured document overflow with verification evidence. The confirmation sample uses its existing pending story. Screenshot capture does not establish visual approval. New script and assertions are not yet executed on Node 24; review actual artifacts before locking.
- Local Node 22 and unresolved registry/GitHub hosts still prevent a full independent build. The connector can read a known Actions run but has no workflow-dispatch operation. Latest main run must be triggered by the normal push workflow or dispatched from the execution environment if the push does not trigger it. No dependencies or font distribution changes.

## Responsive and keyboard acceptance pass

- PageFrame defaults to a programmatic focus target (tabIndex -1); ProductShell skip link transfers focus to the actual main landmark and scrolls it below the sticky header, with a native anchor fallback for embedded content. The main focus indicator uses the product ring color. The executive dashboard play function now exercises skip navigation and the mobile drawer or desktop collapse/expand path, including current-page semantics.
- FilterBar search field uses a 14rem preferred flex basis, so it wraps with filters instead of being arbitrarily compressed. DirectoryTable prevents changing row/page selection during a caller-owned pending bulk action. Added a pending bulk selection interaction story, including mixed state, disabled controls and resumed selection after completion.
- DirectoryPage is experimental because it still depends on WorkspaceShell. Installed-package smoke verifies its classification. Direct PageFrame/PageHeader/FilterBar/DirectoryTable composition remains the foundation recommendation.
- Visual capture waits for the collection's saved state and dashboard's notification and three rendered plots. Failures are captured and recorded per viewport rather than ending the matrix at the first failure. Document-level overflow greater than one pixel is reported as a verification failure; local table scrolling remains valid. Full review still requires a successful build and browser run.
- Independently executed an isolated Chromium 144 native HTML/CSS fixture at 320, 390, 768, 1280 and 1440px. All 20 assertions passed: main focus transfer, subsequent keyboard tab, no document overflow and preferred search width. This does not exercise the compiled React package or establish full accessibility compliance.
- No new application screens or dependencies. The previous green run is not a validation of these changes. Current candidate remains unlocked pending Node 24 build, installed package, Storybook interaction run and actual visual review.

## Final acceptance preparation: deterministic captures and contextual editing

- The two existing reference experiences now expose non-mutating VisualReview story variants. Capture uses their initial rendered state, rather than racing scripted edits, reporting-period changes, focus and navigation. The dashboard capture waits for all three rendered plots. Existing interaction stories remain intact. Preserve the per-viewport failure evidence and document-overflow checks already present on main.
- ContextTray uses its visible section heading for its accessible name, does not dismiss on backdrop clicks, and accepts caller-owned pending state to prevent closing during asynchronous save. A new component story exercises draft preservation, pending Escape/close behavior and focus restoration. Explicit close and unsaved-change decisions remain the owner's responsibility.
- DirectoryPage experimental classification is already checked by the installed-package smoke test. No duplicate check added.
- No additional application screens or dependencies. The new story and capture changes need the full Node 24 run. Do not declare V7 locked until the latest run and visual review are approved. Prioritize execution and correction over further catalog expansion.

## Foundation acceptance execution

GitHub Actions run [46934745934](https://github.com/bryanhkelly/design-system/actions/runs/46934745934) on 7c08d34 completed foundations, typecheck, package build, installed-package smoke, Storybook build and 75 browser stories, then failed visual capture. The collection readiness check matched both the name cell and the “Edit Jordan Lee” action cell. Local execution on Node 24.23.0 reproduced that failure and then ran the corrected suite.

Corrections:
- Capture now requires the exact accessible name `Jordan Lee`.
- StatusBadge keeps its label on one line. The previous `min-width: 0` plus `overflow-wrap: anywhere` reduced “Active” to an 8px column and stacked the letters inside a scrolling table.
- DirectoryTable sizes to its content (`w-max`, at least the container) so row actions stay on one line and the labeled region scrolls. Document overflow remains a failure; internal table scrolling remains valid.
- A narrow-container story asserts one status line, one action line, region overflow and no document overflow.

Local Node 24.23.0 result after those corrections: 31 foundation tests, typecheck, package build, installed-package smoke, Storybook build, 76 browser stories and 30/30 screenshots. Installed package: 105 catalog exports, 74 value exports, required foundation and experimental classifications present, internal styling and chart helpers absent. Stylesheet baseline: 403,138 bytes raw, 279,737 bytes gzip, 273,931 bytes Brotli, 12 embedded faces. Every reviewed viewport reported document overflow 0. Dashboard capture waited for three rendered plots. Measured trend ticks at 320px were 0, 6.5K and 13K, matching the 9,800–12,480 series; the scale is abbreviated, not collapsed to 0–1K.

Screenshot inspection at 320, 390, 768, 1280 and 1440 covered the record, pending confirmation, typography, feedback, collection and dashboard stories. Record, confirmation, typography, feedback and dashboard showed the intended hierarchy, focus structure and chart tables. The collection’s status and action columns sit in the scroll region at 320 and 390; they are clipped by the viewport until that region is scrolled, which is the table contract.

Font distribution: the 12 WOFF2 payloads are 208,552 bytes decoded. They account for most of the published stylesheet, and gzip/Brotli land near that binary size because WOFF2 is already compressed. The raw stylesheet moved from 402,585 bytes on the prior green baseline to 403,138 bytes here. No separate font request and no size budget change. Keep the single compiled stylesheet.

Component contract: the interaction guide and catalog maturity rules held under this run. `DirectoryPage` stays experimental. Catalog `status` stays `candidate`. This is not a tagged release and not a lock of V7. Tag the accepted foundation baseline only after this revision is green in CI. Storybook reorganization and page archetypes stay the next milestones; do not add screens to compensate for the remaining tag.

## Merged acceptance candidate and archetype transition

PR #2 head 93d842c independently verified green in Actions run [46936047958](https://github.com/bryanhkelly/design-system/actions/runs/46936047958) (all steps including screenshot capture and artifact uploads). Merged into main as 12215e79. Cursor reported 31 foundation tests, 76 browser stories, 30 screenshots with zero document overflow, and 105 catalog exports (74 values). Keep the single embedded-font stylesheet. The merge revision has no visible push or dispatch run via the connected interface; do not label that revision independently green or tag a release without the remaining approval. The connector does not expose workflow dispatch or tag creation. Continue independent composition work without blocking on those operations.

Storybook navigation now distinguishes composites, interaction patterns, page archetypes and reference experiences; existing story IDs were preserved for the renamed groups. Quality lab and developer resources are reserved categories, not yet populated. See docs/PAGE-ARCHETYPES.md for the 13-family inventory and acceptance requirements. Added a record-form archetype using existing primitives, with local validation, save and discard assertions. No public package API or dependency changes in this transition. The new Storybook organization and archetype story still require actual build and browser verification. The catalog remains candidate.

## Master-detail and guided configuration composition pass

- MasterDetailListItem supports native buttons for in-place selection and retains real route links for navigation. MasterDetailWorkspace uses canonical section typography and two panes from 768px; narrower views show the caller-selected pane. Existing AdmissionsQueue story now executes record selection, review confirmation, narrow return and focus restoration using fictional local records.
- Added direct guided configuration composition (PageFrame, PageHeader, GuidedSetupProgress, Field, ActionFooter). Step validation, forward/back navigation, retained draft, confirmation and focus are covered by the story. The experimental GuidedSetupShell is not required; GuidedSetupProgress remains experimental.
- Extended the existing capture matrix from 30 to 50 planned views: record form, guided configuration, master-detail queue and selected record at all five review widths. Existing foundation cases remain unchanged. Selected-record capture verifies narrow pane visibility and return action. No new test framework or dependencies. These cases and the new interactions have not yet executed in the Node 24 environment.
- No new named public exports. The MasterDetailListItem prop contract now distinguishes href and onSelect. Last verified full CI remains PR #2 at 93d842c; latest main workflow lookup has not returned a run. Foundation status remains candidate; no release tag created.

## Scheduling and instructional composition pass

- Added two candidate presentation components: ScheduleWeek (owner-supplied dates, localized labels, chronological agenda and event-open callbacks) and ContentTabs (controlled, keyboard-operable local tabs). No scheduling service, recurrence, media provider or business rules were introduced.
- Added interactive schedule and instructional archetypes, with fictional state. Schedule exercises week navigation, date selection, event type filtering, empty days, contextual details and focus return. Instructional experience exercises lesson selection, tabs, arrow-key navigation, saved reflection, completion and independent per-lesson drafts. These stories have not yet run in the Node 24 environment.
- Capture matrix extends from 50 to 65 planned screenshots, adding schedule, instructional overview and activity state at five review widths. Actual rendered review is outstanding. No dependencies changed. Previous fully verified baseline remains PR #2; catalog remains candidate. Next: assessment and matrix interaction; real media, booking/time-grid and instructor-specific capabilities remain gaps.

## Assessment and matrix composition pass

- Independently inspected Actions run [46947734977](https://github.com/bryanhkelly/design-system/actions/runs/46947734977) on 1166e1aa. Foundations, typecheck, package, installed-package smoke (110 catalog entries, 76 values), Storybook build passed; browser results 83 passed, 2 failed. Both failures were schedule stories with axe label-content-name-mismatch for the date and event detail buttons. Corrected the accessible names to include visible date/count and View details text, and updated story assertions. New CI is required; capture was skipped in the failed run. No tests disabled.
- Added learner assessment archetype using SelectionCard, Field, Textarea, ActionDialog and RecordFacts. Exercises required responses, cancelled confirmation, final submission and read-only result focus. No new assessment engine or public component. Authoring and reviewer scoring remain gaps.
- Added RecordMatrix candidate and MatrixAxisItem type; native row/column headings and labeled scroll region with caller-owned editable/read-only content. Score and attendance examples demonstrate native tab traversal, blank vs zero and unrecorded vs absent, cell-specific validation, save/discard and local feedback. No grading policy or spreadsheet engine introduced.
- Capture matrix extends from 65 to 80 planned views (assessment, score matrix and attendance matrix). All new interactions and captures await Node 24 execution; previous CI results apply only to 1166e1aa. No dependencies added. Catalog remains candidate.

## Completion of archetype inventory

- Actions run [46962285111](https://github.com/bryanhkelly/design-system/actions/runs/46962285111) on b5e35182 passed foundations, typecheck, build, installed-package checks (112 catalog exports, 77 runtime values) and Storybook build. Browser execution: 89 passed, 2 failed; both failures remained date-button label-content-name-mismatch in schedule. Assessment and matrix stories passed. Removed date-button aria-label override, retained full date as title and made visible count a single text expression. Updated name assertions. Event detail labels already contain visible text. No accessibility rule disabled; rerun required.
- Added analytical report, resource library and conversation compositions using the existing public API only. Report demonstrates period and scope changes and exact-value drilldown; resources demonstrate searching, preview and focus return; conversation demonstrates local draft, simulated send failure, retry and thread separation. Each has an interaction and visual-review story. All 13 archetype families now have source implementations, but this is not full product capability coverage. Maps, real media, file handling, richer scheduling, assessment review/authoring and real communications remain gaps.
- Capture matrix now targets 100 views: 20 states at five widths. Added report plot readiness, library and preview, and selected conversation. No public exports or dependencies added in this pass. Latest build and rendered acceptance remain outstanding. Prioritize actual verification and product capability inventory before adding more broad example screens.

## Original-product capability comparison

Latest Actions run [46963387485](https://github.com/bryanhkelly/design-system/actions/runs/46963387485) on 022abe4d passed 31 foundations but failed typecheck: four role query options incorrectly used exact:true in Storybook. Replaced with anchored regular expressions, keeping exact matching. Full new revision verification remains required. Inspected original CAN OS main e8a513c and its 174-entry V6.1 registry, layout catalog and selected concrete presentation components. See docs/PRODUCT-CAPABILITY-COVERAGE.md. Registry is proposed classification, not proof of route adoption or exhaustive product parity. Added three source-backed candidates (RubricScoreFields, FileSelectionField, StudioLayout), criterion type and local interactive stories for review, file selection and editor studio. Capture matrix now targets 110 views. No dependencies or app infrastructure added; original repo untouched. All new execution and screenshot review remain pending. Next prioritize instructional media and teacher/facilitator compositions, advanced calendar and report geography. Do not declare full parity or lock the candidate yet.

## Instructional delivery and teacher references

Independently confirmed full green Actions run [46964582932](https://github.com/bryanhkelly/design-system/actions/runs/46964582932) on 23b124b3: 31 foundations, 102 browser stories, 110 screenshot captures, 116 catalog exports / 80 runtime values. Added controlled native InstructionalMedia with supplied captions and explicit activation/error/retry. Original silent WebM/VTT fixture is shared by learner and delivery stories; browser interaction checks actual playback, not merely an element. Teacher and facilitator references use existing session, attendance, media and review compositions with local fictional state. Three new capture states bring planned matrix to 125 screenshots. No dependencies, API, auth/session service or DB changes; original repo unchanged. Full CI on the new revision and manual visual approval remain required. External embeds, live meeting integration, real assignment review routing and actual authorization remain application gaps.

## Advanced calendar and appointment selection

Latest instructional-delivery run 46967044727 passed build/package checks and 111/112 browser stories; actual playback test was blocked by browser autoplay policy with synthetic events. Muted the original silent test fixture only, preserving playback assertions and production controls. New source-backed CalendarMonthGrid, CalendarWeekGrid and LocalDateTimeField candidates, a calendar composition and appointment selection story are committed. Added month/week/appointment captures for 140 planned views. Neither actual reservations nor time-axis calendar editing are implemented. Full CI and manual visual review remain outstanding. Original repository unchanged; no dependencies added.

## Geographic evidence and recipient distribution

Added controlled EntityPicker, ReportGeographyFilter and GeographicEvidence candidates; reused existing selection and confirmation primitives. Geographic example uses explicitly fictional schematic paths and exact table values, not production maps or census data. Distribution example uses fictional local command outcomes, including failure/retry. Two new responsive capture cases bring planned coverage to 150 views. No new dependencies or original repo changes. Actual rendering, CI, production geography data and delivery remain separate requirements. Manual visual acceptance outstanding.

## Launch Studio and operation feedback

Confirmed full green CI on cd9f42f1 (46969353873), 121 browser stories and 150 captures. Recovered the source-backed controlled action and operation feedback components and their types; added gallery, save recovery and Launch Studio reference with simulated independently observed state transitions. Retained V7 stage terminology rather than historical Shape/Share/Launch. Publication and enrollment remain separate example actions. No app dependencies, service logic or original repo changes. New capture matrix targets 160 views; latest verification and manual visual approval remain outstanding.

## Notification, AI presentation and developer guidance

Confirmed green f7405004 (run 46971336512), 126 browser stories, 160 captures, 133 exports / 90 runtime values. Added NotificationFeed and AssistantMessage candidates and their types; local notification and AI proposal/recovery examples reuse canonical components. Populated Storybook developer resources and docs/DEVELOPER-GUIDE.md. Capture matrix targets 170 views. Latest CI and visual approval outstanding. No new dependencies, API, database, provider or original repository changes. Remaining work is source-backed coverage gaps (notably report-document/print), public surface consolidation and release acceptance. Do not tag or call V7 stable yet.


## Release-candidate visual audit

7654af36 passed all CI stages (46992709305), including 250 screenshots and an actual two-page A4 community-impact PDF. Downloaded verification artifacts for that revision and its green predecessor 604437f6; automated manifests report no document overflow/runtime errors. Reviewed representative desktop/mobile flagship views and both printed pages. Identified mobile context squeeze, split percentages, overly prominent measure facts, print label/value break, and premature lazy-chart capture. Corrections on main await fresh CI and artifact review. Do not interpret zero overflow as visual acceptance. Do not lock/version the baseline until the corrected renders are inspected and unresolved product/API contract decisions are recorded.


## Non-reporting release preparation

Owner explicitly reserved intelligence/reporting for a separate pass. Program administration and content/assessment editor refinements complete the targeted non-reporting reference additions; do not expand the inventory broadly. Keep all exports compatible; promoted canonical icon and local tab contracts to foundation-candidate, with explicit smoke assertions for operational/learning candidates and legacy experimental wrappers. Do not tag, publish or claim stable status. The latest exact green commit, manual rendered review, intelligence owner approval and consuming-application integration plan remain release prerequisites. See RELEASE-READINESS.md for the single checklist. The shared shell/print/measure correction baseline bb723aa42dfe498f033b1b95d391f86c0931256c passed CI (46993870615); newer commits require verification.
