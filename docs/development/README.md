# Agent development coordination

Read [AGENTS.md](../../AGENTS.md), [STATE.json](STATE.json) and the assigned work specification. The integration owner coordinates shared changes, exact package releases and work assignments. Queued work is not an exclusive lock. Refresh main, the designated branch, PRs, retained branches, existing code and evidence before taking work.

## Assignment intake and dispatch

Use [transient assignment intake](intake/README.md) for copy-ready activation prompts and detailed briefs. The intake entry point is registered alongside its work specification in STATE.json. Read both, plus standing governance, before starting. An explicit owner dispatch authorizes bounded implementation; queued work is not an exclusive assignment or deployment approval. Record the actual owner through the coordinator before marking work in-progress. Dependencies gate dependent implementation as well as integration and acceptance: the predecessor must be accepted and merged to main before dependent implementation begins. Independent non-overlapping inspection, design, tests or implementation may proceed with coordinator approval. Do not recreate retired integration branches.

Follow the [main-first integration rule](../ENGINEERING-GOVERNANCE.md#main-first-integration-and-progression): coherent commits directly on main, each with implementation, consumer migration, obsolete code deletion, tests and documentation. Refresh main before committing, repair a red main before further feature work, and begin dependent work only after its predecessor's slice is on main with an exact-revision CI run. If integration is blocked, report the precise blocker and continue only work that does not depend on it.

The integration owner coordinates workstreams, shared design decisions, independent review and exact-revision acceptance. On accepted closure, remove the active record, satisfied dependencies, work specification and its transient intake package together after transferring durable decisions and recording evidence. Retain no completed intake archives. A subsequent agent resumes from current main, the active specification and durable evidence, not chat history.

Keep permanent knowledge in product/engineering documents and existing design contracts. The page catalog is the inventory; STATE.json is active coordination, not a competing backlog. Use work specs only for active assignments. On completion, update permanent knowledge and the catalog, record a uniquely named entry in [log](log), and remove completed work records/specs after acceptance. Preserve history in Git, not archive folders. Each log has Meaningful changes, Verification, Remaining work and References. Never claim verification from source inspection.

Use `npm run docs:status` for coordination, `npm run docs:log` for the chronological log, and `npm run docs:inventory` for the source-revision-bound catalog. Run `npm run docs:check` and `npm run docs:test` before integration.
