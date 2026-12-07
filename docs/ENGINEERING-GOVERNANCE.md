# Brentwood engineering governance

Brentwood remains the sole presentation authority. All work uses the same source, component contracts and approved packed artifact. No local Becomuna overrides or duplicated component implementations are permitted.

## Registry and architecture

Use the [V1 component naming contract](COMPONENT-NAMING.md) and canonical export names. Deprecated names are temporary aliases, never independent components.

Generate the registry with `npm run build:catalog`. The existing catalog includes layer, lifecycle, source, documented purpose, canonical alternatives, story references and required adaptation dimensions. The generated registry requires authored family guidance, typed public signatures, prop metadata, related components and accessibility expectations. Component-specific guidance and story source coverage are reported separately; source discovery is not passing test evidence. Story references are source discovery, not test evidence.

`node scripts/check-component-boundaries.mjs` inventories internal dependencies and blocks core imports of domain/analytics and component imports of public barrels. Resolve TypeScript static, type-only and literal dynamic imports through compiler configuration. Block upward and cross-domain/analytics dependencies, transitive runtime violations, runtime cycles, unresolved internal imports and production dependencies on test/story/application internals. Type-only edges do not count as runtime cycles. Tokens are authored only in the canonical stylesheet and generated into the package.

Run `npm run audit:utilization` to derive a source-usage report from the public catalog, reference application and library compositions. After building the catalog, optionally run `node scripts/component-utilization.mjs /path/to/becomuna` to record named value imports in the consuming web application. CI retains the reference report. Source references do not establish runtime reachability, successful tests or production adoption; track those separately against exact revisions.

Before adding a component, search the registry, extend an appropriate canonical component or submit a component request containing the scenario, proposed public contract, owner, adaptation and accessibility tests. Do not implement a competing application component.

## Performance and adaptation

The 16/28/150 kB compressed initial JavaScript limits (Button, core controls, whole library) are hard gates. Reduce measured initial payload without removing functionality or relaxing the approved budgets. The bundle evidence separates initial and lazy JavaScript and inventories CSS and font bytes. The isolated consumer builds the approved package and candidate on the same Becomuna revision; its Vite manifest measures cold and incremental page-module JavaScript, CSS and assets in raw, gzip and Brotli bytes. These are transfer estimates, not measured network timing. Page budgets (`scripts/route-budgets.mjs`) fail the consumer job if Becomuna's initial JavaScript grows more than 5%, or any existing page more than 10%, against the approved package on the same revision. They protect what users download; the whole-library limit is a regression guard for a synthetic import of everything. Do not increase budgets without measured justification and approval.

CI exercises Chromium light/dark, compact, RTL, Firefox and WebKit. Capture evidence also covers enlarged text, text spacing, forced colors and reduced motion. Actual Safari/iOS and real assistive technology are manual gates. Intelligence retains ownership of reporting locale, currency and chart acceptance. Locale never implies currency conversion.

## Release and health

CI publishes a staging package only after primary technical checks, runs the isolated Becomuna consumer preflight independently of visual approval, and publishes an integration candidate only after all required browser, consumer and visual checks pass. Verify checksum and provenance. Intentional screenshot changes require a review label named `visual-ok-<full PR head SHA>`, backed by the rendered evidence for that exact revision. A new commit invalidates the previous label. Never approve missing evidence.

The build health report is available at `storybook-static/brentwood-health.html` and as JSON. It reflects measured build evidence and identifies missing measurements; it does not imply manual or downstream acceptance.

The consumer CI job checks a disposable Becomuna main checkout; complete authenticated browser business scenarios before promoting the approved pin. Store approved tarball, checksums, provenance and visual review manifest as durable versioned release assets after explicit owner acceptance. The ordinary CI artifact retention period is not archival storage.

## Acceptance

Do not merge or promote on source inspection alone. Record the exact passing revision, artifacts, owner visual review, screen-reader results and downstream compatibility in OPEN-GAPS. Keep the existing approved package until that decision.
