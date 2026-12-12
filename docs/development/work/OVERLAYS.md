# Panels, drawers, dialogs and overlays

Priority: P1. Coordination role: Interaction architecture. Actual assignment ownership is recorded in STATE by the coordinator. Integrate on main under AGENTS.md. Scope: Consolidate drawer/sheet/dialog/popover/menu/tooltip/training and contextual dock mechanics. Shared focus, modality, placement, dismissal, layers, scroll and mobile transformation. Delete obsolete aliases; preserve native semantics.

See the [assignment package](../intake/overlays/README.md) for execution evidence and acceptance requirements. Dependencies in STATE gate dependent integration, not independent authorized work. Do not redefine another family's contract. Apply all seven governance gates and remove obsolete code with consumer migration. Record exact revisions, verification and independent acceptance before closure.

## Candidate implementation — 2026-12-11

Status: **candidate, not closed**. Integrated baseline: `93c63c469cc708876b3fb0a1b60d80fb737a2c55`; the overlay implementation was rebased onto all nine upstream commits. The exact amended implementation revision is recorded in the review handoff. Independent API/closure review, real assistive-technology testing, owner visual approval and integration-owner acceptance remain open.

### Source and deletion inventory

- `ui/modal.tsx` remains the public blocking-dialog contract; `ui/modal-frame.tsx` is its internal native-dialog engine and structured anatomy owner. It is not exported from a package entry.
- `workspace/drawer.tsx` is the only drawer implementation. `workspace/context-tray.tsx`, the `ContextTray` export and its migration-map entry are deleted. The existing Storybook ID is retained while its title now names Drawer.
- `workspace/supplemental-panel.tsx` owns nonmodal dock chrome. ProductShell retains dock placement and responsive behavior; `floating.ts`, Popover, Menu, Tooltip, Combobox and MultiSelect retain their distinct native-popover semantics and shared internal placement.
- Modal's `label`, `className`, `labelledBy` and `describedBy` props are removed. The visible `title`, linked `description`, close control, keyboard-accessible scroll body and optional `footer` replace consumer-built anatomy. `presentation="sheet"` remains a named responsive composition, not an arbitrary geometry override.
- No dependency, navigation, analytics behavior or whole-library budget changes are included.

### Migrated consumers

- Library: ActionDialog, UnsavedChangesDialog, WorkspaceSearchDialog, ProductContextSwitcher, ProductShell mobile navigation, GuidancePanel and docked AssistantWorkspacePage. The two upstream consumers introduced during integration, DiscoveryPage and InstructionalKnowledgeCheck, also use the structured Modal contract. Drawer imports in enrollment and intelligence pages use the canonical path; report behavior is otherwise untouched.
- Reference: assignment details, public learning share, mobile learning filters, learning preference registration, system announcements and InstructorMessagePanel. Browser expectations use the structured dock accessible name and retain the assessment review and confirmation actions.
- Examples and public records: consumer example, developer guide, layer export, component usage/classification, freeze list, naming fixtures, changeset and interaction guidance.

### Stories and enforcement

- Modal: accessible name/description, focus loop/restoration, long-content keyboard scrolling with persistent actions, and sheet dismissal. Nested ActionDialog, pending Drawer/ActionDialog and Popover-in-dialog stories retain their regression checks.
- SupplementalPanel: shared title/description/actions, initial focus, Escape and close. Its header keeps the title and close control together, then wraps description and auxiliary actions below so the upstream instructor link cannot squeeze the title into single-character lines.
- Guided-dock stories verify preserved complementary semantics and close naming; both initial help-action queries allow up to 10 seconds for the deferred shell action, resolving the observed Firefox loading-state timeout without weakening content assertions.
- `overlay-boundaries.mjs` runs inside `check-component-boundaries.mjs`. Negative fixtures reject raw native overlays, ContextTray imports, private ModalFrame consumers and old/presentation-override props. Positive checks prove the native engine, Drawer delegation and all three dock consumers remain connected. SSR tests cover the structured contracts and every owning story.

### Evidence and open gates

- Final `test:unit`: 681/681 passed across 7 files; `server-render.test.tsx` contained 628 tests. `test:foundations`: 230/230 passed. Focused browser interactions: 150/150 across Chromium, Firefox, WebKit, dark, compact and RTL runs. The full Storybook suite passed 720/720 across 171 files, and all 11 reference browser journeys passed.
- Build, Storybook build, reference build, typecheck, naming, boundaries, reference tests/design, publish, installed-package, compatibility and full-repository formatting checks passed. Full results and remaining size failures are in the [2026-12-11 development log](../log/2026-12/2026-12-11-overlays.md).
- `npm run review:overlays`: 116 captures in `artifacts/overlay-review/`, with 0 failed captures, 0 page errors and 0 document-overflow cases. Representative instructor, SupplementalPanel and Assistant narrow/wide images were inspected; automated keyboard, axe and screenshot evidence are not real screen-reader review or owner visual acceptance.
- The existing 150 kB whole-library budget remains unchanged and fails at 208.1 kB. Core fails at 51.4/49.5 kB, Patterns at 174.5/160 kB and Domain at 83.5/68 kB; Button-only, core-controls and Analytics budgets pass.
- Independent exact-revision review, real assistive-technology testing, owner visual approval and integration-owner acceptance remain mandatory open gates.
