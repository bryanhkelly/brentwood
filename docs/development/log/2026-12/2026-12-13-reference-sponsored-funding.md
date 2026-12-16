# Reference journey 13: sponsored opportunity through funding reconciliation — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `785a249b` on `main`.
- Sponsored opportunities (network curation, site recruitment, educator application, selection, deployment) and sponsored funding (award, claim, reconciled disbursement) were implemented in `opportunity-state.ts` and `opportunities.tsx` with unit coverage, but no browser journey exercised them.
- `operations.insights.tsx` is the only pinned CAN OS route mapped to `commerce.funding`, and it is an insights page rather than this workflow, so no catalog row is resolved by this slice.

## Walked and verified

The `cross-workspace-learner-journey` continues after the paid class (journey 11), using the same independent educator, site affiliation and published class:

1. The network executive publishes **Community digital skills fellowship** on **Sponsored opportunities** and distributes it to Community Learning Center.
2. The site coordinator nominates Marcus Johnson on **Opportunity recruitment**. The educator accepts the nomination and submits a local application statement.
3. The site endorses the application, simulates selection and deploys the candidate to the published **AI for Small Business · Evening cohort** class. The pipeline row shows **Deployed (simulated)** with that class.
4. The network records a $1,500 simulated award. The site submits a $600 claim with expense evidence. The network reconciles the claim after a reload, and the record shows **Reconciled (simulated)**.
5. **Partnerships & funding** intelligence shows the Community Learning Center row with $1,500 committed, $600 claimed and $600 reconciled.

## Gaps fixed

- Opportunity status and faculty affiliation showed internal values (`draft`, `published`, `none`). They now read **Draft**, **Published**, **Closed**, **Not affiliated**, **Invitation pending** and **Active**.
- Row menus were announced as "Actions for community-skills" and "Actions for candidate-1". Both tables now use readable row labels (the opportunity title, and the candidate with the opportunity).
- **Record deployment** was disabled without explanation when the educator had no active affiliation or published class at the site. An attention notice now states the prerequisites and the next steps.
- Funding records showed internal ids (`award-1`, `claim-1`). They now read **Award 1 · Community Skills Fund** and **Claim 1**.

## Verification

- `reference:test` passed 187/187; reference typecheck, focused ESLint, Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all 11 journeys. `docs:check` and `docs:test` (6/6) passed.
- Full `npm run check` and GitHub CI were not run for this slice.

## Not covered

- The external (OpenWorks-style) referral path, **Simulate not selected** and **Close opportunity** are not exercised in a browser.
- The educator's dashboard opportunity counts are not asserted.
