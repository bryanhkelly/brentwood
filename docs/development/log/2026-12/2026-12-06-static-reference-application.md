# Static reference application

## Meaningful changes

Owner authorized a separate static, interactive reference app inside Brentwood. Reused public ProductShell, LearnerDashboardPage, MyLearningPage and LearnerClassPage; shared the existing pilot class lesson fixture with Storybook. Added catalog-aligned routes, a small browser-local state provider, reset, static build/deployment configuration and an independent browser verification job. No changes to published component exports or existing budgets. Work is stacked on the page-consolidation branch to preserve PR #27.

## Verification

Source review of the three canonical pages, shell, existing learner stories, CAN OS route inventory and launch entry and Becomuna route composition. Three pure state/route tests passed locally on Node 22.16.0 using source copies whose Git blob hashes were checked against the committed files (state, state.test, routes, pilot-learning). This is not the pinned Node 24 build or a browser run. Browser verification and the normal package gates are not yet accepted. Direct clone from the execution environment failed DNS resolution. GitHub Actions run 47686144700 was in progress at inspection.

## Remaining work

Recovered the original CAN OS Demo source and newer Launch Studio deployment from Netlify deployment metadata; inspected its portal, session, learning-data, workflow-store and route sources. The source references are recorded in the reference application README. Reconcile these assets into the existing catalog, complete Launch Studio and other journeys, and verify canonical API contracts. Do not claim live API, database or authorization evidence from simulation. Deploy only after a successful static build and browser run, and confirm the deployment URL.

## References

- [Existing consolidation PR](https://github.com/bryanhkelly/brentwood/pull/27)
- [Starting revision](https://github.com/bryanhkelly/brentwood/commit/e80b2ec8ccec2754382f78909cfef932814f6858)
- [Original demo revision](https://github.com/bryanhkelly/academy-union-core/tree/61ae3ab632ccf44b69470f560a971f1c7dcbcab9)
- [Newer Launch Studio deployment revision](https://github.com/bryanhkelly/can-os/commit/04a93612ef9ae2013695798194641882e9a33446)
- [Reference application](../../../../apps/reference/README.md)
