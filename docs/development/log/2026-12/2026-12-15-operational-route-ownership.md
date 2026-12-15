# Remaining operational route ownership — 2026-12-15

Baseline: `5376691e6d1045344322b3b6aec6a504637ac587`. Continue owner-directed main-first reference architecture consolidation.

- Separate learner support, classroom, business operations, and reporting/assessment route composition into four feature modules.
- Preserve original dispatch precedence (including settings and enrollment policy), route ownership, keys, authority checks, workspace context, draft persistence, curriculum preferences and update callbacks.
- Correct the exact import-formatting failure reported by CI run 49532353472; lint passed and the reference build reached browser testing.
- Keep the shell's virtual meeting and display composition and its existing classroom transition callback. No production access or data changes, dependencies or design overrides.

Verification: source-level extraction; exact-revision CI and independent acceptance required. Local full-suite execution unavailable. Existing package-size failure remains open.
