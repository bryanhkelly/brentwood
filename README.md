# Brentwood Design System V1

Brentwood is the independently named design foundation for Becomuna. Becomuna remains the product, not a renamed customer experience. Public websites, partner branding, authentication, APIs, database and business workflows are out of scope.

Source baseline: [can-os e8a513c](https://github.com/bryanhkelly/can-os/tree/e8a513cded5e3140551f92e2ef464444b49f3324). Status: alpha candidate. Non-reporting package is ready for application Pass 1 ([application integration](docs/APPLICATION-INTEGRATION.md)); owner visual signoff and intelligence/analytics acceptance remain open. Whole-system lock requires both workstreams. See [foundation readiness](docs/FOUNDATION-READINESS.md) and [open gaps](docs/OPEN-GAPS.md).

## Development

Use Node 24 (.nvmrc) and `npm ci`.

```sh
npm run storybook
npm run test:foundations
npm run typecheck
npm run build
npm run test:package
npm run build-storybook
npx playwright install chromium
npm run test:storybook
npm run review:foundation
```

## Storybook deployment (Cloudflare Workers)

**Start here:** [Brentwood V1 Welcome](https://brentwood.bryanhkelly.workers.dev/?path=/story/00-start-here-welcome--welcome). The first navigation group identifies the actual package version and source revision of the static build. The sidebar brand links back to Welcome. The previous Becomuna V6.1 Storybook is a historical reference, not the current Brentwood candidate.

The `brentwood` Worker serves the static Storybook website, not the library output in `dist/`. The committed `wrangler.jsonc` is an assets-only configuration with an explicit `storybook-static/` directory and a custom Storybook build command. No Cloudflare Vite plugin or Worker entry point is required.

In Cloudflare Workers & Pages → brentwood → Settings → Build, use:

| Setting | Value |
| --- | --- |
| Repository | `bryanhkelly/brentwood` |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | Leave empty (the deploy command builds Storybook) |
| Deploy command | `npm run deploy:storybook` |

The custom build command in Wrangler also builds Storybook when the existing dashboard deploy command is `npx wrangler deploy`. If the previous dashboard build command is still `npm run build`, it additionally builds the library; it is unnecessary for hosting and can be cleared. The preferred deploy script explicitly selects Wrangler 4.170.0, matching the version in the observed deployment log. This is an exact CLI invocation, not a lockfile-pinned development dependency; do not add Wrangler to package.json dependencies without regenerating and verifying the lockfile with npm.

From a clean checkout using the documented Node version:

```sh
npm ci
npm run check:storybook-deploy  # builds Storybook and validates Wrangler without uploading
npm run deploy:storybook        # requires authorized Cloudflare credentials
```

Confirm the deployed root, `/index.json`, a real `/iframe.html?id=...` story URL, and referenced JS/CSS assets. Missing asset URLs should return 404 rather than a misleading HTML fallback. The deployment is a design-system preview, not application or release acceptance. Preserve the independent verification suite and package build. Use Cloudflare Access for internal-only hosting; access policy is configured separately in the Cloudflare account. Do not store credentials in the repository. The build log reported six moderate dependency findings; inspect `npm audit` before deciding on upgrades, and do not apply an uncontrolled force fix.

## Package

`npm run build` produces ESM, TypeScript declarations, compiled CSS, and font licenses under dist. The stylesheet embeds the product webfonts. The package stays private during foundation review; `npm pack` and `npm run test:package` exercise independent installation.

```tsx
import "@becomuna/brentwood/styles.css";
import { Button } from "@becomuna/brentwood";
```

The package and Storybook share typography and product tokens. No application-specific imports or external website branding. Use [canonical page archetypes](docs/PAGE-ARCHETYPES.md) and [interaction contracts](docs/INTERACTION-CONTRACTS.md) for composition. Storybook organizes foundations, primitives, components, composites, interaction patterns, page archetypes and reference experiences. The package catalog distinguishes foundation candidates, other candidates and experimental components. Prefer existing primitives over new wrappers. Start with the [developer guide](docs/DEVELOPER-GUIDE.md) and [product capability comparison](docs/PRODUCT-CAPABILITY-COVERAGE.md).

Brentwood V1 identity, verified package steps and the retained database/capability alignment are summarized in [the Brentwood V1 integration capability matrix](docs/BRENTWOOD-V1-INTEGRATION-CAPABILITY-MATRIX.md).
