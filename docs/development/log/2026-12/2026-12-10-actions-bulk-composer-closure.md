# ACTIONS bulk and composer placement — 2026-12-10

## Changes

- DirectoryBulkActions now uses canonical Inline and Typography with a contiguous trailing command group; clear precedes execution, owner callbacks and pending behavior retained. Existing PendingBulkSelection story verifies geometry and order.
- Compact MessageComposer places its single submit in the existing grid without an ActionFooter override; full compose uses the canonical form footer. Remove ActionFooter className escape hatch after identified source consumer migration. Existing SendRecovery story asserts form footer and retains submission/retry checks.
- Migrate remaining notifications-page story to radio semantics; apply exact previous formatter correction.

## Verification

Baseline `ee848821f9062f7876814166993a62d0ce251048`; [run 48529971022](https://github.com/bryanhkelly/brentwood/actions/runs/48529971022) failed formatting, all five browser configurations on stale notifications-page locator, reference application at event lifecycle learner navigation line 1292 (after notification journey), and pinned whole-library performance. New revision source inspection only; exact CI, downstream installed consumer, rendered review and independent acceptance required. No new components, tokens, dependencies, performance-budget or approved-package pin changes.
