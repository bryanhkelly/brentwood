# Reference journey 11: independent educator paid class, payment and settlement — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `80ecc950` on `main`.
- Browser coverage of the independent educator (Marcus Johnson) stopped at one free class: faculty onboarding, curriculum publication, proposal, site approval, publication and learner registration. Commercial agreements, tuition, simulated payment, site settlement and educator earnings were implemented in `educator-state.ts` and `educator-commerce.tsx` but never exercised in a browser.
- The pinned CAN OS route list has no independent educator earnings or settlement page, so no catalog row is resolved by this slice.

## Walked and verified

The `cross-workspace-learner-journey` now adds a second, paid class alongside the free one:

1. The site sends a revenue-share offer (30% to the site) on **Faculty agreements**, and the educator accepts it on **My agreements**. The agreement history shows it as **Current**.
2. The educator proposes **AI for Small Business · Evening cohort** at $40 tuition, and the site approves it. The educator then selects and publishes the class from a portfolio that now holds two classes.
3. The learner registers from the site website through **Review simulated payment** and **Simulate payment**.
4. Educator **Earnings** shows the ledger row as collected, with $12.00 to the site and $28.00 to the educator.
5. The site records the settlement, and after a reload the educator ledger shows **Settled (simulated)**.

No product defect was found; the behavior was correct but unverified.

## Verification

- Full `reference:browser` passed all 11 journeys. Focused ESLint and Prettier passed. Only `browser-test.mjs` changed.

## Not covered

- Facility-rental, contracted and sponsored agreement models, and settlement blocked by facility charges, are not exercised in a browser.
- Educator dashboard metrics (**Settled payments**) are not asserted.
