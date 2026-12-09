# Architecture enforcement and regression prevention execution brief

Priority: P0. Intended coordination role: Integration owner; confirm actual ownership before starting. Main is the integration target. Read the registered specification and current repository evidence, including existing implementations, relevant PRs, CI, catalog, CAN OS parity and Becomuna integration requirements.

## Scope and required outcome

Extend existing component boundary, naming, public API, reference design and rendered tests across all families. Detect aliases, spreads, duplicate owners, obsolete contracts and overrides. Require classified candidates and measured coverage; test negative fixtures; avoid competing audit.

## Delivery gates

Follow [engineering governance](../../../ENGINEERING-GOVERNANCE.md). Inventory all affected implementations, public contracts, helpers, consumers, variants and overlap. Identify authoritative owner and explicit deletion/migration plan. Demonstrate diverse scenarios with actual Brentwood components; implement canonical reuse and enforce it with positive and negative tests. Migrate every affected consumer, remove obsolete properties and competing code, and preserve existing functional behavior. Do not introduce permanent aliases or consumer overrides. Coordinate shared files and respect analytics ownership. Dependencies in STATE are acceptance dependencies; continue independent authorized work.

## Evidence and acceptance

Record source revision, affected-consumer and deletion inventory, exact implementation revision, actual checks, rendered desktop/tablet/mobile and narrow-container evidence, accessibility/keyboard behavior, regression and boundary results. Use the existing catalog, OPEN-GAPS and development log. Independent reviewer must attempt to disprove closure and record decision and findings against exact revision. Integration owner accepts combined main and retires the assignment only after all applicable gates. Do not weaken tests or budgets or claim acceptance from source inspection. Preserve package pin and deployment authorization boundaries.
