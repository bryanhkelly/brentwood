# Brentwood V1 foundation readiness

## Current status

See [OPEN-GAPS.md](OPEN-GAPS.md), the single status page. This document describes the foundation contract and its verification gates.

### What is accepted vs not

Accepted as candidate evidence: clean install, lockfile, typecheck, package build, installed-package smoke (including typed consumer browser workflow), Storybook build, browser interactions, overflow-checked screenshots.

Not accepted: whole-system release lock, stable API claim, exhaustive visual signoff, application/SDK parity, or “green overflow check means visually approved.”

### Capture policy

Historical baseline matrix: 92 distinct states at 320/390/768/1280/1440 (460 screenshots). Subsequent candidate capture counts, remaining review and budget limitations are recorded in OPEN-GAPS.md; do not treat the historical count as current clearance. Non-reporting capture cases stay frozen except to fix a capture that does not show the settled UI. Analytics capture cases remain owned by the intelligence workstream. Screenshots are evidence for review, not approval. Operational reporting capture waits for a rendered chart, not the lazy-loading placeholder.

### Public API policy

Named non-reporting export freeze and maturity contracts: `scripts/public-api-freeze.mjs` (enforced by package smoke). Analytics baseline names must remain; additional analytics exports are allowed. Prefer foundation-candidate and documented candidates. Experimental wrappers are not preferred. Catalog remains candidate until both workstreams are accepted and a tag is approved.

### Non-reporting freeze until

1. Owner signoff of the non-reporting rows in [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md): complete.
2. Rebuilt-app Pass 1 accepted under [APPLICATION-INTEGRATION.md](APPLICATION-INTEGRATION.md).
3. Non-reporting acceptance recorded in [OPEN-GAPS.md](OPEN-GAPS.md): complete by owner decision.

The package is ready for Pass 1 implementation now. Do not add non-reporting persona screens or non-analytics exports to expand the accepted non-reporting scope. Do not block analytics work. Do not claim whole-system lock.

## Experience contract

- Single fixed product identity, no institutional theme or public website assets. Light and dark are presentations of that one identity, not institutional themes.
- Semantic colors distinguish action, state and analytical series. Blue is not a success indicator. Text and control contrast contracts live in tests/foundations.test.mjs.
- DM Sans is the interface face; Instrument Serif is the display/section accent; JetBrains Mono is for technical values. One font entry (`src/fonts.css`) serves Storybook and the package; the package ships the faces as separate woff2 files.
- Retain zero-radius product surfaces pending visual review. Use responsive page gutters, shared header geometry and restrained panels. Prefer unboxed sections when content is related. `Surface tone="editorial"` is a limited soft-blue orientation surface, not a second theme.
- Core controls must retain native semantics, explicit accessible names, visible focus, pending and disabled behavior. Buttons default to non-submit; explicit submit is opt-in. Fields bind their label, hint and validation to the actual control.
- Dialogs own keyboard and focus behavior. Nested dialogs must not propagate tab handling to an outer focus trap. Save/confirmation state is caller-controlled.
- Layouts and charts accept presentation data; no permission checks, route/session dependencies or data fetching. Chart null values are not zero; exact values remain accessible.
- React 19 is a peer of the package, not a bundled second React instance. Consume the typed public exports and the compiled stylesheet. No application must install Storybook to use the package.

## Verification gates

| Gate                           | Evidence                                                                                                                         |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Semantic color contrast        | Every pairing in tests/foundations.test.mjs, checked in both light and dark themes                                               |
| Lint                           | ESLint (`npm run lint`): TypeScript, React hooks rules and jsx-a11y                                                              |
| Unit                           | Vitest in Node (`npm run test:unit`): parsing, formatting, token and catalog builds                                              |
| Themes and adaptation          | `npm run review:adaptation`: dark, compact density, WCAG 1.4.12 text spacing and 200% text, with overflow and clipping checks    |
| Runtime and lockfile           | Node 24 (`.nvmrc`); committed `package-lock.json`; `npm ci`                                                                      |
| Typecheck / package / consumer | CI on latest green revision; installed-package smoke includes fonts, catalog maturity, typed consumer build and browser workflow |
| Storybook + browser            | Interaction and axe stories; failures fixed at owning components                                                                 |
| Responsive capture             | Flagship matrix only; document overflow >1px fails; internal table scroll allowed                                                |
| Visual approval                | Manual; not implied by CI green                                                                                                  |
| Application integration        | See APPLICATION-INTEGRATION.md; not established by Storybook fixtures                                                            |

## Exit criteria for lock

Green clean install through capture on an exact commit; inspected flagship renders; catalog and maturity reconciled; remaining limitations recorded; explicit version/tag approval. Prefer defect fixes in canonical owners over story-only workarounds.
