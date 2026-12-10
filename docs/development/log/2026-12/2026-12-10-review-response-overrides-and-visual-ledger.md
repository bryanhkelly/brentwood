# Review response: layout overrides, admission and visual ledger — 2026-12-10

## Meaningful changes

- RailLayout no longer accepts `className`: callers place it with their own wrapper (GuidedSetupShell padding, ContentTabs top spacing), so its tracks and gaps cannot be overridden. Container measurements are unchanged because padding moved to the wrapper, not inside the container.
- The component API standard keeps two or more consumers as the default admission bar, and admits a legitimately unique complex experience with one consumer when a decision entry records why composition is insufficient.
- `scripts/visual-ledger.mjs` validates the approval ledger in `test:foundations` and in the pixel gate: approvals need a numeric baseline run, specific views (never match-everything), a reason, an approver and the exact commit SHA reviewed; quarantines need exact screenshot names, owner, evidence and approver. The lapsed welcome approval is pruned; the reporting quarantine stays.

## Verification

Local, Windows, Node 24.10.0: affected stories and the Layout Lab, `test:foundations` (183 tests, including the new ledger tests that reject a pending revision, missing approver, `*` view and wildcard quarantine), `lint`, `format:check`, `naming:check`, `typecheck`, `test:unit`, `build`, `docs:check`, `docs:test` and boundaries passed. CI on `f9ba4c5f` passed verify with no unapproved visual change.

## Remaining work

From the external review: reconcile existing prop vocabulary (`variant`, `appearance`, `mode`, `onChange(value)`) family by family with each assignment; audit remaining presentation escape hatches; complete PHYSICAL-LAYOUT split-pane, three-column, focused and canvas geometry; activate HEADERS; resolve the quarantined chart rendering (intelligence); bring key reference journey screenshots under the pixel gate; independent acceptance of FOUNDATIONS and ACTIONS.

## References

- [Component API review standard](../../../COMPONENT-API-STANDARD.md)
- [Visual review checklist](../../../VISUAL-REVIEW-CHECKLIST.md#pixel-diff-gate-on-main)
