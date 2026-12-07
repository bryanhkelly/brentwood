# Brentwood Design System V1

Brentwood is the independently named design foundation for Becomuna. Becomuna remains the product, not a renamed customer experience. Public websites, partner branding, authentication, APIs, database and business workflows are out of scope.

Source baseline: [can-os e8a513c](https://github.com/bryanhkelly/can-os/tree/e8a513cded5e3140551f92e2ef464444b49f3324). Status: **alpha candidate**. The current state, approvals and open gaps live on one page: [docs/OPEN-GAPS.md](docs/OPEN-GAPS.md).

### Names

| Name                              | Meaning                                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------- |
| Becomuna                          | The product. Brentwood serves it; it is not renamed.                                        |
| Brentwood (`@becomuna/brentwood`) | This package and its Storybook: tokens, components, compositions and reference experiences. |
| V7                                | The implementation program that produces Brentwood V1 (see `AGENTS.md`).                    |
| V6.1                              | The previous visual language. V7 preserves it until changes are reviewed.                   |

V7 owns the fixed Becomuna product visual language: foundations, components, composites, interaction contracts, page archetypes and reference experiences. Public websites and branding are separate. Flagship administrative, executive, instructional, teacher and guided configuration compositions drive reusable capabilities. Every capability needs a typed public API, an entry in the machine-readable catalog, accessibility, responsive layout and independent package consumption.

Start with the [documentation index](docs/README.md) and [active development state](docs/development/STATE.json) for agent assignments. The product page consolidation initiative uses one Storybook and one presentation-only component library.

## Development

Use Node 24 (.nvmrc) and `npm ci`.

```sh
npm run storybook          # local Storybook; theme and density switch in the toolbar
npm run check              # lint, format, token/contrast, unit, typecheck, build, package smoke, Storybook build
npx playwright install chromium
npm run test:storybook     # browser interaction suite (BRENTWOOD_THEME=dark, BRENTWOOD_BROWSERS=firefox,webkit)
npm run review:foundation  # screenshot capture at five widths
npm run review:adaptation  # dark, compact, text-spacing and 200% text checks
npm run review:compare -- <baseline-dir>  # pixel diff against an earlier capture
```

If the Playwright browser revision does not match the installed one, set `BRENTWOOD_CHROMIUM_EXECUTABLE` to a Chromium binary. See [CONTRIBUTING.md](CONTRIBUTING.md) for the change process, [.changeset/](.changeset/) for unreleased changes and [CHANGELOG.md](CHANGELOG.md) for released ones.

## Storybook deployment (Cloudflare Workers)

**Start here:** [Brentwood V1 Welcome](https://brentwood.bryanhkelly.workers.dev/?path=/story/00-start-here-welcome--welcome). The first navigation group identifies the actual package version and source revision of the static build. The sidebar brand links back to Welcome. The previous Becomuna V6.1 Storybook is a historical reference, not the current Brentwood candidate.

The `brentwood` Worker serves the static Storybook website, not the library output in `dist/`. The committed `wrangler.jsonc` is an assets-only configuration with an explicit `storybook-static/` directory and a custom Storybook build command. No Cloudflare Vite plugin or Worker entry point is required.

In Cloudflare Workers & Pages → brentwood → Settings → Build, use:

| Setting           | Value                                             |
| ----------------- | ------------------------------------------------- |
| Repository        | `bryanhkelly/brentwood`                           |
| Production branch | `main`                                            |
| Root directory    | Repository root                                   |
| Build command     | Leave empty (the deploy command builds Storybook) |
| Deploy command    | `npm run deploy:storybook`                        |

The custom build command in Wrangler also builds Storybook when the existing dashboard deploy command is `npx wrangler deploy`. If the previous dashboard build command is still `npm run build`, it additionally builds the library; it is unnecessary for hosting and can be cleared. The preferred deploy script explicitly selects Wrangler 4.170.0, matching the version in the observed deployment log. This is an exact CLI invocation, not a lockfile-pinned development dependency; do not add Wrangler to package.json dependencies without regenerating and verifying the lockfile with npm.

From a clean checkout using the documented Node version:

```sh
npm ci
npm run check:storybook-deploy  # builds Storybook and validates Wrangler without uploading
npm run deploy:storybook        # requires authorized Cloudflare credentials
```

Confirm the deployed root, `/index.json`, a real `/iframe.html?id=...` story URL, and referenced JS/CSS assets. Missing asset URLs should return 404 rather than a misleading HTML fallback. The deployment is a design-system preview, not application or release acceptance. Preserve the independent verification suite and package build. Use Cloudflare Access for internal-only hosting; access policy is configured separately in the Cloudflare account. Do not store credentials in the repository. The build log reported six moderate dependency findings; inspect `npm audit` before deciding on upgrades, and do not apply an uncontrolled force fix.

## Package

`npm run build` produces ESM (with a `"use client"` banner), TypeScript declarations, compiled CSS, packaged WOFF2 fonts with their licenses, `tokens.json` (DTCG format, light and dark values) and `catalog.json` under dist. The package stays private during foundation review; `npm pack` and `npm run test:package` exercise independent installation.

```tsx
import "@becomuna/brentwood/styles.css"; // includes fonts.css
import { BrentwoodProvider, Button } from "@becomuna/brentwood";

<html data-theme="system" data-density="standard">
  <BrentwoodProvider locale="en-US" timeZone="America/Chicago">
    <Button>Save</Button>
  </BrentwoodProvider>
</html>;
```

- **Theme:** `data-theme="light" | "dark" | "system"` on any ancestor (usually `<html>`). Without it, the light theme applies.
- **Density:** `data-density="compact" | "standard" | "comfortable"` on any ancestor.
- **Workspace width:** `data-workspace-width="adaptive" | "centered" | "full"` on the application root. Only wide and dashboard frames respond; focused reading and routine forms retain their limits.
- **Locale and strings:** `BrentwoodProvider` supplies locale, time zone and the built-in interface strings (`defaultStrings`) to every non-analytics component. Override any string, one namespace key at a time (`BrentwoodStringOverrides`). It is optional; the defaults are en-US, UTC and English.

The package and Storybook share typography and product tokens. No application-specific imports or external website branding. Use [canonical page archetypes](docs/PAGE-ARCHETYPES.md), [interaction contracts](docs/INTERACTION-CONTRACTS.md) and [component guidance](docs/COMPONENT-GUIDANCE.md) for composition. The catalog marks every export with a layer (core, pattern, domain, analytics) and a stability. Prefer existing primitives over new wrappers. Start with the [developer guide](docs/DEVELOPER-GUIDE.md), the [decision log](docs/DECISIONS.md) and the [product capability comparison](docs/PRODUCT-CAPABILITY-COVERAGE.md).

Brentwood V1 identity, verified package steps and the retained database/capability alignment are summarized in [the Brentwood V1 integration capability matrix](docs/BRENTWOOD-V1-INTEGRATION-CAPABILITY-MATRIX.md).
