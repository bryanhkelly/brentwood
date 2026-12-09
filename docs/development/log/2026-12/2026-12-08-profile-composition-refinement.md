# Professional profile composition refinement — 2026-12-08

## Meaningful changes

- Replace the bespoke person-profile teaching portfolio rows with existing rich EntityCards in a responsive grid. Preserve explicit link and command permissions; read-only items retain their identity and details without a navigation affordance.
- Improve biography reading measure, long expertise wrapping and connection-list separation using existing presentation primitives.
- Extend existing instructor portfolio coverage for actionable and restricted links and retained callback behavior. Update permanent profile guidance. Apply the exact dashboard shortcut formatting correction from CI.

## Verification

Previous main `46498ac` [CI run 48201299530](https://github.com/bryanhkelly/brentwood/actions/runs/48201299530) passed lint and all five cross-browser jobs; its reference browser advanced through the home persona geometry checks to the known legacy Launch Studio return failure. Verify stopped at one dashboard shortcut formatting diff; performance remained 182.0 kB gzip against 150 kB. Guarded source edits were applied; local npm, rendered captures and new CI are not available in this editing environment at commit time. No visual acceptance or package readiness claim.

## Remaining work

Review the instructor and institutional profile compositions visually. Existing administrative related-record tables retain their transactional capabilities and are not replaced by merchandising cards. Continue discovery and shared interaction refinement. Resolve the separate legacy launch navigation and package budget issues without expanding the frozen public API or changing analytics-owned components.

## References

- [Product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md)
- [Design excellence](../../../DESIGN-EXCELLENCE.md)
