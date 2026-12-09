# Learning discovery refinement — 2026-12-08

## Meaningful changes

- Replace the existing curated collection button list with shared rich entity cards in an adaptive grid, showing descriptions, available class counts and accessible explore actions. Preserve direct collection switching and progress in the existing detail state.
- Surface collections before the full catalog in the existing My Learning Explore tab.
- Align search and scope filters using the existing Grid, announce matching class counts, provide clear-all recovery and reuse EmptyState for no matches. Remove generic recommendation filler while preserving actual match reasons, enrollment and save/share actions.
- Extend the existing adult and older-adult browser journeys for collection selection, result counts and filter recovery; apply the previous CI formatter correction to the professional profile.

## Verification

Previous main `0982595` [CI run 48202334499](https://github.com/bryanhkelly/brentwood/actions/runs/48202334499) failed the verify job at one profile formatting diff; reference browser failed at the known legacy Launch Studio return navigation. The previous performance job remains red. Source edits and guarded replacements applied; local build and rendered acceptance unavailable in this connector-only editing environment. New CI is required.

## Remaining work

Review actual desktop and mobile discovery renders. Continue shared interaction refinement, resolve the legacy launch return and existing whole-library size budget, and coordinate analytics changes independently. No public exports, dependencies, new capture cases or consumer overrides added.

## References

- [Product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md)
- [Community discovery and demand](2026-12-07-community-discovery-and-demand.md)
