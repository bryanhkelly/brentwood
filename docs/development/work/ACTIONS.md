# Buttons, links, actions and menus

Priority: P0. Coordination role: Control architecture. Actual assignment ownership is recorded in STATE by the coordinator. Integrate on main under AGENTS.md. Scope: Unify action hierarchy, sizing, icons, commands versus navigation, destructive/pending/disabled behavior, overflow and action group placement. Page upper inline-end, card/form lower inline-end, row trailing. Overlay owner owns popup positioning and focus.

See the [assignment package](../intake/actions/README.md) for execution evidence and acceptance requirements. Dependencies in STATE gate dependent integration, not independent authorized work. Do not redefine another family's contract. Apply all seven governance gates and remove obsolete code with consumer migration. Record exact revisions, verification and independent acceptance before closure.

## Active checkpoint: command focus semantics

Source baseline: `a1249863c5f4f7b77ee62a15a3946582ba2bec77` on main. Owner explicitly dispatched ACTIONS. Registered FOUNDATIONS remains queued; the baseline commit integrated a development checkpoint, not accepted foundations. No dependent presentation changes are authorized against this checkpoint. Coordinator retains ownership of STATE and acceptance.

Initial source inventory (not closure): `ui/button` owns command treatment and pending/disabled behavior; `ui/link` owns navigation; `ui/menu` owns command selection and delegates floating placement; `ui/toolbar` owns roving command focus; `workspace/action-footer` owns existing form/dialog/step arrangement; `workspace/create-action` owns existing creation composition; `workspace/action-state`, `action-dialog`, `dashboard-actions`, and `directory-bulk-actions` require reconciliation. Review the selection-chip and local-tab button variants with their owning controls, not as independent button contracts. Complete consumer and deletion inventory remains required.

Independent slice: Toolbar currently admits aria-disabled slotted links and uses an array index that can drift when controls become unavailable. Retain the existing Toolbar API and all visual classes. Exclude unavailable commands from roving focus, keep their tab index negative, preserve enabled control identity, reconcile attribute changes, and isolate nested toolbars. Existing CommunicationsPage toolbar consumers receive the correction through the owning component without local overrides. Extend the existing core-controls interaction story to exercise native disabled commands, pending slotted navigation, wrapping and dynamic disablement. No new public exports, tokens, layout styles, or card changes.

Verification: source inspection only before submission. Exact candidate CI, rendered evidence and independent review are required. The whole-library budget, outstanding foundations migrations and integration acceptance remain unresolved. Do not retire this work or begin a dependent slice until its predecessor is accepted.
