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
| Semantic color contrast | 18 specified pairings checked against current CSS values and passed (text >=4.5:1; control/analytical >=3:1). Broader rendered-state accessibility is not established. |
| Runtime and dependency reproducibility | Node 24 declared in .nvmrc and package engines; direct dependency versions pinned. Lockfile still needs resolution on a network-enabled runner and commit to main. |
| TypeScript | Configured; no successful run observed. |
| Package build | ESM, declarations, stylesheet, font licenses and installed-tarball SSR smoke test configured; not executed. |
| Storybook build | Configured; no successful run observed. |
| Browser interaction and axe | Vitest/Playwright/addon-a11y configured; no successful run observed. |
| Typography and geometry | Browser assertions added; no successful run observed. |
| Responsive and visual review | 320/390/768/1280/1440 viewports configured; real rendered review outstanding. |
| Independent app integration | Package smoke test only; no real application or SDK integration in this workstream. |

The CI workflow resolves a lockfile if missing, installs via npm ci, runs the checks, and archives the lockfile/build/browser results. Once the generated lockfile is committed, all normal installs should use npm ci. A configured workflow is not evidence of a pass.

Current execution constraint: local Node 22.16.0 and DNS failures for both GitHub and npm registry. GitHub connector reads/writes source but does not expose push-triggered run listings. Obtain actual Actions logs before declaring foundation ready.

## Exit criteria

Commit a resolved lockfile; clean install; green typecheck, package build and consumer smoke test; green static Storybook and browser interactions; reviewed visual evidence for foundation components at supported widths, keyboard and screen-reader checks, and accepted typography. Fix defects at canonical component owners. Only then resume broad screen/reference development.
