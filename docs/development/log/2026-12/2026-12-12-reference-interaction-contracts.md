# Reference interaction contracts — 2026-12-12

## Baseline and scope

- Continued `REFERENCE-ACCEPTANCE` from exact revision `1c4244e2e36db6e7a4be5d4cc5e72060e98152d6` on `main` after fast-forwarding the local checkout (281 commits).
- Owner direction: standardize the reference application's operational language (queries, commands, validation, results, errors, permissions and downstream effects) so production SDK adapters can replace simulated operations without redesigning pages. This is reference application architecture, not a published Brentwood export, and it does not create a competing assignment or production API.
- SDK bindings were reconciled read-only against Becomuna `main` revision `42c74ca162d8c0083ec8b2b2414a3e9bd59a4c9a`, `packages/contracts/openapi/openapi.json` (416 operations).

## Implemented slice

- Added `apps/reference/interaction-contract.ts`: typed command contracts with identity, synthetic roles, an SDK binding (`mapped`, `partial` with gap, or `gap`), validation, idempotent-replay detection and downstream workspace effects. `executeCommand` returns `applied` (with effects), `unchanged` (with reason) or `rejected` (with a typed `precondition-failed`, `invalid-input` or `conflict` error). `commandAvailability` derives enabled state from the same rules.
- Migrated the complete distributed-Class lifecycle (`distributed-class-operations.ts`): regional release, local adoption, immutable Class pin, facilitator assignment, site confirmation, registration open/close, attendance and assessment. Removed the superseded silent-no-op functions (`distributeCurriculum`, `confirmNetworkReadiness`, `assignNetworkFacilitator`, `setNetworkRegistration`, `recordNetworkClassEvidence`) from `ecosystem-state.ts`; restoration and projection functions are unchanged.
- The organization and Local Congregation deployment pages now execute those contracts, derive every disabled state from `commandAvailability` instead of restating rules, and report the result through the canonical `Notice` (success names the changed workspaces). No component, token, style or dependency changed.
- Moved the lifecycle tests onto the contracts with explicit status, error-code and effect assertions, and added a registry test requiring every contract to declare roles, effects and an exact SDK binding or gap. The cross-workspace browser journey now asserts the polite outcome of opening registration.
- Recorded five mapped/partial bindings and three exact gaps for the API reconciliation owner in `apps/reference/README.md`.

## Verification

- `reference:test`: 167/167 passed.
- `reference:build` passed (2,443 modules). `reference:design`: 0 direct violations, 0 inherited fixture findings. Repository `typecheck` passed. Focused ESLint passed for all changed sources.
- Focused `cross-workspace-learner-journey` passed (80 s) including the new outcome assertion. Full `reference:browser` passed all 11 journeys.
- `docs:check`, 6/6 `docs:test`, `naming:check` and 3/3 `test:level-zero` passed. Prettier passed on the LF content of every changed file; the Windows working copy's CRLF line endings produce repository-wide warnings unrelated to this slice.
- Not run in this slice: full `npm run check` package-size budgets and Storybook interaction tests in a clean LF checkout. No library source changed. The previously recorded package-size failures remain open under their owning performance work; no threshold was changed.

## Remaining acceptance

Remaining state modules still use direct transition functions and must migrate family by family (Program publication, enrollment, assignments/assessment, academic records, credentials, commerce, communications). Exact-revision CI, independent review and integration-owner acceptance remain required. No production readiness, authorization or API coverage is claimed.
