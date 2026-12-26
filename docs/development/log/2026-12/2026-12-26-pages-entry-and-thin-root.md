# December 26 — pages entry, thin published root, namespace strings

Implements the size recipes that move page compositions off `/patterns`, publish a thin root aggregate, and load domain and page-only interface text with the modules that read it. Size budgets were left unchanged. No visual-ledger approval and no package pin change.

## Changes

- Pattern-layer page compositions now export from `src/entries/pages.ts` and `@becomuna/brentwood/pages`. Layout primitives such as `PageFrame`, page navigation and studio layout stay on `/patterns`.
- The published root `@becomuna/brentwood` re-exports `/core`, `/patterns`, `/domain` and `/analytics` only. The in-repo `src/index.ts` aggregate still re-exports pages so Storybook and the reference app keep working.
- `classroom` and `education` strings register from the domain modules that read them. `accountSessions` strings register from the account-sessions page module. The patterns dictionary no longer carries those namespaces. Registration is a called export, so bundlers keep the dictionaries instead of dropping a side-effect-only import.
- Catalog `entryPoint`, package smoke, boundary checks and package exports include `/pages`. Frozen page names remain in the catalog and freeze list; smoke resolves them from `/pages`.

## Verification

- Local Node 24: docs, lint, format, naming, foundations (246), boundaries, typecheck, unit (1,087), `pages:contracts`, `test:publish`, `test:package`, Storybook build and Storybook interactions (1,106) passed.
- `npm run test:size`: Button 14.6/16, core controls 25.8/28, core 42.0/49.5 and patterns 136.1/160 passed. Whole library 192.0/150, domain 95.5/68 and analytics 77.8/63 still fail. Pages entry measured 236.4 kB gzip with no budget.
- `npm run reference:browser` passed after the registration fix. The first candidate dropped the domain and page string modules during bundling, which blanked signed-in reference routes.
- Compatibility against the approved pin passed with the existing ledger. Page compositions added after that pin are not in the baseline catalog.
- Exact-revision CI is required before any clearance claim. Implementing-agent checks are not acceptance.

## Remaining work

- Becomuna and other root consumers that import page compositions must move those imports to `@becomuna/brentwood/pages`.
- Domain and analytics size budgets remain failed. Recipes that defer those layers were not part of this slice.
- Independent review of the exact integrated revision.
