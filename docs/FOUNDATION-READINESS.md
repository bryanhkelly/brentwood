# V7 foundation readiness

Status: implementation candidate; **not release-ready**. This milestone precedes additional reference screens. Keep the two existing reference experiences as composition proofs.

## Experience contract

- Single fixed product identity, no institutional theme or public website assets.
- Semantic colors distinguish action, state and analytical series. Blue is not a success indicator. Text and control contrast contracts live in tests/foundations.test.mjs.
- DM Sans is the interface face; Instrument Serif is the display/section accent; JetBrains Mono is for technical values. One typography entry serves Storybook and the package.
- Retain zero-radius product surfaces pending visual review. Use responsive page gutters, shared header geometry and restrained panels. Prefer unboxed sections when content is related.
- Core controls must retain native semantics, explicit accessible names, visible focus, pending and disabled behavior. Buttons default to non-submit; explicit submit is opt-in. Fields bind their label, hint and validation to the actual control.
- Dialogs own keyboard and focus behavior. Nested dialogs must not propagate tab handling to an outer focus trap. Save/confirmation state is caller-controlled.
- Layouts and charts accept presentation data; no permission checks, route/session dependencies or data fetching. Chart null values are not zero; exact values remain accessible.
- React 19 is a peer of the package, not a bundled second React instance. Consume the typed public exports and the compiled stylesheet. No application must install Storybook to use the package.

## Verification gates

| Gate | Evidence today |
| --- | --- |
| Semantic color contrast | 26 specified pairings checked against current CSS values and passed (text >=4.5:1; control/analytical >=3:1). Broader rendered-state accessibility is not established. |
| Runtime and dependency reproducibility | Node 24 declared in .nvmrc and package engines; direct dependency versions pinned. Lockfile still needs resolution on a network-enabled runner and commit to main. |
| TypeScript | Configured; no successful run observed. |
| Package build | ESM, declarations, stylesheet, font licenses and installed-tarball SSR smoke test configured; not executed. |
| Storybook build | Configured; no successful run observed. |
| Browser interaction and axe | Vitest/Playwright/addon-a11y configured; no successful run observed. |
| Typography and geometry | Browser assertions added for fonts, square geometry, control heights and layout behavior; no successful run observed. |
| Responsive and visual review | 320/390/768/1280/1440 viewports configured; isolated Chromium CSS grid matrix passes; complete rendered Storybook review outstanding. |
| Independent app integration | Package smoke test only; no real application or SDK integration in this workstream. |

The CI workflow resolves a lockfile if missing, installs via npm ci, runs the checks, and archives the lockfile/build/browser results. Once the generated lockfile is committed, all normal installs should use npm ci. A configured workflow is not evidence of a pass.

Current execution constraint: local Node 22.16.0 and DNS failures for both GitHub and npm registry. GitHub connector reads/writes source; the push-run lookup for the checked commit returned no runs. Obtain actual Actions logs before declaring foundation ready.

## Exit criteria

Commit a resolved lockfile; clean install; green typecheck, package build and consumer smoke test; green static Storybook and browser interactions; reviewed visual evidence for foundation components at supported widths, keyboard and screen-reader checks, and accepted typography. Fix defects at canonical component owners. Only then resume broad screen/reference development.

## Foundation pass 2: canonical composition

- Four-pixel base spacing; semantic gap roles: compact 8, standard 16, relaxed 24, section 32 (pixel equivalents at 16px root).
- Stack, Inline, Grid and Surface provide reusable layout contracts. Inline wraps by default. Grid originally used viewport breakpoints; pass 3 replaces this with container-width sizing. Surface defaults to plain, with explicit panel or subtle alternatives. Use native semantic HTML when required. PageFrame remains the page-width contract (reading, standard, wide, dashboard).
- Field now composes Stack; PageHeader, WorkspacePanel and DashboardPanel use Inline. No replacement of the reference experiences or addition of application screens.
- Buttons, inputs and select controls share minimum-height tokens: compact 36, standard 40, comfortable 44. Select and text entry share mobile font size. Textarea retains multiline geometry. Buttons preserve busy state even if a conflicting aria-busy value is passed.
- Added forced-colors focus outlines and completed zero-radius surface roles; genuinely circular marks remain possible. Product-shell pages no longer impose a second full viewport height.
- Verified all 26 contrast pairings by computing the ratios directly from the committed CSS through repository readback. Node/browser test suite itself remains unexecuted. No rendered visual evidence yet.
- Layout/control stories assert computed gap, wrapping, columns, plain surface border, control minimum heights and busy semantics. Browser execution and visual review pending.
- No new dependencies or full-screen references introduced in this pass.

Do not expand the catalog to compensate for missing verification. The next gate is a real clean install and browser run, plus a focused review of typography roles, elevation and responsive behavior.

## Foundation pass 3: type, elevation and container sizing

- Canonical typography roles: page, section, subheading, body, reading, caption and metric. Reading is 16px at a 16px root, 1.65 line height and 70ch maximum measure. Metric figures use tabular numerals. Typography variant and native heading level are independent. Existing dashboard/workspace panels, page subtitles and metrics consume these roles.
- Flat routine panels and form fields; floating elevation for contextual surfaces and overlay elevation for modal/drawer surfaces. Tailwind shadow utilities are aligned to these levels. These are candidate design decisions, pending visual approval.
- Grid columns are a maximum, with a 16rem minimum preferred track size and actual container width determining the layout. This avoids squeezing four columns into a narrow pane on a wide screen.
- Executed an isolated real Chromium CSS test via Python Playwright: ten widths (240–1440px), four maximum column counts and five gap values, 200 combinations. The first matrix exposed 18 zero-gap failures caused by a unitless zero inside CSS arithmetic. Corrected it to 0px; rerun passed 200/200, including no horizontal overflow in the simple fixtures. Test uses the grid CSS rules and native HTML, not the compiled React package. Added equivalent regression coverage to Storybook, still unexecuted.
- Added typography/elevation stories with computed-style and semantic-heading assertions. Full React/Storybook build, fonts and visual approval remain unverified. No new screens or dependencies.
- Main still lacks a committed lockfile. Local Node is 22.16.0 and npm DNS lookup fails. GitHub workflow lookup returned no runs. Do not report the foundation as complete.

## Foundation passes 4–5: interaction and public contracts

- Shared status appearance, icon size tokens, distinct read-only text entry, selection-card accessible name and description, and configurable notice announcements are implemented in source.
- EmptyState and QueryState now share typography/layout contracts, visible defaults, and optional specific retry labels.
- Fixed a synchronous ActionDialog submission latch: separate attempts can proceed when validation leaves the dialog open. For async commands the owner sets pending immediately. Added a regression story for repeated attempts and stories for feedback recovery.
- Added docs/INTERACTION-CONTRACTS.md for component choice and content conventions.
- Package build generates a machine-readable catalog from TypeScript public exports. Installed-package smoke test will compare value exports with the catalog. The generator logic ran on an isolated TypeScript fixture (four assertions passed: symbol names, type classification, documentation, alias source). Full package catalog generation remains unexecuted.
- Rechecked main: no committed lockfile at pass start; explicit push-triggered workflow query returned zero runs. Local Node 22.16.0, npm 10.9.2 and unavailable GitHub/npm DNS reconfirmed. No new screens or runtime dependencies. Do not declare full foundation acceptance without a clean package and Storybook run.
