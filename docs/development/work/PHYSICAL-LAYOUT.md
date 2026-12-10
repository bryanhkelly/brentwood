# Physical layout and responsive behavior

Priority: P0. Coordination role: Lead page architecture. Actual assignment ownership is recorded in STATE by the coordinator. Integrate on main under AGENTS.md. Scope: Consolidate six physical geometries and shared responsive regions, width, gutters, scroll ownership, sticky actions, focused/full canvas, rails and mobile transitions. Prove calendar, messaging, studio and instructional layouts; produce Layout Lab. No new layout engine.

See the [assignment package](../intake/physical-layout/README.md) for execution evidence and acceptance requirements. Dependencies in STATE gate dependent integration, not independent authorized work. Do not redefine another family's contract. Apply all seven governance gates and remove obsolete code with consumer migration. Record exact revisions, verification and independent acceptance before closure.

## Two-column rail geometry — 2026-12-10

Baseline `6b6c4b2a`. Integration owner activated this assignment on main after FOUNDATIONS implementation (owner-confirmed; acceptance pending).

Inventory of two-column geometry (production TSX, excluding stories): the canonical container-aware rail lived only in RecordLayout (`can-record-grid`, `--workspace-rail-min/max`, stacked-rail preference). Four compositions re-implemented main-plus-supporting geometry with viewport `lg` breakpoints and fixed tracks: GuidedSetupShell (18rem, divider), WorkspaceShell (18rem, sticky), enrollment registration (14–18rem, plain `div` with no complementary landmark) and LearnerClassPage (17rem/25%, caller-hidden tools). The internal `RailLayout` now owns this geometry: rail beside content only when the layout's own inline size reaches 56rem, 17rem–26% then 17–24rem at 80rem, logical end placement, reading order preserved, stacked preference honored; sticky, divided and hidden are explicit options applied only while the rail is beside the content. RecordLayout and all four compositions migrate; `can-record-grid` and the `workspace-record` container are removed. Registration's supporting column gains a named complementary landmark. Gaps normalize to the standard/relaxed tokens.

Intentional behavior change: these rails now respond to available container width rather than the viewport, so inside narrower page frames they stack where they previously sat beside content at 1024px.

The Layout Lab story (`06 Page archetypes/Layout Lab`) measures narrow, wide, very wide, hidden and stacked-preference containers. Not yet migrated or classified: DashboardLayout's owner-approved 75/25 and 66/33 compositions (dashboard rail, separate CSS), split-pane geometry in MasterDetailWorkspace and OperationalRecords' local list/detail grid, the left navigation columns in AccountSettings and ContentTabs, and the three-column, full-canvas and focused geometries. Rendered review at 320–2560px and independent review remain required.

## Full-canvas available height — 2026-12-10

Baseline `46a22513`. ProductShell measures its header into `--product-header-height`; the docked support panel, the assistant panel and the conversation studio each derived "viewport below the header" independently. `--workspace-available-height` is now declared once on `[data-product-shell]` (falling back to `--topbar-height` before measurement) and consumed by all three; it is undefined outside a shell, preserving those regions' natural height where the old expression was invalid. Analytics-owned report-workspace keeps its own expression pending INTELLIGENCE coordination. Fixed 75dvh bounded presentations (assistant page, MasterDetailWorkspace conversation) are deliberate sizes, not full-canvas fill, and remain. DockedGuidance asserts the token equals the viewport minus the measured header; a direct Playwright measurement of the built story showed the docked panel's max-height at exactly 828px (1440×900) and 728px (1280×800) with a 72px header.

## Navigation column geometry — 2026-12-10

Baseline `17122369`. Two compositions placed a navigation column before their content with viewport `lg` breakpoints and different tracks: AccountSettingsDirectory (`minmax(0,16rem)`, relaxed gap) and ContentTabs' optional sidebar (fixed 13rem, `gap-3`, used for calendar sources). RailLayout gains `placement="start"`: the column is first in reading order, the caller supplies its landmark (`nav` or `aside`), it sits beside the content once the layout's own inline size reaches 48rem at 13rem–22%, capped at 13–16rem from 72rem (`--workspace-nav-min`, `--workspace-nav-max`), and the stacked-rail preference does not move it because it is navigation, not supporting content. RailLayout is classified as a core geometry primitive so core ContentTabs may use it; it remains unexported. Both consumers migrate; ContentTabs' sidebar spacing normalizes to the standard token.

