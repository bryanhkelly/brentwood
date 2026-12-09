# Shared interaction refinement — 2026-12-08

## Meaningful changes

- Improve canonical modal focus wrapping when focus is on the dialog container or another non-tab-stop, keep nested dialog controls out of the outer focus list, include native summary and editable controls when tabbable, and scope active-element lookup to the owner document. Reset backdrop pointer tracking on cancellation.
- Remove empty action-dialog fieldsets so confirmation-only dialogs do not create phantom vertical gaps; preserve pending controls and caller-owned confirmation.
- Extend existing modal and confirmation stories for container focus, disabled controls, nested confirmation and empty content.
- Resolve the previous discovery consumer override by using the existing Button accessible-name contract; repair existing calendar Storybook role-query options with anchored names.

## Verification

Previous main `d444c34` [CI run 48203090234](https://github.com/bryanhkelly/brentwood/actions/runs/48203090234) passed formatting, lint, component boundaries and all five cross-browser jobs. Verify failed at three unsupported `exact` options in calendar Storybook role queries, while reference design rejected the newly introduced visually hidden span className in the collection action. Both source defects are corrected without weakening checks. Whole-library gzip was 182.0 kB against the unchanged 150 kB budget. Guarded source changes applied; local build, story interaction execution and rendered acceptance are unavailable in this connector environment. Fresh CI is required.

## Remaining work

Confirm full CI and reference browser, including the new discovery coverage and the known legacy Launch Studio return journey. Review actual screenshots and keyboard behavior across all existing personas. Resolve the package size budget independently and coordinate intelligence ownership. No new dependencies, public exports or capture cases; no consumer styling overrides.

## References

- [Product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md)
- [Design excellence](../../../DESIGN-EXCELLENCE.md)
