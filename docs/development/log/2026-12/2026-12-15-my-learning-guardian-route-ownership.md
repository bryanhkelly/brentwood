# My Learning and guardian route ownership — 2026-12-15

Baseline: `1eed7a567d0742d230321139e80097ac0db3dff9`. Continue owner-directed main-first reference architecture consolidation.

- Extract personal and student My Learning composition, program progress, skills, portfolio, history, goals, and discovery sections into my-learning-routes.tsx.
- Extract family workspace and selected learner details into guardian-routes.tsx, retaining the existing family learner availability check and record links.
- Move exclusively owned recommendations and learning projections to the feature while preserving shared state, preference and enrollment callbacks.
- Correct the exact formatting failure in learner-dashboard-routes.tsx reported by CI run 49527351543. That revision passed the reference application and all five cross-browser jobs; package-size budgets remain failed.

Verification: source-level extraction; exact-revision CI and independent review are required. Local full-suite execution unavailable. No new dependencies, presentation overrides, production services, or budget waivers.
