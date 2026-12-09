# 2026-12-09 — FOUNDATIONS corrective verification slice

Target: main. Source revision: `a1249863c5f4f7b77ee62a15a3946582ba2bec77`. Owner-directed activation; status remains in progress, not accepted.

- Applied the exact three-file Prettier correction emitted by [verify](https://github.com/bryanhkelly/brentwood/actions/runs/48335812272/job/148416431617).
- Corrected the ambiguous Account selector in the reference sign-in scenario without changing the test action or application behavior. [Reference CI](https://github.com/bryanhkelly/brentwood/actions/runs/48335812272/job/148416431084) matched both the Account select and Account access region.
- Explicit standard and comfortable table density now use the immutable canonical defaults rather than a separate compact mapping or a repeated literal. The implicit table density still inherits the containing scope. Added regression assertions for those paths and the layout/surface semantic spacing mappings.
- Partial source review found remaining local typography in record layout, fields, dashboard shortcuts and record matrix; these are not classified as fully migrated. Header, action, form, list/table and intelligence ownership must be reconciled before removing local presentation. Do not claim zero overrides.
- Source revision CI passed all five browser matrix jobs but failed verification, reference browser and performance. Whole-library size was 183.6 kB against 150 kB; preserve the owner-recorded deferral in [OPEN-GAPS](../../../OPEN-GAPS.md) and do not relax the budget. New revision checks, full consumer inventory, independent rendered/accessibility review and integrated acceptance are outstanding.

No change to the approved package pin, budgets, card contracts or analytics implementation. Local full build unavailable in the connector session; rely on actual exact-revision CI and independent review before closure.

## Consumer migration checkpoint

Added the canonical Typography strong weight (size and line height unchanged), migrated explicit emphasis in learner class, profile, directory, enrollment, administrative and registrar/program pages; migrated field descriptions/errors, dashboard shortcuts, record fact labels and matrix detail text. Storybook now checks computed emphasis size, line height and weight. Native labels and description-list semantics remain intact. Some text line heights now intentionally follow the semantic role instead of local utilities. Full inventory and zero-override acceptance remain outstanding; do not represent this checkpoint as final acceptance. The owner-deferred performance gate remains unchanged.

Reconciled main `506741fa3c56c84c055b20649c51f8657c6c7c62`: nine ACTIONS paths, no overlap with the nineteen FOUNDATIONS paths. Prior corrective CI [run 48338919695](https://github.com/bryanhkelly/brentwood/actions/runs/48338919695) reports page-review success, four browser successes, Firefox cancelled, performance 183.6 kB / 150 kB, and a reference test timeout at Start event. The timeout is a different failure from the corrected Account locator; event lifecycle ownership must be reconciled without weakening tests. The combined revision requires fresh CI and independent review.

Reference lifecycle: both organizer transitions now await the existing Create event control before navigating to the persona-neutral event detail. This addresses a suspected hash-route synchronization race; original Start event, attendance, completion and reporting assertions remain intact. Confirm in fresh CI; do not treat this diagnosis as a proven fix until the full journey passes.

## 2026-12-09 subsequent verification

[Run 48340258889](https://github.com/bryanhkelly/brentwood/actions/runs/48340258889) on `544e59620e5e2b1202d16e7d3f731602d5f9edfd` passed all five cross-browser jobs and page review. Reference progressed beyond event delivery and stopped at the obsolete concatenated national completion text. Preserve the same expected counts (2, 3 and 9); assert the existing metric label and value within one card rather than a removed text format. ACTIONS button story lint failed on the noninteractive parent click observer; observe native bubbling in the test instead, keeping the disabled-link activation and propagation checks. Shared metric layout now uses semantic label/caption weights and the existing metric emphasis tokens; remove the redundant hero utility sizes. Exact-revision CI is still required, including the deferred whole-library performance gate (183.8 kB / 150 kB). No acceptance or pin change.

Additional consumer migration: account settings, assistant messages and workspace, collaboration, credential, entity relationships, import review, learner/teacher dashboards, people directory, and workflow map. Added a scoped static regression check for literal size, weight and leading overrides on non-analytics Typography uses. This is a narrow enforcement check, not a system-wide zero-override claim; native element styling, dynamic class expressions, other token consumers and analytics-owned paths remain to be classified.

## Broader source audit and native migration

Migrated native form legends, communication field labels, form error summaries, education validation errors and record metadata to existing semantic typography. Preserved fieldset, legend, native label and description-list semantics. RecordFacts gaps and SettingsList internal row padding now consume canonical density-aware spacing. Added a nested compact/standard Storybook scenario that checks restored layout gap, surface padding and settings row padding.

Added `npm run audit:foundations` with a revision-bound source report, CI artifact publication, AST expression inspection and fixture coverage. The report records native text, local spacing, explicit canonical contract overrides, token definitions, inline styles and unresolved/spread candidates across component and reference TSX. It assigns proposed ownership, not confirmed dispositions. No candidate count or independent acceptance is claimed until the job executes. Prior CI formatting failures in four files were corrected using the exact emitted diff from run 48364702829. The 150 kB whole-library budget is unchanged.

## Owner-directed main integration

PR #49 merged as development checkpoint `9b78de54eedc22a47dadf0ca67cc9d79fb39347b` on explicit owner instruction. Continue on main. This is not independent acceptance or package promotion. Retrieved audit artifact 16315420882 for revision fcae360: 248 files, 1,508 candidates. Resolved both reported explicit typography overrides (SelectionCard Label and teaching dashboard tracking). Migrated notification rows, attachment summaries, disclosure text, master/detail rows and scheduling legends to semantic typography; moved selected spacing to canonical tokens. Strengthened the hard gate to cover detected typography/spacing overrides and local token definitions across all production component families, without analytics exclusions. Remaining native/type/spacing candidates and unresolved expressions need item-level disposition. Run 48365882921 passed all five browser matrices and page review, but verify failed formatting (exact scanner diff corrected here), reference failed at Open Saving after the completion metric assertion, and performance remains over budget. Do not mark accepted.

### Native fieldsets and dynamic geometry review

Migrated additional date-range, segmented choice, collection settings, entity selection, relationship, launch planning, outreach, record review and calendar labels/legends to canonical roles. Replaced native fieldset vertical rhythm with the existing standard spacing token wherever those reviewed components used the repeated literal spacing. Preserved hidden legends and input associations. Calendar event labels and scheduling validation now use semantic text and FieldError respectively.

Reviewed all six unresolved inline-style findings from artifact 16315420882. These are implementation dispositions, subject to independent owner confirmation, not audit exclusions:

| Finding | Disposition | Evidence and acceptance |
| --- | --- | --- |
| ui/combobox.tsx listbox floatingStyle | Legitimate shared geometry | Imported from ui/floating.ts; fixed position, auto inset, margin reset, shared placement tracks viewport. Verify anchored layer placement and keyboard access. |
| ui/menu.tsx menu floatingStyle | Legitimate shared geometry | Same shared placement implementation; verify clipping, viewport repositioning and keyboard behavior. |
| ui/multiselect.tsx listbox floatingStyle | Legitimate shared geometry | Same shared placement implementation; verify narrow viewport, selection and focus. |
| ui/tooltip.tsx tooltip floatingStyle | Legitimate shared geometry | Same shared placement implementation; verify visible tooltip and anchor alignment. |
| workspace/calendar-views.tsx day column height | Legitimate time geometry; CALENDAR / PHYSICAL-LAYOUT review | Derived from number of displayed hours multiplied by the same 64px scale used by time rows and event positioning. Verify timed overlap, resizing and responsive rendering. |
| workspace/schedule-week.tsx CalendarEventPreview link style | Requires scoped contract review | Passes button.style to canonical Link. Current calendar caller uses time and lane coordinates; the public prop type is broader than those coordinates. Coordinate with ACTIONS and PHYSICAL-LAYOUT to narrow the contract without disrupting positioning or destination semantics. |

The remaining inline spacing candidate (report tree indentation, depth * 16) belongs to INTELLIGENCE/LISTS-TABLES; use a canonical spacing-derived indent while preserving hierarchy and RTL. No blanket exception or change to acceptance gates.
