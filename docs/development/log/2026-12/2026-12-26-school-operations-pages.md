# School operations pages

Date: 2026-12-26. The product owner directed finishing the school operations work of pull request 69.

## Meaningful changes

- Merged `cursor/school-operations-pages-4265` with main: live contracts for field trips, enrichment seasons, the school-year studio, and the family and registrar school links and action slots.
- `FieldTripsWorkspace` accepts `inviteOptions`, so staff choose an enrollment by name instead of typing an identifier.

## Verification

Typecheck, lint, format, documentation, foundation, unit and Storybook tests passed locally. The size check still exceeds its budgets for the whole library, domain and analytics entries, as it does on main.

## Remaining work

The full CI matrix has not run on this revision.
