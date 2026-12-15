# Personal enrollment command boundary — 2026-12-15

Baseline: `cafb1dd52f062efa264dbc3e28682222ad9e66d4`. Continue main-first reference architecture consolidation.

- Register personal withdrawal and transfer in the existing interaction-contract registry. Both operate on the complete reference snapshot and delegate placement/history changes to existing enrollment reducers.
- Verify operation IDs and paths against the pinned Becomuna OpenAPI revision `42c74ca162d8c0083ec8b2b2414a3e9bd59a4c9a`; mark both partial because the reference simulates identifier mapping and downstream history/seat effects.
- Correct two reference behavior gaps: a transfer cannot consume a full destination (including held seats), and releasing the source placement through transfer also promotes its waitlist. Completed placements are rejected at the command boundary.
- Return rejected command guidance inside the existing change-enrollment dialog, without closing or navigating. Add tests for replay, history, full/invalid targets, completed placements and unchanged rejected snapshots.

Verification: source review; exact-revision CI and independent acceptance required. Local full-suite execution unavailable. No new dependencies or presentation overrides. Production Becomuna semantics remain authoritative.
