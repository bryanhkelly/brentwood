# Learner Class experience extraction — 2026-12-15

Baseline: `1440affdd74fc509773c4ad1b4e47582cda0aed5`. Continue the owner-directed reference architecture consolidation directly on main.

- Move the existing pilot Class assembly to a feature-owned module, retaining its typed input boundary, component identity, route callbacks, recorded/live instruction, knowledge checks, assignments, discussions, resources, calendar and notes.
- Remove the relocated imports from main. Keep the canonical LearnerClassPage and questionnaire implementation unchanged.
- Move the mandatory questionnaire delegation check to the new owning file and add a regression test so moving the source does not remove its enforcement.

Verification: source extraction and affected delegation rule reviewed. Local full-suite execution unavailable; exact-revision CI and independent review remain required. No package exports, dependencies, budgets or presentation behavior changed. Broader route and domain consolidation remains open.
