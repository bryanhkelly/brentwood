# Preserve conversation reading position when new messages arrive

Base revision: `dd9ac12fa0697cf953dba5c36aca16a8ad7658b9`.

## Meaningful changes

Follow the latest message only when the reader is already near the bottom; preserve position when history is prepended or a new message arrives while reading earlier history. Provide an explicit jump-to-latest action and a long-history Storybook regression.

A later review of the same change added three corrections. Someone's own reply always comes into view, even when they wrote it while reading earlier messages. Jumping to the latest keeps keyboard focus in the conversation. Screen readers hear about new messages, and a removed message is no longer announced as a new one.

## Verification

Focused TypeScript transpilation passed, with Prettier applied. First exact CI reproduced a source-encoding mismatch in the existing loading labels and new jump action. Restored the unchanged exact-main punctuation and use an identical explicit label for the new control and regression. At `9cbf0473`, `verify`, `consumer`, the reference application and all five browser jobs passed. `performance` and `visual` fail exactly as on main: the same size budgets and the same 36 screenshot differences.

For the review corrections, the Messages stories pass locally. The new reply story and the added focus assertion both fail against the earlier component. Exact CI on that revision is pending.

## Remaining work

The existing size budgets are failing; do not relax budgets or overlap the active page-composition and retained-query work. Package promotion is pending verified CI and review.

## References

- Cross-repository review of Becomuna, Brentwood and Website Templates, December 29, 2026.
- Main: https://github.com/bryanhkelly/brentwood/commit/dd9ac12fa0697cf953dba5c36aca16a8ad7658b9
