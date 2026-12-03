# V7 foundation readiness

## Current status

**Candidate, not locked.** Package `7.0.0-alpha.0`. Catalog `status: candidate`. No release tag.

| Item | State |
| --- | --- |
| Foundation construction | Substantially complete |
| Foundation acceptance | Verified candidate; visual approval and tag still open |
| Page archetypes | Source inventory present; flagship capture matrix curated |
| Product capability coverage | Broad references exist; freeze new screens until review catches up |
| Intelligence / reporting | Separate owner pass; curated chart recipes remain in CI |

Latest verified cleanup revision: `018a6f2` — Actions run [47006752256](https://github.com/bryanhkelly/design-system/actions/runs/47006752256) green (foundations, typecheck, package, installed consumer browser smoke, Storybook, 260 flagship captures). Lock decision and human flagship review remain open; see [OPEN-GAPS.md](OPEN-GAPS.md) and [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md).

### What is accepted vs not

Accepted as candidate evidence: clean install, lockfile, typecheck, package build, installed-package smoke (including typed consumer browser workflow), Storybook build, browser interactions, overflow-checked screenshots.

Not accepted: release lock, stable API claim, exhaustive visual signoff of every artifact, application/SDK parity, or “green overflow check means visually approved.”

### Capture policy

Responsive capture is a **flagship** matrix: one distinct rendered state per case at 320/390/768/1280/1440 (52 cases → 260 images). Interactive Storybook stories remain the regression surface for facilitator/week/prepare and niche chart variants. Do not add capture cases unless they prove a new visible state. Screenshots are evidence for review, not approval.

### Public API policy

Prefer foundation-candidate and documented candidates. Experimental wrappers stay discoverable but are not preferred for new composition. New exports need an owning component story before further expansion. Catalog remains candidate until explicit lock.

### Stop expanding until

1. Human review of [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md).
2. Owner records lock or reopen in [OPEN-GAPS.md](OPEN-GAPS.md).

Do not add persona screens, chart recipes, or public exports to compensate for missing review. Public export counts are frozen in `scripts/smoke-package.mjs`.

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
