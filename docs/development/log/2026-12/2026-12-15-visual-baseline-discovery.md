# December 15, 2026 — Recover visual baseline discovery

## Meaningful changes

The baseline downloader searched only the first 100 verification artifacts. The repository has 1,297 matching artifacts; a valid older main push remains available: run [48555911992](https://github.com/bryanhkelly/brentwood/actions/runs/48555911992), revision `72527b31a722ac62c713aabecbcf0b66d6b1657e`, verify successful, unexpired artifact 16409639370. The latest main run failed because no baseline was discovered.

Paginate all artifact pages, deduplicate and search newest run IDs first, skip the current run and failed verify jobs, require a main push, and bind the baseline only after successful artifact download. The existing strict screenshot comparison, approval ledger and missing-evidence failure remain unchanged. No screenshot changes have been approved.

## Verification

- Shell syntax check and a local stubbed GitHub CLI regression passed: pagination, duplicate IDs, current-run exclusion, failed verify, non-push rejection and download failure without baseline binding.
- Added the regression to the existing foundation test command.
- Exact integrated main CI and actual screenshot comparison remain pending; this is a discovery repair, not independent visual acceptance. Performance remains deferred under the existing owner direction.
