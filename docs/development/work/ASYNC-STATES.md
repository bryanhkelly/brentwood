# Empty, loading and error states

Priority: P1. Coordination role: Feedback architecture. Actual assignment ownership is recorded in STATE by the coordinator. Integrate on main under AGENTS.md. Scope: Unify skeletons, empty/no-results, errors, retry, denied/unavailable, onboarding prompts and pending feedback. Distinguish not loaded from empty and failed from success. Prove collection, record, dashboard and form states.

See the [assignment package](../intake/async-states/README.md) for execution evidence and acceptance requirements. Dependencies in STATE gate dependent integration, not independent authorized work. Do not redefine another family's contract. Apply all seven governance gates and remove obsolete code with consumer migration. Record exact revisions, verification and independent acceptance before closure.

## Implementation architecture

`QueryState` owns the caller-observed `QueryViewState` lifecycle: not-loaded, loading, ready/empty, error, restricted, offline, unavailable, and ready content retained through refreshing, stale, offline, partial or error feedback. `EmptyState` owns successful records, matches, first-use and unconfigured presentations. `Skeleton` owns the named text, record, list, card, table and media loading structures. `DirectoryTable`, its card presentation and `NotificationsPage` consume the same state vocabulary.

The permanent interaction contract documents retry eligibility, live-region behavior, retained content, local draft preservation and independent section recovery. `scripts/async-state-boundaries.mjs` and its fixture tests reject the deleted JSX contracts and one-off pulse placeholders; semantic selection still requires rendered and functional evidence. The existing notifications reference provides fictional local transitions without a route, backend or connectivity inference.

Status: implementation candidate, not accepted closure. The dated development log records the baseline, migration/deletion inventory, actual verification and limitations. STATE records the implementation candidate (`73ea2022`) as queued pending coordinator confirmation of ownership and review; the intake remains until independent exact-revision review and integration-owner acceptance.
