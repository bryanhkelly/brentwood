# Core entry without the pattern dictionary

Date: 2026-12-17. Source: main `c54e19c`. Branch `claude/elegant-ritchie-em7t4v`.

The `performance` job has failed on main since the layer entries were published. The Core entry measured 53.0/49.5 kB gzip because `Skeleton`, `Notice`, `EmptyState`, `QueryState` and `SelectionChip` read the complete dictionary through `useBrentwood`, and `/core` exported `useBrentwood` and `defaultStrings`.

## Meaningful changes

- `sharedCoreStrings` now holds the few strings core components read: `forms.recommended`, `common.retry`, `common.lastUpdated`, `common.dismissNotice`, `status.query` and `status.empty`. The pattern dictionary references them, so each default has one source.
- The five core components use `useCoreBrentwood`. Overrides merge exactly as before.
- New types-only module `ui/string-types.ts` holds `BrentwoodStrings`, `BrentwoodStringOverrides` and `BrentwoodSettings`, so core names the complete string shape without loading the dictionary.
- `ui/full-context` (`useBrentwood`, `defaultStrings`, `mergeStrings`) is classified pattern. `useBrentwood` and `defaultStrings` are exported by `/patterns` instead of `/core`. Pattern modules import them from `full-context`; `provider.tsx` re-exports types only.
- The root aggregate's export set is unchanged, so the compatibility ledger and Becomuna are unaffected. Changeset: minor, breaking only for `/core` imports of the two moved values.
- No budget changed.

## Verification

- `npm run test:size`: Core entry 41.8/49.5 kB (was 53.0), Core controls 25.8/28 kB, Button 14.6/16 kB pass. Whole library 214.9/150, Patterns 178.0/160, Domain 88.3/68 and Analytics 63.9/63 kB still fail.
- `node scripts/check-component-boundaries.mjs`: 1511 edges, 0 cycles, 0 violations.
- `npm run typecheck`, lint (2 existing warnings in `report-workspace.tsx`), Prettier, naming, docs:check: pass.
- `npm run test:unit`: 718 passed, with new assertions that core-only strings equal the complete defaults and exclude pattern namespaces. `npm run test:foundations`: pass.
- `npm run build`, `test:publish`: pass. `test:package` passed its installed-consumer stage; its browser stage needs CI's Playwright browser.

## Remaining work

- Whole library, Patterns, Domain and Analytics budgets: see [OPEN-GAPS](../../../OPEN-GAPS.md) item 5. Closing them needs owner direction on page compositions (on-demand loading or a separate entry) and on tailwind-merge; no budget may be raised.
- Independent review of the exact integrated revision.

## References

- [Component API standard §7](../../../COMPONENT-API-STANDARD.md)
- [DECISIONS](../../../DECISIONS.md)
