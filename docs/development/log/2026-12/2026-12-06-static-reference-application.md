# Static reference application

## Meaningful changes

Owner authorized a separate static, interactive reference app inside Brentwood. Reused public ProductShell, LearnerDashboardPage, MyLearningPage and LearnerClassPage; shared the existing pilot class lesson fixture with Storybook. Added catalog-aligned routes, a small browser-local state provider, reset, static build/deployment configuration and an independent browser verification job. No changes to published component exports or existing budgets. Work is stacked on the page-consolidation branch to preserve PR #27.

## Verification

Source review of the three canonical pages, shell, existing learner stories, CAN OS route inventory and launch entry and Becomuna route composition. Browser verification and the normal package gates are not yet accepted. Direct clone from the execution environment failed DNS resolution.

## Remaining work

Recover the original CAN OS Demo harness if accessible; reconcile Launch Studio, all other product journeys and canonical API contracts. Do not claim live API, database or authorization evidence from simulation. Deploy only after a successful static build and browser run, and confirm the deployment URL.

## References

- [Existing consolidation PR](https://github.com/bryanhkelly/brentwood/pull/27)
- [Starting revision](https://github.com/bryanhkelly/brentwood/commit/e80b2ec8ccec2754382f78909cfef932814f6858)
- [Reference application](../../../../apps/reference/README.md)
