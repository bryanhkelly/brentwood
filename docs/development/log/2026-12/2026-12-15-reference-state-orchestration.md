# Reference identity and state orchestration — 2026-12-15

Baseline: `cb9f939f902f92921bb8f23ec2ac3aeb47d3ad58`. Continue the owner-authorized reference architecture work.

- Extract selected fictional identity into a shared hook and centralize legacy session keys behind a typed session port consumed by the access gate and shell.
- Extract snapshot restoration, launch/notification reconciliation, persistence failure state and account preference writes into one state orchestration hook. Preserve the existing update ordering and error handling, and share the same preference writer for direct edits and recent destinations.
- Add focused session-port regression coverage to the registered reference test suite. No new dependencies, visual overrides or production service access.

Verification: source-level migration and prior CI reviewed. Run 49524105577 identified an unused persona import after gate extraction; removed in this slice. Reference build reached browser execution; package budgets still failed. Local full-suite execution unavailable. Exact-revision CI, browser acceptance and independent review remain required. This does not complete domain decomposition or API reconciliation, and does not waive release budgets.
