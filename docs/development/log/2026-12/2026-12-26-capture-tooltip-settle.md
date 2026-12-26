# December 26 — capture waits for closing tooltips

Repair of a flaky foundation screenshot on red main `19b6258c`. No component, budget or package pin change.

## Changes

- `scripts/capture-foundation-review.mjs` waits, after a story's play has settled, until every open tooltip belongs to a trigger that is still hovered or focused. A tooltip closes 180 ms after focus leaves, so `profile-layout` was sometimes photographed with its Share tooltip still open.
- `scripts/baselines/approved-visual-changes.json` records the owner's approval, given in chat on December 26, of the 12 views reported by main run 51995738620, reviewed at `19b6258c` against baseline run 50266203497.

## Verification

- Before: `profile-layout-390` differed in one of five identical local runs. After: six of six runs gave identical images, and `contextual-tooltip` is unchanged.
- The full foundation capture completed locally with the new wait.
- The unapproved views were rendered locally from baseline commit `90fa9581` and from `19b6258c`. `program-profile-page` gained Classes, Learners and Intelligence tabs and a needs-attention notice; `discussion-moderation` is now photographed to its full height; `profile-layout` lost the stray tooltip; `grouped-comparison-320` shows no visible difference.

## Remaining work

- Package-size budgets still fail. Measured locally, moving the domain and analytics page compositions to `/pages` would take Analytics from 77.9 to 54.6 kB (limit 63), Domain from 95.3 to 79.4 kB (limit 68) and the whole library from 192.5 to 174.3 kB (limit 150). That reverses the December 26 layer decision and does not clear the last two, so it needs an owner decision.
