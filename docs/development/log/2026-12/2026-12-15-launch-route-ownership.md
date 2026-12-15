# Launch route ownership — 2026-12-15

Baseline: `e9068ad0d9539fb5e9be3ca4d1b3ca9c3e7ed747`. Continue the owner-authorized reference architecture consolidation.

- Move launch onboarding, launch workspace, legacy launch flow, website brand and website preview route composition into launch-routes.tsx.
- Keep shell-level staff route access, route resolution, navigation and shared state unchanged. The feature returns undefined only for routes it does not own; the existing fallback stays in the shell.
- Preserve existing page keys, route checks, state updates and canonical Brentwood composition.

Verification: baseline reference application and all five cross-browser CI jobs passed (run 49524749545); package budget gate remains failed. This extraction is source-reviewed, not independently accepted. Local full-suite execution unavailable; exact-revision CI is required. No new dependencies, budgets or production service changes.
