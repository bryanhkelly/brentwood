# Physical layout and responsive behavior

Priority: P0. Coordination role: Lead page architecture. Actual assignment ownership is recorded in STATE by the coordinator. Integrate on main under AGENTS.md. Scope: Consolidate six physical geometries and shared responsive regions, width, gutters, scroll ownership, sticky actions, focused/full canvas, rails and mobile transitions. Prove calendar, messaging, studio and instructional layouts; produce Layout Lab. No new layout engine.

See the [assignment package](../intake/physical-layout/README.md) for execution evidence and acceptance requirements. Dependencies in STATE gate dependent integration, not independent authorized work. Do not redefine another family's contract. Apply all seven governance gates and remove obsolete code with consumer migration. Record exact revisions, verification and independent acceptance before closure.

## Two-column rail geometry — 2026-12-10

Baseline `6b6c4b2a`. Integration owner activated this assignment on main after FOUNDATIONS implementation (owner-confirmed; acceptance pending).

Inventory of two-column geometry (production TSX, excluding stories): the canonical container-aware rail lived only in RecordLayout (`can-record-grid`, `--workspace-rail-min/max`, stacked-rail preference). Four compositions re-implemented main-plus-supporting geometry with viewport `lg` breakpoints and fixed tracks: GuidedSetupShell (18rem, divider), WorkspaceShell (18rem, sticky), enrollment registration (14–18rem, plain `div` with no complementary landmark) and LearnerClassPage (17rem/25%, caller-hidden tools). The internal `RailLayout` now owns this geometry: rail beside content only when the layout's own inline size reaches 56rem, 17rem–26% then 17–24rem at 80rem, logical end placement, reading order preserved, stacked preference honored; sticky, divided and hidden are explicit options applied only while the rail is beside the content. RecordLayout and all four compositions migrate; `can-record-grid` and the `workspace-record` container are removed. Registration's supporting column gains a named complementary landmark. Gaps normalize to the standard/relaxed tokens.

Intentional behavior change: these rails now respond to available container width rather than the viewport, so inside narrower page frames they stack where they previously sat beside content at 1024px.

The Layout Lab story (`06 Page archetypes/Layout Lab`) measures narrow, wide, very wide, hidden and stacked-preference containers. Not yet migrated or classified: DashboardLayout's owner-approved 75/25 and 66/33 compositions (dashboard rail, separate CSS), split-pane geometry in MasterDetailWorkspace and OperationalRecords' local list/detail grid, the left navigation columns in AccountSettings and ContentTabs, and the three-column, full-canvas and focused geometries. Rendered review at 320–2560px and independent review remain required.
