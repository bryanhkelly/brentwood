# Canonical card closure

Integrate on main. Implementation checkpoint: `1e134be1823f27bf5cc6fd88fbcddbe74e01573c`. Verification run 48301405213 failed. Retrieve exact failed jobs before changing code. Do not restore removed legacy properties to resolve regressions. Previous whole-library size failure remains subject to owner-deferred optimization; do not change budgets.

Complete the canonical EntityCard and PersonCard migration, including public types, every source consumer, Storybook, browser selectors, catalog and downstream integration evidence. Verify ordinary, credential, selection, metric and media cards share foundation geometry; coordinate analytics changes. Migrate remaining person-specific visual compositions to PersonCard. Classify every anonymous surface candidate, remove actual duplicate cards and verify no overrides. Strengthen AST enforcement for aliases, arrow functions, indirect props and obsolete contracts. Use existing component boundary checker and generated inventories, not a competing audit.

Extend the existing collection contract only where demonstrated: bounded, fill, shelf, featured, list and ranked arrangements. Verify sparse, large and narrow collections, long titles, square content, media fallbacks, multiple actions, explicit navigation and no nested interactive content. Primary card actions align lower inline-end. Retain native semantics for selection and specialized cards.

Apply all seven independent acceptance gates in [engineering governance](../../ENGINEERING-GOVERNANCE.md). Card closure is not achieved by the existing commit. Record exact passing revision, measured conformance counts, reviewed candidate dispositions, interaction and responsive browser evidence, accessibility findings and independent reviewer approval. Resolve regressions and coordinate with page architecture, calendar PR 44 and intelligence PR 41. Do not close this assignment until integration-owner acceptance.

## Implementation and candidate dispositions — 2026-12-09

