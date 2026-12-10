# Reference browser test as independent journeys — 2026-12-10

## Meaningful changes

- `apps/reference/browser-test.mjs` was one 2,600-line sequential script: the first failure hid everything after it. It now runs eight named journeys, split at the existing fixture resets, each in a fresh browser context: public community and sign-in; home personas; adult home and credentials; Ask integration; learner dashboard and workspace primitives; staff dashboards and records; administration routes; and the cross-workspace learner journey.
- Signed-in journeys start from the seeded fixture with the sign-in session set directly; the public journey still exercises the sign-in form. The credential artwork helper, previously defined in one section and used in another, is shared.
- Each journey checks for external network access and browser errors on its own. A failure is recorded with `failure-<journey>.png` and page state, and the run continues; the process fails at the end, naming every failed journey. `BRENTWOOD_REFERENCE_JOURNEYS` selects a subset. Assertions are unchanged.

## Verification

Local, Windows, Node 24.10.0: the full suite passed (eight journeys, 1 min 23 s). A subset run (administration routes, cross-workspace journey) passed. A deliberately injected failure in one journey was reported while the next journey still ran and passed, and the run exited non-zero. `lint`, `format:check`, `naming:check`, `typecheck` and `docs:check` passed.

## Remaining work

The cross-workspace learner journey (about 1,360 lines, 41 s) is still one dependent sequence; splitting it needs per-step fixture setup. Journeys could run in parallel contexts to shorten CI.

## References

- [Reference application](../../../../apps/reference/README.md)
