# Institutional and shared route ownership — 2026-12-15

Baseline: `68de54547572a4f6a0c7bbb5bbf6e47e2cf5e8e6`. Continue owner-directed reference architecture consolidation.

- Extract program creation, institutional administration, site operations, catalog, institutional settings and enrollment policy composition into institution-routes.tsx.
- Extract shared communications, learner records, assignments, calendar and related workspace composition into shared-routes.tsx.
- Preserve the existing dispatch order, role gates, effective institution authority, state and preference callbacks, page keys and canonical components. No change to production authorization.

Verification: baseline lint and formatting passed and reference browser execution was in progress when inspected (run 49526576874). Source-level migration reviewed; exact-revision CI and independent review remain required. Local full-suite execution unavailable. Existing package-size budget failure is not waived.
