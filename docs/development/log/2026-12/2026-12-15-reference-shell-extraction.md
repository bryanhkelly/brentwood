# Reference shell extraction — 2026-12-15

Baseline: `6c3da5b8fcd0e4c972a8413a4623be459ee89ced`. Owner directed incremental main-first architecture consolidation.

- Extract the existing public access and simulated sign-in gate, retaining its exact rendered composition, persona routing, registration behavior and local session keys. The gate receives the authenticated application as a typed component rather than importing the shell.
- Move hash navigation and snapshot read/write into private reference modules. State restoration and serialization are unchanged. Fix the main.tsx formatting regression reported by verification run 49523049008.
- The previous reference application job passed; all five cross-browser checks passed. Package budgets remain failed. This slice does not change the package or claim independent acceptance.

Verification: source extraction and prior CI checked through GitHub. Local full-suite execution unavailable; exact-revision CI and independent review are required. Further shell, domain, command and test decomposition remain open.
