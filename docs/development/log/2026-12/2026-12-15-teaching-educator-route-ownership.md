# Teaching and educator route ownership — 2026-12-15

Baseline: `e5687f1f8f622af0b3015f644b35ec6a70f0b6d4`. Continue owner-directed reference modularization directly on main.

- Extract academic scoring/issuance, teaching workspace, instructor and facilitator Class routes into teaching-routes.tsx.
- Extract professional practice, educator delivery, curriculum, opportunities, licensing, agreements and faculty route composition into educator-routes.tsx.
- Retain shell authorization and existing branch order, including the exact staffClass predicate. Preserve page keys, callbacks, account pane preferences and existing components.
- Apply exact formatting remediation reported by CI run 49525758896 in launch-routes.tsx.

Verification: source-level extraction; baseline build reached reference browser execution. Local full-suite execution unavailable; exact-revision CI and independent review required. Package-size budgets remain failed. No new dependencies, presentation overrides or production services.
