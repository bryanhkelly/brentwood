# Design excellence: shared heading hierarchy — 2026-12-08

## Meaningful changes

- Align canonical page actions to the trailing edge when the header wraps and remove leftover title top spacing from the retired eyebrow treatment.
- Replace the redundant account-access panel heading with the existing padded Surface while retaining the named accessible region and all caller-owned form behavior.
- Remove the unused learner fallback eyebrow. Reconcile the design guidance with the already-blue selection tokens; retain analytical palette ownership.
- Extend existing account-access Storybook coverage and foundation tests to guard the named region, single visible heading and blue selection family. No new public exports, dependencies, routes or capture cases.

## Verification

Guarded source replacements and exact light/dark selection token comparison passed against base `0f2ed389e0fe5df47c19705708846fa79a36747f`. Local npm, Storybook, browser and documentation checks could not execute in the connector-only editing environment (repository checkout and dependency installation unavailable). Main integration is explicitly owner-requested; CI and rendered acceptance remain required. No claim of passing CI, visual approval or deployment.

## Remaining work

Review the rendered shared header and account surface at all supported widths, including narrow action wrapping. Continue the existing card, shell and composition refinement without expanding frozen exports or touching analytics-owned chart behavior. Reconcile existing design evidence after CI.

## References

- [Design excellence](../../../DESIGN-EXCELLENCE.md)
- [Product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md)
- [Base revision](https://github.com/bryanhkelly/brentwood/commit/0f2ed389e0fe5df47c19705708846fa79a36747f)
