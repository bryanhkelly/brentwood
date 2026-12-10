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
