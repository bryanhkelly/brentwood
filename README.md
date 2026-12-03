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

## Package

`npm run build` produces ESM, TypeScript declarations, compiled CSS, and font licenses under dist. The stylesheet embeds the product webfonts. The package stays private during foundation review; `npm pack` and `npm run test:package` exercise independent installation.

```tsx
import "@becomuna/brentwood/styles.css";
import { Button } from "@becomuna/brentwood";
```

The package and Storybook share typography and product tokens. No application-specific imports or external website branding. Use [canonical page archetypes](docs/PAGE-ARCHETYPES.md) and [interaction contracts](docs/INTERACTION-CONTRACTS.md) for composition. Storybook organizes foundations, primitives, components, composites, interaction patterns, page archetypes and reference experiences. The package catalog distinguishes foundation candidates, other candidates and experimental components. Prefer existing primitives over new wrappers. Start with the [developer guide](docs/DEVELOPER-GUIDE.md) and [product capability comparison](docs/PRODUCT-CAPABILITY-COVERAGE.md).

Brentwood V1 identity, verified package steps and the retained database/capability alignment are summarized in [the Brentwood V1 integration capability matrix](docs/BRENTWOOD-V1-INTEGRATION-CAPABILITY-MATRIX.md).
