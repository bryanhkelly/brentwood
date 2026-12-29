# December 28 — coordinated canonical-page consumer preflight

## Meaningful changes

- The owner authorized moving all canonical page compositions and their page types from layer entries to the dedicated pages entry and migrating consumers together. The previous independent consumer job built the approved package successfully, then failed on 14 moved imports after installing the candidate archive.
- The preflight now reads the actual two installed package catalogs, computes the precise same-name/same-kind ownership delta into the pages entry, and migrates just those named imports in the disposable consumer worktree. It preserves local aliases and type-only imports, refuses unsupported or commented mixed shapes for explicit review, and asserts idempotence. It still requires the original approved consumer build, candidate provenance, lockfile, installed compliance, build, TypeScript, web tests, canonical-name migration and route-performance comparison. No production pin is modified and no gate is waived.
- The evidence records every migrated file and catalog move; unchanged or newly added exports do not qualify for the migration.

## Verification

- Three focused Node tests passed, covering exact catalog delta, mixed import aliases and types, idempotence, unaffected imports/text and refusing commented mixed imports.
- Used the actual locally installed approved Becomuna package catalog and rebuilt pages candidate; 108 value/type ownership moves were detected, with precisely the same 13 consumer source files the earlier manual migration identified. ESLint and Prettier passed.
- The rebuilt package passed installed typed-consumer builds and browser smoke at 320 and 1280 pixels with an available Chromium binary and sandbox-only loopback shim. Local smoke is not independent release approval.

## Remaining work

- Independent candidate build and consumer verification must run again with this preflight. Review visual differences. Domain and whole-library size failures remain; thresholds are unchanged. Do not promote the package or merge incompatible consumer source before all required gates pass.

## References

- [Authorized page entry contract](2026-12-28-canonical-pages-layer-contract.md)
- [Previous candidate run](https://github.com/bryanhkelly/brentwood/actions/runs/52377767754)
