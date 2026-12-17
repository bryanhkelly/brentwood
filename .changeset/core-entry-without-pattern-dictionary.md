---
"@becomuna/brentwood": minor
---

The core entry no longer loads the complete interface-text dictionary. `Skeleton`, `Notice`, `EmptyState`, `QueryState` and `SelectionChip` read core strings only, and `useBrentwood` and `defaultStrings` move from `@becomuna/brentwood/core` to `@becomuna/brentwood/patterns`. The root `@becomuna/brentwood` export, string defaults and override behavior are unchanged. Breaking for code that imports `useBrentwood` or `defaultStrings` from `/core`; import them from `/patterns`.
