# Internal consolidation candidate slice — 2026-12-12

Status: candidate working tree on `main`, originally based on remote `main` at `93c63c469cc708876b3fb0a1b60d80fb737a2c55`. Before commit, the slice was refreshed onto `origin/main` at `eb4b146def3e78a7e73b035c063f6783706829ab`, incorporating five concurrent overlay, class-composition and verification-repair commits; both overlapping test registrations and boundary checks were retained. No open pull requests existed when the assignment started. This is an implementation slice, not independent integrated acceptance or assignment closure. The attached INTERNAL-CONSOLIDATION assignment is not registered in `docs/development/STATE.json` and has no registered intake package; that coordination gap remains with the coordinator. No parallel work registry was created.

## Baseline and architecture inventory

Baseline artifacts are preserved in `artifacts/internal-consolidation-baseline/`; final artifacts are preserved in `artifacts/internal-consolidation-final/`. The source/module inventory uses the TypeScript AST for every TypeScript module below `src`, resolves public names through `src/index.ts`, and combines the existing resolved static, dynamic and type-only dependency graph with fan-in/fan-out, branch-based complexity, repeated-behavior and structural duplicate-candidate signals.

| Signal                                       | Baseline | Candidate |
| -------------------------------------------- | -------: | --------: |
| Source modules                               |      426 |       429 |
| Production modules                           |      214 |       216 |
| Public exports                               |      697 |       697 |
| Dependency edges                             |    1,470 |     1,477 |
| Circular dependencies                        |        0 |         0 |
| Prohibited dependency edges                  |        0 |         0 |
| Oversized/high-complexity production modules |       39 |        39 |
| Structural duplicate-candidate groups        |       29 |        29 |

The candidate column is the combined tree after integrating `eb4b146d`; module and edge changes include the concurrent upstream work and are not attributed to this slice. Complexity counts one plus AST branches, loops, cases, catches, conditional expressions and `&&`/`||`/`??` expressions. Duplicate candidates group function bodies of at least 120 source bytes by AST node-kind shape after erasing identifiers and literals. Both are review signals, not quality scores, proof of semantic duplication or authorization to delete code. The remaining 29 groups are leads for subsequent semantic and rendered review; they are not fully dispositioned assignment-wide.

## Retained consolidation ledgers

### Localization string-override merge

- Canonical internal owner: `mergeStringOverrides` in `src/components/ui/core-context.ts`.
- Consumers: `mergeCoreStrings` in the same module and `mergeStrings` in `src/components/ui/full-context.ts`.
- Deleted duplicate paths: the independent one-level namespace-merge loops in those two wrappers. Each wrapper retains its own `WeakMap` cache and dictionary reachability; the shared algorithm does not merge their caches or public contracts.
- Registry identity: `localization.string-override-merge`.

### Text-entry listbox layer

- Canonical internal owner: `syncListboxLayer` in `src/components/ui/listbox.ts`.
- Consumers: `Combobox` in `src/components/ui/combobox.tsx` and `MultiSelect` in `src/components/ui/multiselect.tsx`; MultiSelect supplies its root as the outside-interaction boundary.
- Deleted duplicate paths: consumer-owned native-popover show/hide, anchor positioning, floating tracking and outside-dismissal setup. Selection, editing, focus policy and active-descendant keyboard navigation remain with the controls and existing `useListboxNavigation` owner.
- Registry identity: `interaction.text-listbox-layer`.

`INTERNAL_CAPABILITIES` in `scripts/internal-consolidation.mjs` is the single internal ownership metadata source. The existing catalog generator now emits public capability records and these internal records from the same catalog; the integrated candidate contains 325 capability records, including the existing listbox-navigation capability. `checkInternalConsolidationPractices` extends the existing component-boundary audit and rejects competing function/arrow implementations, independent localization merge loops and text-entry listboxes that bypass canonical layer composition. `tests/internal-consolidation-boundaries.test.mjs` supplies six positive/negative AST fixtures and runs in `test:foundations`.

This slice changes no public exports, component props, presentation, dependency versions or size budgets. After integrating the concurrent upstream additions, utilization reports 322 canonical components.

## Rejected candidate

A shared source-date formatting consolidation for `Timestamp` and `NotificationFeed` was implemented and measured, but not retained. It increased whole-library initial gzip by 830 bytes and patterns gzip by 691 bytes. Its changes in `recorded-time.tsx`, `notification-feed-content.tsx`, `src/entries/core.ts` and `tests/unit/core-logic.test.ts` were fully restored to baseline. No rejected formatter contract or registry entry remains; this candidate should not be reopened without a clearly better measured approach.

## Bundle measurements

Measurements compare the same retained slice with the preserved baseline using the existing bundle-size harness. Values are initial gzip bytes.

| Entry         | Baseline | Candidate | Change |
| ------------- | -------: | --------: | -----: |
| Button only   |   14,624 |    14,624 |      0 |
| Core controls |   25,400 |    25,411 |    +11 |
| Whole library |  208,111 |   208,032 |    -79 |
| Core          |   50,954 |    50,928 |    -26 |
| Patterns      |  174,466 |   174,475 |     +9 |
| Domain        |   83,125 |    83,075 |    -50 |
| Analytics     |   62,080 |    62,057 |    -23 |

