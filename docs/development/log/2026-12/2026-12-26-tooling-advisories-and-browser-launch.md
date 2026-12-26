# December 26 — tooling advisories and the reference browser launch

Revisions `51834dfd80873f0842b33677ef8f202dd4122c51` (tooling) and the commit that adds this entry (browser launch).

## Changes

- Vite 8.3.4 to 8.3.8, for the critical [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7). Vitest and its browser packages 5.0.4 to 5.0.5, for [GHSA-p458-7748-mcp3](https://github.com/advisories/GHSA-p458-7748-mcp3). These are patch releases of existing development dependencies. The published package's runtime dependencies are unchanged.
- `reference:browser` launches through `chromiumLaunchOptions`, so `BRENTWOOD_CHROMIUM_EXECUTABLE` applies to it as it does to the other browser checks. This comes from `claude/eager-mendel-wd1mvf` at `bc31acd9`. The rest of that branch repaired the same calendar regressions already fixed on main, so it is retired as tag `archive/claude/eager-mendel-wd1mvf`.

## Verification

- Clean `npm ci` from the new lockfile.
- All 14 `reference:browser` journeys and 1,108 of 1,108 Storybook interactions passed.
- Documentation, page contracts, reference pages, design and state tests, lint, format, naming, foundations, unit, typecheck, build, `test:publish` and `test:package` passed.
- `test:size` is unchanged: the whole-library, domain and analytics budgets still fail, the known exception under WS-ECOSYSTEM-STABILIZATION.

## Remaining work

- Two moderate advisories remain, in `glob` 13 and its `minimatch` 10. They reach the repository only through Storybook's docgen plugin, which does not yet accept a fixed version.
