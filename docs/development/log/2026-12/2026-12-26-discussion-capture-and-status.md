# December 26 — discussion capture wait and status reconciliation

Repair of red main after `e4af02c0` (run 51656071682). Size budgets were left unchanged. No package pin change, no new page exports, and no visual-ledger approval.

## Changes

- Foundation capture for `discussion-moderation` now waits for the formatted reply editor. That composer is required, so its accessible name is `Message (required)`, matching the existing communications stories (`/^Message\b/`). The previous exact name `Message` never appeared, so verify failed at every width before visual comparison.
- Capture also waits until the lazy editor's Loading text is gone, so the settled reply field is photographed.
- `OPEN-GAPS.md`, `LEVEL-0-PARITY.md` and `STATE.json` now record the current catalog (96 pages, all not-verified), the December 24 bundle measurements, and the latest main CI conclusions.

## Verification

- Local: `docs:check`, `docs:test`, `pages:contracts`, lint, format, naming, foundations (246), units (1,087) and typecheck passed.
- Local foundation capture completed 846 screenshots with no document overflow. `discussion-moderation` captured at 320/390/768/1280/1440 after the editor loaded. Visual approval remains manual.
- Last complete CI visual comparison, run 51599066332 against baseline 50266203497, still had seven unapproved views: `discussion-moderation-390`, `frozen-focus-390`, and `program-profile-page` at 320/390/768/1280/1440. The capture repair will change the discussion screenshots from the Loading state to the settled editor; those views still need a reviewer who is not the author.
- Bundle-size budgets were not changed. Performance remains a known WS-ECOSYSTEM-STABILIZATION exception.
- Exact-revision GitHub Actions results for this commit are required before any clearance claim.

## Remaining work

- Owner or independent reviewer approval of the remaining unapproved foundation screenshots against baseline run 50266203497.
- Independent exact-revision review. Implementing-agent capture is not acceptance.
- Package-size budgets remain failed and were not the focus of this repair.

## Leftover branches

- No open pull requests.
- `claude/dazzling-keller-eebth6` and `claude/laughing-allen-ecveot` are fully contained in main.
- `work/launch-approval` is patch-equivalent to the launch-approval commits already on main (`git cherry` marks all four commits as present). Its log's "not on main" limitation is historical.
