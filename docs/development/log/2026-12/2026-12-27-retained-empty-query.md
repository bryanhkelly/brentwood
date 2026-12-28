# Retained empty query presentation

## Meaningful changes

QueryState keeps the retained-state notice and the existing EmptyState or supplied empty presentation when the last successful response was empty. It no longer substitutes the children for known empty content in that state. The existing RetainedInformation interaction story exercises a stale empty collection and verifies that rows do not appear.

## Verification

Three focused Vitest server-render regressions passed using current component source and existing installed dependencies; the existing interaction story was extended. Exact Storybook browser, package and repository checks remain required; no package production pin changed. Base `8549c2170e70c2736f06032063b09bacde53155d`.

## Remaining work

Exact-revision CI, independent review and downstream release promotion.

## References

- [Interaction contracts](../../../INTERACTION-CONTRACTS.md)