Whole-library deferred gzip is unchanged at 169,520 bytes. Patterns deferred gzip increased by 2 bytes; other deferred totals are unchanged. `npm run test:size` remains nonzero because whole library, core, patterns and domain exceed their pre-existing budgets. Budgets were not changed. The provisional assignment target of 5–10 kB was not achieved; this slice establishes only a modest, reproducible reduction.

After refreshing onto `eb4b146d`, the same harness measured the combined tree against the restored implementation recorded at `9077af13`. This separate comparison prevents the concurrent overlay and class-restoration work from being counted as consolidation savings.

| Entry         | Restored implementation | Combined candidate | Change |
| ------------- | ----------------------: | -----------------: | -----: |
| Button only   |                  14,624 |             14,624 |      0 |
| Core controls |                  25,507 |             25,523 |    +16 |
| Whole library |                 208,127 |            208,080 |    -47 |
| Core          |                  51,362 |             51,342 |    -20 |
| Patterns      |                 174,503 |            174,512 |     +9 |
| Domain        |                  83,494 |             83,445 |    -49 |
| Analytics     |                  62,193 |             62,170 |    -23 |

Combined whole-library deferred gzip remains 169,520 bytes; patterns deferred gzip is 25,220 bytes, 2 bytes above the restored implementation. The same four budgets still fail.

## Original candidate verification

- `npm ci`: 577 packages installed; six moderate audit findings reported by npm.
- `npm run typecheck`, `npm run test:publish`, `npm run test:package` and `npm run build` passed; build retained 697 exports. The installed typed consumer and browser checks passed at 320 and 1280 pixels.
- `npm run test:unit`: 695/695 tests across six files. `npm run test:foundations`: 231/231 tests.
- `npm run docs:check`, `npm run docs:test` (6/6), `npm run naming:check`, `npm run reference:design` and `npm run reference:test` (164/164) passed.
- `npm run lint` exited zero with the two known analytics-owned React hook warnings in `report-workspace.tsx` around lines 194 and 215.
- `npm run reference:build` passed with 2,437 transformed modules. `npm run build-storybook` passed with 2,650 modules. `npm run test:storybook` passed all 170 files and 717 tests.
- `npm run audit:foundations` retained the baseline 269-file inventory/dispositions. `npm run audit:utilization` reported 321 canonical components.
- `npx prettier --check . --end-of-line crlf` and `git diff --check` passed. The exact `npm run format:check` command failed on 966 files across the repository under this Windows working tree because its default Prettier line-ending interpretation differs from the checked-out CRLF files; it was not weakened or repaired with a repository-wide rewrite.
- `npm run reference:browser` passed the complete journey set: public community/sign-in, home personas, adult credentials, Ask integration, async-state transitions, learner dashboard/workspace primitives, staff dashboards/records, administration, cross-workspace learner journey, page patterns and entity headers, plus the intelligence acceptance checks.
- `npm run review:foundation` captured 846 screenshots with no capture/runtime errors or document-level horizontal overflow. `npm run review:adaptation` passed all 141 views across dark, compact, enlarged-text, text-spacing, forced-colors and RTL conditions, with no reported page errors, document overflow, clipped fixed-height text or missing sampled forced-colors focus outline. These are generated review artifacts, not independent visual approval.

## Integrated verification before push

The combined tree at `eb4b146d` plus this slice passed the following checks after conflict resolution retained both the upstream overlay checks and these internal-consolidation checks:

- `node scripts/check-component-boundaries.mjs`: 1,477 dependency edges, zero cycles and zero violations. `npm run test:foundations`: 237/237 tests.
- `npm run test:unit`: 700/700 tests across seven files. `npm run typecheck`, `npm run build` (697 exports), `npm run test:publish` and `npm run test:package` passed, including installed typed-consumer and browser checks.
- `npm run docs:check`, `npm run docs:test` (6/6), `npm run naming:check`, `npm run reference:design` and `npm run reference:test` (164/164) passed. Lint retained zero errors and the two known analytics warnings.
- `npm run audit:foundations` retained 677 routed findings and their existing dispositions; `npm run audit:utilization` reported 322 canonical components.
- `npm run build-storybook` passed. `npm run test:storybook` passed all 171 files and 720 interactions.
- `npm run reference:build` passed with 2,439 transformed modules. `npm run reference:browser` passed all 11 journeys.
- `npm run test:size` produced the combined measurements above and remained nonzero only for the same four pre-existing budget failures. Budgets were not changed.

## Remaining gates

Independent architecture, API and rendered-quality review of the exact integrated revision is required. Exact-revision CI, integration-owner acceptance, visual-change approval and downstream compatibility remain open. Automated browser and axe checks are not real assistive-technology review. This slice does not claim completion of the broad INTERNAL-CONSOLIDATION assignment, disposition of every candidate, achievement of its provisional reduction target or integrated closure.
