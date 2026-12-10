# FOUNDATIONS review response: colors, PageTitle and consumer check — 2026-12-10

## Meaningful changes

Responding to the [independent review](2026-12-10-foundations-independent-review.md) (NOT ACCEPTED at `f20b59f7`), criteria 3, 4, 7 and 11:

- Literal color: the foundation audit reports a new `literal-color` kind (palette utilities, white/black, arbitrary hex/rgb/hsl/oklch, and hex or color-function string literals such as SVG fills), and `test:foundations` fails on any in components or the reference app. Remaining uses moved to canonical tokens: `--media-scrim`, `--on-media`, `--code-surface` and the sixteen `--credential-<motif>-<part>` artwork colors, declared in every theme block with identical values because they sit on imagery, must stay scannable, or are artwork. New classes `can-media-surface`, `can-media-scrim`, `can-media-caption` and `can-code-surface` replace the literal utilities in dashboard image links, instructional video and QR sharing.
- Defect fixed: the dashboard image link used the theme `ink` background with literal white text; in dark mode `ink` is light, so a link without an image rendered white on near-white. It now uses the media surface.
- PageTitle: `className` and `style` pass through the shared foundation guard; type overrides throw, placement (`sr-only`, scroll margin) remains. SSR tests cover both.
- The hard override gate also scans `apps/reference` (zero findings; a probe override fails it).
- Consumer CI: Becomuna main now refuses to build without `VITE_API_BASE_URL`. The Brentwood consumer check supplies a reserved, unresolvable placeholder (`https://api.consumer-check.invalid`) unless one is provided; it builds and measures but never calls the API. Becomuna is unchanged.

## Verification

Local, Windows, Node 24.10.0: full `test:storybook` (157 files, 626 tests), all eight reference journeys, `naming:check`, `typecheck`, `test:unit`, `test:foundations` (184), `build`, `test:package`, `docs:check`, `docs:test`, `reference:design`, `audit:foundations`; boundaries 0 violations. `lint` and `format:check` flagged only files inside the review session's nested worktree (`.claude/worktrees/`, untracked) and the existing analytics-owned `report-workspace.tsx` warnings; the changed files lint and format clean. `test:size`: whole library 185.8/150 kB still failing.

## Remaining work

`impact-document-768` pixel-gate change (analytics-owned; no component on that page changed between `f9ba4c5f` and `f20b59f7`, pixels identical except 32px of trailing blank space) needs an owner decision. Core-control literal typography and token-equal spacing; dispositions for every open audit finding; deletion inventory and closure record; missing capture widths and RTL script fixtures; re-review.

## References

- [FOUNDATIONS specification](../../work/FOUNDATIONS.md)
- [Independent review](2026-12-10-foundations-independent-review.md)
