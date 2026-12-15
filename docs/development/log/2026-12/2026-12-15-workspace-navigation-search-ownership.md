# Workspace navigation and search ownership — 2026-12-15

Baseline: `fc635b07e09d58cc4916a75c30cc810939e62e91`. Continue the owner-directed reference architecture consolidation on main.

- Move role-specific navigation and navigation categories into workspace-navigation.ts.
- Move the searchable record index, route/persona filter, result identities, matching, recent-destination parsing and existing workspace commands into workspace-search.ts.
- Extract the existing delayed, cancellable recent-destination preference persistence into use-recent-destinations.ts.
- Apply the exact My Learning formatting remediation from CI run 49529348269.
- Preserve shell authorization, query dialog ownership, command dispatch, route precedence, visible labels, recent-history cap and canonical presentation.

Verification: source-level migration; exact-revision CI and independent acceptance remain required. Local full-suite execution unavailable. Package-size budget failures remain open. No dependency, visual override, production service, or budget change.