Implementation revision: `3d4fac14ffab61f35430276e827a4b45c5aea69c`, [PR 46](https://github.com/bryanhkelly/brentwood/pull/46), target main. Retain active intake and independent acceptance requirements.

The generated inventory from `13f1bf648acf518ce41818c830d62b25761d2006` (run [48314096472](https://github.com/bryanhkelly/brentwood/actions/runs/48314096472), verification-evidence artifact 16290892653) contained 18 named implementations using the shared foundation, 1,165 dependency edges, zero cycles, zero boundary violations and 83 surface/spread candidates. These counts apply only to that revision. The following dispositions cover all 83 entries in that exact generated inventory; paths are relative to `src/components/` and line numbers are from that revision. Six actual duplicate compositions were migrated in the implementation revision above; 76 non-card surfaces retain their semantic owners; one typed internal delegation is retained. Re-run the existing checker and reconcile the new inventory before acceptance.

| File | Candidate lines | Disposition |
| --- | --- | --- |
| ui/modal.tsx | 82 | Retain modal dialog |
| ui/multiselect.tsx | 209 | Retain selection indicator |
| ui/segmented-control.tsx | 38 | Retain segmented control |
| ui/structured-fields.tsx | 224 | Retain repeatable editable form item |
| workflow/guided-setup-shell.tsx | 48, 132 | Retain step indicator and workflow shell |
| workflow/user-flow-map.tsx | 45 | Retain ordered stage/node diagram |
| workspace/account-access-page.tsx | 86 | Retain account form |
| workspace/account-settings.tsx | 112, 160, 221, 222 | Retain settings category, navigation and two density schematic shapes |
| workspace/activity-hero-frame.tsx | 16 | Retain dedicated featured activity hero |
| workspace/assistant-workspace-page.tsx | 451 | Retain composer form |
| workspace/calendar-views.tsx | 170, 327, 335, 339, 450 | Retain calendar scroll areas, time/day headers and week sections |
| workspace/communication-fields.tsx | 513 | Retain expandable discussion thread with reply composer and disclosure semantics |
| workspace/communications-pages.tsx | 321 | Retain composer dock |
| workspace/context-tray.tsx | 62, 84 | Retain drawer header and footer |
| workspace/conversation-studio.tsx | 173 | Retain compose form |
| workspace/dashboard-layout.tsx | 107 | Retain compact navigation shortcut action |
| workspace/directory-table.tsx | 180 | Retain table container |
| workspace/disclosure-section.tsx | 38 | Retain disclosure section |
| workspace/entity-relationships.tsx | 49 | Retain relationship list |
| workspace/facilitated-learning.tsx | 95, 102, 164, 255, 409, 482 | Retain device pairing, code, join, shared playback, prompt and response controls |
| workspace/file-uploader.tsx | 125, 342, 407 | Retain file list, drop zone and replacement input |
| workspace/geographic-evidence.tsx | 31 | Retain analytics map SVG |
| workspace/guidance-patterns.tsx | 86 | Retain help dock header |
| workspace/import-review.tsx | 159 | Retain reconciliation form |
| workspace/institutional-settings-page.tsx | 22 | Retain settings form |
| workspace/launch-workspace-page.tsx | 268 | Migrated milestone card to EntityCard and CardCollection |
| workspace/learner-class-page.tsx | 103, 320 | Retain delivery interaction panel and mini-player overlay |
| workspace/learner-records-pages.tsx | 84 | Migrated summary to OperationalMetricCard and CardCollection |
| workspace/link-sharing.tsx | 204 | Retain QR sharing panel |
| workspace/master-detail-workspace.tsx | 71 | Retain workspace shell |
| workspace/my-learning-page.tsx | 143 | Migrated progress metrics to OperationalMetricCard and CardCollection |
| workspace/panel-frame.tsx | 31 | Retain canonical panel owner |
| workspace/participation-pages.tsx | 21, 66, 132 | Retain permissions, survey administration and feedback forms |
| workspace/product-shell.tsx | 493, 529, 570, 603 | Retain shell navigation, header and dock regions |
| workspace/query-state.tsx | 44 | Retain loading status |
| workspace/record-layout.tsx | 16, 77, 234, 281 | Retain attribution media, header, activity region and definition-list facts |
| workspace/record-layout.tsx | 173 | Migrated profile metrics to OperationalMetricCard and CardCollection |
| workspace/record-layout.tsx | 471 | Retain typed PersonCard-to-EntityCard delegation; excludes title, leading and subtitle and inherits no geometry override props |
| workspace/record-matrix.tsx | 92 | Retain table |
| workspace/record-workflow.tsx | 282 | Migrated evidence records to EntityCard and CardCollection; preserve attachment/review authorization |
| workspace/rich-content-editor-fields.tsx | 123 | Retain editable block form |
| workspace/rich-content.tsx | 212 | Retain revision document viewer |
| workspace/schedule-week.tsx | 135 | Retain schedule entry list |
| workspace/scheduling-fields.tsx | 432 | Retain availability table cell |
| workspace/shared-reference-pages.tsx | 36 | Retain activity evidence panel |
| workspace/shared-reference-pages.tsx | 71 | Migrated offering preview to EntityCard and CardCollection; program name becomes heading |
| workspace/site-leader-dashboard-page.tsx | 68 | Retain dedicated operational-readiness interaction panel |
| workspace/site-operations-pages.tsx | 12 | Retain page form section |
| workspace/student-care-pages.tsx | 14 | Retain page form section |
| workspace/studio-layout.tsx | 36, 54, 57, 61 | Retain toolbar and layout regions |
| workspace/system-announcement-channel.tsx | 51 | Retain status channel |
| workspace/text-annotations.tsx | 67 | Retain annotation editor |
| workspace/visual-choice-fields.tsx | 122 | Retain form preview |
| workspace/workspace-link-navigation.tsx | 23 | Retain native navigation |
| workspace/workspace-panel.tsx | 22 | Retain native navigation |

Earlier run [48314425263](https://github.com/bryanhkelly/brentwood/actions/runs/48314425263) on `b20304faa575bb0e7288041cec648b918fd1ad85` passed all five browser matrix jobs and page-review. Card artifact [16291144344](https://github.com/bryanhkelly/brentwood/actions/runs/48314425263/artifacts/16291144344) contains 27 captures (three stories at nine widths, 320–2560), zero reported capture errors and zero document overflow. The verify job failed only the displayed formatting check; that exact formatting correction is included in the later implementation revision. Full verification remains pending for the later revision.

The inherited reference browser timeout at National initiative completions and whole-library size failure remain integration blockers. Coordination recorded on PRs 41 and 44. No budget changes, production package pin changes, merge, or self-approval. Downstream isolated-consumer evidence, latest-revision browser/capture results, accessibility review, independent review and integration-owner acceptance remain required.
