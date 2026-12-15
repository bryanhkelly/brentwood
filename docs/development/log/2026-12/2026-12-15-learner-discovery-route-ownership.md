# Learner dashboard and discovery route ownership — 2026-12-15

Baseline: `72b81eee4ad0fbe76a642454ee50b3d2891a063a`. Continue main-first reference architecture consolidation.

- Extract student and adult learner dashboards into learner-dashboard-routes.tsx, including the existing learner momentum projection and the canonical dashboard composition.
- Extract signed-in public institution, site, faculty, program and Class routes into public-discovery-routes.tsx, preserving direct registration, capacity, held seats, waitlist, preferences, sharing and follow actions.
- Retain shell authorization and dispatch precedence, the existing query projections, state transition callbacks, page keys and browser navigation. Public anonymous entry stays in reference-gate.tsx.
- Do not change components, dependencies, production authorization or release budgets.

Verification: source-level extraction reviewed. Local full-suite execution unavailable; exact-revision CI and independent acceptance remain required. Existing package-size failure is not waived.
