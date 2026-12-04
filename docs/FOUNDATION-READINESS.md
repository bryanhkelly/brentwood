# Brentwood V1 foundation readiness

## Current status

**Candidate, not locked.** Brentwood package `@becomuna/brentwood@1.0.0-alpha.1`. Catalog `status: candidate`. No stable release tag. Becomuna remains the product. Whole-system technical lock requires both workstream acceptances and an owner decision ([OPEN-GAPS.md](OPEN-GAPS.md)).

The acceptance revision keeps the enterprise-control freeze and corrects focus dismissal for combobox, multiselect and menus; keyboard and touch activation for those controls; and rotating-banner pause, slide semantics and polite announcements. Historical counts (210 browser tests, 150 exports) and older design-system run links are not the current contract. `scripts/public-api-freeze.mjs` is the export contract. Catalog status remains `candidate`. No stable tag.

| Item | State |
| --- | --- |
| Foundation construction | Complete for Pass 1 consumption |
| Non-reporting package readiness | **Ready for application Pass 1**; freeze active; owner visual approval and manual accessibility review complete (owner decision December 4, 2026) |
| Intelligence / analytics | Active separate workstream; **not frozen** |
| Page archetypes | Source inventory present; curated capture matrix |
| Installed-package readiness | Verified (typed consumer + browser smoke + CI integration-candidate artifact) |

The current verified package candidate is ff793e5, recorded in [VERIFIED-PACKAGE-BASELINE.md](VERIFIED-PACKAGE-BASELINE.md), not a historical `design-system` run. GitHub Actions workflow `Design system verification` on the same commit is the acceptance gate. Its `integration-candidate` artifact is the immutable package: `provenance.json` `sourceRevision` must equal that commit and `sourceClean` must be true. Assistant visual notes are in [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md). Non-reporting owner approval and manual accessibility review are closed; reporting acceptance and stable release remain open.

Verified main evidence: foundations, typecheck, library build, 353 named catalog exports, and 360/360 browser tests (95 files), including analytics stories and legacy interaction cases. Responsive capture is the flagship matrix from `npm run review:foundation`. Analytics may still add exports. Owner approval is recorded separately; no whole-system lock is implied.

### What is accepted vs not

Accepted as candidate evidence: clean install, lockfile, typecheck, package build, installed-package smoke (including typed consumer browser workflow), Storybook build, browser interactions, overflow-checked screenshots.

Not accepted: whole-system release lock, stable API claim, exhaustive visual signoff, application/SDK parity, or “green overflow check means visually approved.”

### Capture policy

Verified matrix: 92 distinct states at 320/390/768/1280/1440 (460 screenshots). Non-reporting capture cases stay frozen except to fix a capture that does not show the settled UI. Analytics capture cases remain owned by the intelligence workstream. Screenshots are evidence for review, not approval. Operational reporting capture waits for a rendered chart, not the lazy-loading placeholder.

### Public API policy

Named non-reporting export freeze and maturity contracts: `scripts/public-api-freeze.mjs` (enforced by package smoke). Analytics baseline names must remain; additional analytics exports are allowed. Prefer foundation-candidate and documented candidates. Experimental wrappers are not preferred. Catalog remains candidate until both workstreams are accepted and a tag is approved.

### Non-reporting freeze until

1. Owner signoff of the non-reporting rows in [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md): complete.
2. Rebuilt-app Pass 1 accepted under [APPLICATION-INTEGRATION.md](APPLICATION-INTEGRATION.md).
3. Non-reporting acceptance recorded in [OPEN-GAPS.md](OPEN-GAPS.md): complete by owner decision.

The package is ready for Pass 1 implementation now. Do not add non-reporting persona screens or non-analytics exports to expand the accepted non-reporting scope. Do not block analytics work. Do not claim whole-system lock.

## Experience contract

- Single fixed product identity, no institutional theme or public website assets.
- Semantic colors distinguish action, state and analytical series. Blue is not a success indicator. Text and control contrast contracts live in tests/foundations.test.mjs.
- DM Sans is the interface face; Instrument Serif is the display/section accent; JetBrains Mono is for technical values. One typography entry serves Storybook and the package.
- Retain zero-radius product surfaces pending visual review. Use responsive page gutters, shared header geometry and restrained panels. Prefer unboxed sections when content is related. `Surface tone="editorial"` is a limited soft-blue orientation surface, not a second theme.
- Core controls must retain native semantics, explicit accessible names, visible focus, pending and disabled behavior. Buttons default to non-submit; explicit submit is opt-in. Fields bind their label, hint and validation to the actual control.
- Dialogs own keyboard and focus behavior. Nested dialogs must not propagate tab handling to an outer focus trap. Save/confirmation state is caller-controlled.
- Layouts and charts accept presentation data; no permission checks, route/session dependencies or data fetching. Chart null values are not zero; exact values remain accessible.
- React 19 is a peer of the package, not a bundled second React instance. Consume the typed public exports and the compiled stylesheet. No application must install Storybook to use the package.

## Verification gates

| Gate | Evidence |
| --- | --- |
| Semantic color contrast | 26 specified pairings in tests/foundations.test.mjs |
| Runtime and lockfile | Node 24 (`.nvmrc`); committed `package-lock.json`; `npm ci` |
| Typecheck / package / consumer | CI on latest green revision; installed-package smoke includes fonts, catalog maturity, typed consumer build and browser workflow |
| Storybook + browser | Interaction and axe stories; failures fixed at owning components |
| Responsive capture | Flagship matrix only; document overflow >1px fails; internal table scroll allowed |
| Visual approval | Manual; not implied by CI green |
| Application integration | See APPLICATION-INTEGRATION.md; not established by Storybook fixtures |

## Exit criteria for lock

Green clean install through capture on an exact commit; inspected flagship renders; catalog and maturity reconciled; remaining limitations recorded; explicit version/tag approval. Prefer defect fixes in canonical owners over story-only workarounds.

## Historical notes

Earlier pass journals (foundation passes 2–5, visual acceptance, archetype expansion, capability comparison, launch/AI/analytics) remain in git history and companion docs (`PAGE-ARCHETYPES.md`, `PRODUCT-CAPABILITY-COVERAGE.md`, `ANALYTICS-CONTRACT.md`, `RELEASE-READINESS.md`, `DESIGN-EXCELLENCE.md`). Treat those as archive/context. This file’s **Current status** section is authoritative for what is locked.

### Cleanup pass (this revision)

- Trimmed capture from ~63×5 (~315) to 52×5 (260) distinct flagship states.
- Removed duplicate/near-duplicate captures: facilitator shell variants, calendar week, launch prepare, community-impact screen (print document retained), and niche chart/scorecard recipes that remain covered by interactive stories.
- Added owning-component stories for NotificationFeed, AssistantMessage, EntityPicker, GeographicEvidence (+ geography filter), ScheduleWeek (+ ContentTabs), and RubricScoreFields.
- Stopped treating readiness docs as a running agent changelog.
