# Product shell module boundaries

## Meaningful changes

Separate the existing ProductShell, ProductNavigation, ProductContextSwitcher, and account/notification actions into their owning modules. Keep the existing product-shell exports and catalog layer, maturity, and usage contracts. The consuming application still owns navigation, authorization and persistence. Both desktop and mobile navigation now use the same primary-activation predicate; modified, non-primary, and canceled clicks do not call the consuming router. Existing ConsumerNavigation Storybook coverage checks both desktop/drawer links and the mobile destination link.

## Verification

Eight focused Vitest activation tests, targeted TypeScript and ESLint, and seven local before/after server-render comparisons passed using the exact current shell source and a previously installed dependency tree. The markup comparisons cover ordinary, collapsed, no-navigation, account, expanded-dock, context and global actions; these are not full browser or package acceptance. The previous candidate run 52178821441 passed verify, the five cross-browser jobs, page review, reference application and Becomuna consumer. Its size and visual checks matched existing main run 52157609409: whole/domain/analytics size failures and 30 unapproved captures across six enrollment views. Neither budgets nor visual approval records are changed. This slice requires its own exact CI run and independent review; no package pins or release approvals changed.

Base: `8549c2170e70c2736f06032063b09bacde53155d`. Preceding corrective candidate: `54358000e90f64a16e8bc61ae07ed51930eb4a3f`.

## References

- [Interaction contracts](../../../INTERACTION-CONTRACTS.md)
- [Open gaps](../../../OPEN-GAPS.md)
