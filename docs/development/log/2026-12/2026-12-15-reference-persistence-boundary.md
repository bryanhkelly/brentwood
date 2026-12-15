# Reference persistence boundary — 2026-12-15

Baseline: `96bf534d3c10e1724e97580f143b352ca4495636`. Owner authorized incremental reference application architectural consolidation directly on main.

- Move browser-local and session storage access behind a private, injectable storage port. Migrate main, account, calendar, guidance and system announcements without changing storage keys, serialization, workflow error handling or reset scope.
- Register focused tests for key preservation, isolation, unavailable storage and direct-access regression detection. The port is not exported from the design system and is not production persistence.
- No new dependencies, visual changes, or production services. Existing domain state and browser acceptance journeys remain authoritative.

Verification: inspected all five known consumers; local full repository execution unavailable. Exact-revision CI and independent review remain required. Remaining architectural work includes typed domain persistence and command boundaries, feature decomposition, SDK contract coverage and release budget remediation.
