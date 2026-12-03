# V7 open gaps and lock decision

Status: **candidate remains open** (not locked, not tagged). Package `7.0.0-alpha.0`.

Verified cleanup revision: `018a6f2` — Actions run [47006752256](https://github.com/bryanhkelly/design-system/actions/runs/47006752256) green (foundations, typecheck, package, installed consumer browser smoke, Storybook, 260 flagship captures).

## Decision required

Choose one and record it here:

| Decision | Meaning | Next action |
| --- | --- | --- |
| Lock foundation | Exact commit becomes the accepted baseline | Complete [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md); record approvals; tag only with explicit owner approval |
| Reopen | Candidate stays open with this gap list | Fix listed gaps only; no new screens/exports |

Until that decision is written below, treat the freeze in `AGENTS.md` as active.

**Owner decision:** _pending_

## Accepted limitations (candidate)

- No stable API or version claim.
- Storybook fixtures are not application/SDK parity.
- Overflow-clean screenshots are not visual approval.
- Intelligence/reporting owner pass is separate; curated chart recipes stay in CI only.
- Experimental wrappers (`DirectoryPage`, `WorkspaceShell`, guided shell, etc.) remain non-preferred.

## Open gaps (fix only)

1. Human review of the 12 flagship artifacts in [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md).
2. Record accepted visual defects against owning components (not story-only patches).
3. Consuming-app Pass 1 only: one product shell + page composition against the packed tarball ([APPLICATION-INTEGRATION.md](APPLICATION-INTEGRATION.md)).
4. Explicit lock/tag approval after (1)–(3), including whether intelligence is in or out of that tag.
5. Public export freeze stays at the smoke baseline until a deliberate bump with an owning story.

## Explicitly out of scope for this freeze

New persona homes, Launch Studio modules, chart recipes, map engines, booking engines, AI providers, auth/session services, databases, partner branding, and public website rendering.
