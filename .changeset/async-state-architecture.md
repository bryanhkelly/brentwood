---
"@becomuna/brentwood": minor
---

Unify content loading, empty, failure and recovery around `QueryViewState` and `QueryState`.

- Add not-loaded, restricted, unavailable, offline and retained ready states, including refreshing, stale, partial and retained-error feedback.
- Preserve retained content during recovery and provide structured, accessible, reduced-motion-aware skeletons.
- Distinguish empty records, no matches, first use and missing configuration through `EmptyState`.

**Breaking**

- `QueryState` now consumes `state`; its separate `restricted`, `loading`, `error`, `isEmpty` and `retained` props are removed.
- `DirectoryTable` consumes `state`; its separate `restricted`, `loading` and `error` props are removed.
- `EmptyState` and `Skeleton` no longer accept `className` presentation overrides.
- `NotificationsPage` consumes an optional `state` for its activity region; its separate `loading` and `error` props are removed.
- `queryProps` returns the discriminated `state` contract. `RetainedQueryState`, `QueryViewState` and `SkeletonKind` are public types.
