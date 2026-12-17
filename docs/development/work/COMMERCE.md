# WS-COMMERCE: Commerce presentation and purchase recovery

## Outcome

Use InstitutionalPurchasingPage and the existing billing composition. Keep commerce-state.ts confined to reference simulations. Verify beneficiary changes, review, declined payments, unknown outcomes, paid orders awaiting access and partial refunds. Disable duplicate submission while awaiting readback. Preserve the export freeze, visual review and package budgets.

## Acceptance

Follow the [assignment](../intake/commerce/README.md). Reconcile every consumer against the scoped API. Require persisted readback, denied access, retry and recovery evidence for applicable workflows. Keep synthetic and live evidence separate. See the [initial review](../log/2026-12/2026-12-16-commerce-recovery.md).

Verify the shared experience on mobile, tablet and desktop, including failure, retry, keyboard and restricted states. Record exact approval before adoption.

## Consumer evidence

[Becomuna #206](https://github.com/bryanhkelly/becomuna/pull/206) uses the pinned RecordFacts component for accepted institutional orders. Preserve exact unit price, quantity, currency and order references. [Becomuna #210](https://github.com/bryanhkelly/becomuna/pull/210) is the separate organization marketplace review. Verify order confirmation without implying settlement or access.
