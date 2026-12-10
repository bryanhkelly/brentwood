# ACTIONS semantic correction — 2026-12-10

## Meaningful changes

- Reconcile the three earlier selection-chip migrations with actual intent: SegmentedControl for My Learning, native Radio/Label fieldsets for exclusive attendance codes, ordinary Button commands with separate confirmed status for room presence.
- Preserve owner callbacks, permission constraints, legacy attendance, clear action and departure verification. Disable already-recorded room presence commands (the state transition already rejected them). Migrate existing interaction and reference tests; assert departure does not immediately change confirmed presence.
- No new public component, token, dependency, compatibility alias or production pin. Do not change foundation values without evidence of a shared defect.

## Verification

Source baseline `2bd15a05c783225502dd8b36616753e4a1bb0fdd`; [CI 48521076705](https://github.com/bryanhkelly/brentwood/actions/runs/48521076705) passed all five Storybook browser configurations. Verify failed approved API/CSS/token compatibility, performance failed, and reference browser failed at line 2436 on visibility of unreleased grade feedback. Do not weaken that assertion or claim a production authorization defect from a fictional reference failure. Exact-revision CI and independent review pending. Source inspection only for new changes.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
- [Cross-family coordination](https://github.com/bryanhkelly/brentwood/issues/51)
