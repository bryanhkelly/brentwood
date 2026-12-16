# Reference journey 12: curriculum marketplace acquisition — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `74a21a96` on `main`, alongside the concurrent journey 8 agent (whose files were not touched).
- The curriculum marketplace, site procurement and license fulfillment existed, but no browser journey exercised them, including the payment-status refresh patched in `a83c3a34`. Walked the flow as the independent educator and the site leader.
- Compared pinned CAN OS `operations.curriculum-marketplace.tsx`: browse licensed curriculum and acquire it for an authorized site.

## Defect found and fixed

- The procurement page appended its purchase and fulfillment record and its navigation after `InstitutionalPurchasingPage`, outside the page frame, so they rendered wider than and misaligned with the purchase panels.
- Fixed at the owning component: `InstitutionalPurchasingPage` gains an optional `details` slot rendered inside its frame after the purchase panels. The reference procurement page passes its record, payment-check feedback and navigation through it. This adds an optional property only; no export, token or style changed. No existing story renders this page, so coverage is the reference journey.

## Verified flow

- `cross-workspace-learner-journey` now exercises the flow end to end and reloads at the end; the license persists:
  1. The educator's published version is listed at $120 with a description.
  2. The site leader opens it from the marketplace, acquires a site license and confirms the purchase.
  3. Payment shows pending, and **Refresh payment status** reports that it still awaits seller allocation.
  4. The seller allocation is recorded and access is refreshed, showing "License active. Adoption is a separate action."
  5. The license appears in the site's licensed curriculum.
- Reviewed `curriculum-license-fulfilled.png` before and after the fix.
- Full Storybook interaction suite: 171 files, 720 tests passed. Repository `typecheck` and focused ESLint passed.
- Full `reference:browser` passed all 11 journeys.
- Catalog: `operations.curriculum-marketplace.tsx` is `reference-journey-implemented`. Its import, resources and roster sub-routes remain unresolved.

## Remaining in journey 12

- Marketplace curriculum import, resource and roster sub-routes; publisher packs (`operations.curriculum_.publishing.tsx`); professional services (`ServiceEngagementPage` single-provider flows).
- Becomuna finding: no license order, seller allocation or fulfillment operations appear in the reconciled OpenAPI document.