Intentional behavior change: account settings navigation and calendar source sidebars now respond to available container width rather than the viewport; the calendar sidebar may widen from 13rem to at most 16rem, and the account navigation is at least 13rem when beside content.

MasterDetailWorkspace's three-column navigation (10–13rem) remains with split-pane geometry, not yet classified.

## Split-pane geometry — 2026-12-10

Baseline `f20b59f7`. MasterDetailWorkspace, the canonical split pane, mixed three mechanisms: viewport Tailwind tracks at `md` and `lg` (queue 14–18rem, or 17–22rem with navigation), a separate unlayered `@media (min-width: 1280px)` block for the optional queue widths (with no standard rule, so navigation changed the standard queue), a viewport `(max-width: 767px)` check in the stacked conversation height measurement, and a fixed `md:h-[75dvh]` conversation height. The split pane now owns one container-query geometry on its own section (`workspace-split`): stacked below 44rem with the route's `mobileMode` choosing the visible pane; queue and record side by side from 44rem (navigation spans above in list mode); navigation, queue and record in one row from 60rem with navigation at `--split-navigation-min/max` (10–13rem); one queue scale independent of navigation (compact 12–15, standard 14–18, wide 18–25; conversation standard 18–24), honored and offered by the pane-width control only from 64rem. The conversation height is `min(75dvh, --workspace-available-height)` and the stacked detail measures only when the queue is not displayed. StudioLayout's pane-width control is likewise shown only where its widths apply (66rem container) instead of at viewport `xl`.

Intentional behavior change: split panes respond to the width they are given; queue widths with navigation present use the same scale as without (standard 14–18rem instead of 17–22rem); the queue-width control appears only where it has an effect.

Enforcement: `test:foundations` rejects viewport-breakpoint grid tracks with fixed widths in components (region geometry belongs to RailLayout, the split pane, StudioLayout or DashboardLayout); repeating tile grids are not regions. The only exemption is OperationalRecords' layout picker, a choice list beside its preview owned by FORMS, and the exemption fails once it is no longer needed. The Layout Lab adds seven split-pane stories (one workspace per page) asserting stacking by mode, pane order at the logical start in LTR and RTL, navigation and queue bounds, when queue widths apply, and the bounded conversation height.

Classification of the remaining geometries: three column is StudioLayout (already container-aware); full canvas is the shared available height (above); focused is PageFrame's reading/dashboard width chosen by the route (LearnerClassPage), with no separate shell; DashboardLayout's 75/25 and 66/33 compositions are its owner-approved two-column relations, container-aware with the shared rail minimum.

## Closure candidate — 2026-12-10

Not accepted. Independent review and owner approval of the changed views are outstanding.

Rendered review by the author at 320, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560px. Thirteen views were captured: record, record form, dashboard, product shell, schedule, review queue, month calendar, message inbox, conversation, content studio, learner class, website and brand, account settings. None overflows horizontally at any of the nine widths. Visual inspection covered 320, 768, 1024, 2560 and, for most views, 1440px; the other widths were checked for overflow only.

Defects found and corrected:

- The site directory and applicant record examples bypassed PageFrame, so the record stretched across 2560px. They now use `width="wide"`, as the shipped record pages do.
- A pinned ActionFooter wrapped to two rows at 320px (129px tall) and covered the form heading. Pinned footers use the compact gap and keep two commands on one row (73px).
- The learning media stage compressed its play symbol at 320 and 390px. The stage now grows with its content.

Open:

- Owner decision: PageFrame's documented `standard` width aligns to the start, so account settings leaves about two thirds of a 2560px screen empty while every other width centers.
- HEADERS: at 320px, page header companions (dashboard reporting period, class instructor) align to the end beneath start-aligned titles.
- NAVIGATION: focusing main draws an outline around the whole page region.
