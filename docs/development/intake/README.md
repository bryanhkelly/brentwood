# Transient assignment intake

This directory follows Becomuna's transient assignment intake convention. It is not a second backlog, standing instruction source or acceptance register. [AGENTS.md](../../../AGENTS.md), [development coordination](../README.md), [STATE.json](../STATE.json) and [engineering governance](../../ENGINEERING-GOVERNANCE.md) remain authoritative.

Each assignment has a descriptive directory, a README with a copy-ready activation prompt and an EXECUTION-BRIEF.md describing scope, dependencies and acceptance evidence. The registered flat work specification remains the active assignment contract. The coordinator ensures the package exists on main, registers its entry point and actual owner in STATE, and dispatches the work ID and entry path. Queued work is not assigned. When implementation evidence exists but an owner or independent reviewer has not been confirmed, retain the evidence in the registered record and confirm disposition before dispatching more implementation. Update the owning record and permanent contracts with each meaningful slice; do not infer acceptance from code or CI alone. Preserve existing work and continue independent authorized work through documented blockers.

## Standard activation

You are explicitly assigned the named work ID in bryanhkelly/brentwood. Retrieve its registered intake README.md from main, read the linked execution brief, work specification and governing contracts, and begin actual authorized implementation. Main is the sole integration baseline. Implement coherent, independently verifiable slices directly on main under the main-first rule; preserve concurrent work, migrate all consumers, delete obsolete contracts, run applicable checks and produce rendered evidence. Refresh main before each commit and before starting dependent or subsequent work. Do not implement against unmerged predecessor contracts. Continue only independent, non-overlapping authorized work through downstream blockers. Independent review and integrated acceptance are mandatory.

The [main-first integration rule](../../ENGINEERING-GOVERNANCE.md#main-first-integration-and-progression) governs every assignment-specific activation prompt and brief, including those issued earlier. It supersedes any language that allows dependent implementation before predecessor integration.

## Independent review

The coordinator dispatches a reviewer who did not implement the candidate. Retrieve the assigned intake entry point and exact candidate revision. Attempt to disprove claims of closure by inspecting source, consumers, duplicate ownership, overrides, obsolete contracts, tests, accessibility and actual rendered results. Return ACCEPTED, CHANGES REQUIRED or BLOCKED — INSUFFICIENT EVIDENCE with findings, severity, owning contract and exact evidence. An implementation commit or green individual test is not acceptance.

## Closure

After accepted completion, transfer durable knowledge to existing authorities and record exact revisions, verification, limitations and remaining work in a uniquely named development log entry. The coordinator removes the active record, satisfied dependencies, work specification and entire intake package together. Check references before removal. Preserve history in Git, not archive folders. Keep incomplete packages until accepted or explicitly dispositioned. Only this generic convention remains permanently.
