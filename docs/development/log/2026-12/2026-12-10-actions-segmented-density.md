# ACTIONS shared control sizing — 2026-12-10

## Meaningful changes

- Replace SegmentedControl literal height classes with existing shared comfortable and compact control height contracts. Preserve standard-density sizes and native radio behavior. Extend the existing Segmented interaction story to test computed minimum height against the inherited token.
- Apply the exact formatter correction to the previous Button unavailable-action change.
- Inspect the actual performance artifact and record measured gzip budgets and top rendered modules in the existing ACTIONS specification; coordinate the cross-family size gate without changing it.

## Verification

Baseline `95dcdb89e95257695bfb081d9736861a98db4a07`; [CI 48526464729](https://github.com/bryanhkelly/brentwood/actions/runs/48526464729) failed formatting and the whole-library budget (186,190 B gzip vs 150,000 B); Button/core pass. Remaining browser jobs in progress when inspected. Source inspection only for the new revision. Exact browser, compatibility, integrated evidence and independent acceptance remain required. No new dependency, token, public component or package pin.

## References

- [ACTIONS specification](../../work/ACTIONS.md)
- [Measured performance evidence](https://github.com/bryanhkelly/brentwood/actions/runs/48526464729/artifacts/16395006780)
