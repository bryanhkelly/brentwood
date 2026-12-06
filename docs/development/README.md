# Agent development coordination

Read [AGENTS.md](../../AGENTS.md), [STATE.json](STATE.json) and the assigned work specification. The integration owner coordinates shared changes, exact package releases and work assignments. Queued work is not an exclusive lock. Refresh main, the designated branch, PRs, retained branches, existing code and evidence before taking work.

Keep permanent knowledge in product/engineering documents and existing design contracts. The page catalog is the inventory; STATE.json is active coordination, not a competing backlog. Use work specs only for active assignments. On completion, update permanent knowledge and the catalog, record a uniquely named entry in [log](log), and remove completed work records/specs after acceptance. Preserve history in Git, not archive folders. Each log has Meaningful changes, Verification, Remaining work and References. Never claim verification from source inspection.

Use `npm run docs:status` for coordination, `npm run docs:log` for the chronological log, and `npm run docs:inventory` for the source-revision-bound catalog. Run `npm run docs:check` and `npm run docs:test` before integration.
