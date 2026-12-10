# ACTIONS notification selection consolidation — 2026-12-10

## Changes

- NotificationFeed reuses canonical SegmentedControl for mutually exclusive collection views and restores focus to the selected filter when commands remove rows. Preserve compact/full capabilities, controlled filter, archive/following, mutations and lazy injection architecture.
- Migrate both notification stories and reference browser locators. Extend existing tests for archive, radio selection, keyboard operation and focus restoration. Apply exact formatter fixes from prior CI.
- No new public API, component, token, dependency, release or pin. Remaining analytics local-tab consumers require owner coordination in #51.

## Verification

Baseline `422f1e9d9d50dcf11058b4e556838870c0c03baf`; [run 48527892618](https://github.com/bryanhkelly/brentwood/actions/runs/48527892618) passed reference application and all five browser jobs; formatter and whole-library budget failed. New revision source inspection only. Exact CI, compatibility, rendered review, downstream and independent acceptance remain outstanding. Performance budgets remain pinned per #53.
