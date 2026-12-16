---
"@becomuna/brentwood": major
---

Consolidate modal, drawer and supplemental-dock interaction architecture.

- **Breaking:** `ContextTray` is removed. Use `Drawer`; the implementation module is now `workspace/drawer`.
- **Breaking:** `Modal` takes a visible `title` plus optional `description` and `footer`. The old `label`, `className`, `labelledBy` and `describedBy` escape hatches are removed. Move action rows into `footer` and remove consumer-owned headers and geometry.
- `ActionDialog`, `UnsavedChangesDialog`, workspace search, context selection and reference workflows use the same header, scrollable body and footer anatomy. ProductShell mobile navigation now uses `Drawer`.
- Add `SupplementalPanel` for nonmodal docked Ask, guidance and messaging. It owns the labelled region, shared header, actions, optional close, initial focus and Escape handling; ProductShell continues to own dock placement and responsive behavior.
- Architecture checks reject competing native dialogs/popovers, the removed drawer contract and consumer-owned overlay presentation. Stories cover focus, nesting, pending, long content and mobile-sheet behavior.

This candidate requires independent API review, rendered owner review and integration-owner acceptance before closure or promotion.
