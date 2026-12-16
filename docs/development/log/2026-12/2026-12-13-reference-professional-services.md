# Reference journey 12: professional service engagement through settlement — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `0e16a7c1` on `main`.
- Independent educator professional services were implemented in `professional-state.ts` and `professional-practice.tsx` with the canonical `ProfessionalServicesPage`. They cover published services, client requests, provider acceptance, appointment slots, delivery, deliverable review and settlement, with readback on the calendar, educator dashboard and Earnings. Browser coverage only checked that the public educator profile shows a **Professional services** region.
- The pinned CAN OS route `operations.teacher-marketplace.tsx` is a site-side teacher marketplace, not this client engagement, so no catalog row is resolved by this slice.

## Walked and verified

The `cross-workspace-learner-journey` continues after the curriculum license:

1. On **Educator services**, Alex Morgan requests **Private AI coaching** and confirms **Submit provider request**. The engagement reads **Awaiting provider acceptance**.
2. On **My professional services**, Marcus Johnson opens the engagement from the row menu and accepts it.
3. The client picks **January 12, 2027 · 1:00–3:00 PM Pacific** and agrees the schedule. The provider's engagement row shows the appointment as **Scheduled**.
4. The provider records delivery. The client accepts the deliverables and records settlement, and the engagement reads **Settled** with **$150.00 simulated settlement**.
5. The client calendar for January 12, 2027 lists the appointment, and its preview reads **Professional services · Settled (simulated)**. Educator **Earnings** shows $150.00 in simulated settled service fees.

## Gaps fixed

- The service directory showed internal availability values (`published`). It now reads **Published** or **Withdrawn**.
- Service and engagement row menus were announced with internal ids. They now use the service title, and the client with the service.
- Calendar previews showed the internal engagement status (`settled`). They now use the engagement status labels.

## Full `npm run check` (run once on this checkout, `0e16a7c1` plus this slice's working changes)

- `docs:check`, `docs:test`, `lint` (0 errors; 2 existing analytics hook warnings in `report-workspace.tsx`), `naming:check`, `test:foundations` (237/237), `test:unit` (701/701), `typecheck`, `build`, `test:publish`, `test:package`, `build-storybook` and `test:storybook` (171 files, 720 tests) passed.
- `format:check` fails on this Windows checkout because `core.autocrlf=true` produces CRLF files. With `--end-of-line auto`, the only tracked failure was `docs/development/intake/reference-acceptance/SHCU-ADULT-NONCREDIT-INTAKE-V2.md`, which was formatted in a separate formatting-only commit with its wording unchanged.
- `test:size` fails. Whole library 208.1 kB gzip (budget 150 kB), core entry 51.3 kB (49.5 kB), patterns entry 174.5 kB (160 kB) and domain entry 83.4 kB (68 kB). Button-only, core controls and analytics passed. The reference app is excluded from the published package, so no slice in this series changed these figures. Performance work is out of scope under the owner direction, so this is recorded as a blocker, not changed.
- GitHub CI was not observed for this revision.

## Verification

- `reference:test` passed 188/188; reference typecheck, focused ESLint, Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed all 11 journeys (run with `BRENTWOOD_REFERENCE_PORT=4194`). `docs:check` and `docs:test` passed.

## Not covered

- Engagement cancellation, service publication and withdrawal by the educator, and the **Williams Family Bakery** and **East Bay Landscaping** clients are not exercised in a browser.
- The library page's status wording (**Settled**) and the reference list wording (**Settled (simulated)**) differ. Both are honest, and the difference is left for review.
