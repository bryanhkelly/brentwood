# 2026-12-09 — FOUNDATIONS corrective verification slice

Target: main. Source revision: `a1249863c5f4f7b77ee62a15a3946582ba2bec77`. Owner-directed activation; status remains in progress, not accepted.

- Applied the exact three-file Prettier correction emitted by [verify](https://github.com/bryanhkelly/brentwood/actions/runs/48335812272/job/148416431617).
- Corrected the ambiguous Account selector in the reference sign-in scenario without changing the test action or application behavior. [Reference CI](https://github.com/bryanhkelly/brentwood/actions/runs/48335812272/job/148416431084) matched both the Account select and Account access region.
- Explicit standard and comfortable table density now use the immutable canonical defaults rather than a separate compact mapping or a repeated literal. The implicit table density still inherits the containing scope. Added regression assertions for those paths and the layout/surface semantic spacing mappings.
- Partial source review found remaining local typography in record layout, fields, dashboard shortcuts and record matrix; these are not classified as fully migrated. Header, action, form, list/table and intelligence ownership must be reconciled before removing local presentation. Do not claim zero overrides.
- Source revision CI passed all five browser matrix jobs but failed verification, reference browser and performance. Whole-library size was 183.6 kB against 150 kB; preserve the owner-recorded deferral in [OPEN-GAPS](../../../OPEN-GAPS.md) and do not relax the budget. New revision checks, full consumer inventory, independent rendered/accessibility review and integrated acceptance are outstanding.

No change to the approved package pin, budgets, card contracts or analytics implementation. Local full build unavailable in the connector session; rely on actual exact-revision CI and independent review before closure.
