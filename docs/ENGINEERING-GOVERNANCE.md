# Brentwood engineering governance

Brentwood remains the sole presentation authority. All work uses the same source, component contracts and approved packed artifact. No local Becomuna overrides or duplicated component implementations are permitted.

## Registry and architecture

Use the [V1 component naming contract](COMPONENT-NAMING.md) and canonical export names. V1 consolidation removes obsolete names and contracts with their consumer migration; permanent aliases and competing implementations are prohibited.

Generate the registry with `npm run build:catalog`. The existing catalog includes layer, lifecycle, source, documented purpose, canonical alternatives, story references and required adaptation dimensions. The generated registry requires authored family guidance, typed public signatures, prop metadata, related components and accessibility expectations. Component-specific guidance and story source coverage are reported separately; source discovery is not passing test evidence. Story references are source discovery, not test evidence.

`node scripts/check-component-boundaries.mjs` inventories internal dependencies and blocks core imports of domain/analytics and component imports of public barrels. Resolve TypeScript static, type-only and literal dynamic imports through compiler configuration. Block upward and cross-domain/analytics dependencies, transitive runtime violations, runtime cycles, unresolved internal imports and production dependencies on test/story/application internals. Type-only edges do not count as runtime cycles. Tokens are authored only in the canonical stylesheet and generated into the package.

Run `npm run audit:utilization` to derive a source-usage report from the public catalog, reference application and library compositions. After building the catalog, optionally run `node scripts/component-utilization.mjs /path/to/becomuna` to record named value imports in the consuming web application. CI retains the reference report. Source references do not establish runtime reachability, successful tests or production adoption; track those separately against exact revisions.

Before adding a component, search the registry, extend an appropriate canonical component or submit a component request containing the scenario, proposed public contract, owner, adaptation and accessibility tests. Do not implement a competing application component.

## Performance and adaptation

The 16/28/150 kB compressed initial JavaScript limits (Button, core controls, whole library) are hard gates. Reduce measured initial payload without removing functionality or relaxing the approved budgets. The bundle evidence separates initial and lazy JavaScript and inventories CSS and font bytes. The isolated consumer builds the approved package and candidate on the same Becomuna revision; its Vite manifest measures cold and incremental page-module JavaScript, CSS and assets in raw, gzip and Brotli bytes. These are transfer estimates, not measured network timing. Page budgets (`scripts/route-budgets.mjs`) fail the consumer job if Becomuna's initial JavaScript grows more than 5%, or any existing page more than 10%, against the approved package on the same revision. They protect what users download; the whole-library limit is a regression guard for a synthetic import of everything. Do not increase budgets without measured justification and approval.

CI exercises Chromium light/dark, compact, RTL, Firefox and WebKit. Capture evidence also covers enlarged text, text spacing, forced colors and reduced motion. Actual Safari/iOS and real assistive technology are manual gates. Intelligence retains ownership of reporting locale, currency and chart acceptance. Locale never implies currency conversion.

## Release and health

CI publishes a staging package only after primary technical checks, runs the isolated Becomuna consumer preflight independently of visual approval, and publishes an integration candidate only after all required browser, consumer and visual checks pass. Verify checksum and provenance. On main, every push is pixel-compared with the last verified main run; intentional screenshot changes need a reviewer approval scoped to that baseline run in `scripts/baselines/approved-visual-changes.json` (see the [visual review checklist](VISUAL-REVIEW-CHECKLIST.md#pixel-diff-gate-on-main)). On a pull request they require a review label named `visual-ok-<full PR head SHA>`, backed by the rendered evidence for that exact revision. A new commit invalidates the previous label. Never approve missing evidence.

The build health report is available at `storybook-static/brentwood-health.html` and as JSON. It reflects measured build evidence and identifies missing measurements; it does not imply manual or downstream acceptance.

The consumer CI job checks a disposable Becomuna main checkout; complete authenticated browser business scenarios before promoting the approved pin. Store approved tarball, checksums, provenance and visual review manifest as durable versioned release assets after explicit owner acceptance. The ordinary CI artifact retention period is not archival storage.

## Acceptance

Do not merge or promote on source inspection alone. Record the exact passing revision, artifacts, owner visual review, screen-reader results and downstream compatibility in OPEN-GAPS. Keep the existing approved package until that decision.

## Binding consolidation and acceptance gates

Owner-authorized V1 consolidation is a corrective program, not discretionary expansion. Preserve functional parity and application-owned business rules. Breaking changes are authorized; preserve the approved production package pin until downstream verification and explicit release acceptance. Use the existing page catalog, component registry, development state and OPEN-GAPS, not parallel inventories.

For each work assignment, record the following gates in its existing work specification and dated development evidence:

1. Inventory: identify every implementation, consumer, alias, override, overlapping responsibility and relevant legacy capability.
2. Architecture: identify the sole authoritative owner, typed contract, boundaries, deletion plan and consumer migration scope. Review conflicting concurrent changes.
3. Design proof: demonstrate the shared contract against dissimilar scenarios and difficult content, narrow containers and responsive states before proliferating variants.
4. Implementation: implement the canonical contract with automated enforcement and representative interaction tests.
5. Migration and deletion: migrate every affected consumer and delete obsolete contracts, redundant implementations and presentation overrides in a coherent revision.
6. Independent verification: a reviewer other than the implementing agent verifies architecture, functionality, accessibility and rendered quality against the exact candidate revision. Record reviewer identity, findings and evidence; a self-review is not independent.
7. Integration acceptance: verify the combined main revision, reconcile concurrent work, record evidence and unresolved gaps, and obtain integration-owner acceptance before retiring the assignment. A subsequent relevant change invalidates affected evidence.

### Ownership of presentation decisions

- ProductShell: application navigation, contextual dock and shell behavior.
- Physical layout: width, gutters, region geometry, responsive transformation, scroll ownership and sticky regions.
- Header foundation: title, identity, back navigation, breadcrumbs and page actions.
- Section foundation: section heading, spacing, boundary treatment and content arrangement.
- Card foundation and CardCollection: card anatomy, size, orientation, footer and collection tracks.
- Typography and tokens: visual hierarchy, semantic color, spacing and density.
- Media foundation: aspect ratio, fit, artwork and fallback.
- Controls and forms: input, validation, command semantics and action footer.
- Overlay foundation: focus, placement, dismissal and modality.
- Intelligence foundation: analytical presentation and measure visualization; application supplies authoritative measures.

The existing catalog records concrete owners and consumers. Do not create a new component when its responsibility belongs to an existing owner.

### Mandatory closure thresholds

Zero consumer presentation overrides, competing authoritative implementations, obsolete properties or aliases in the migrated scope, unclassified candidate surfaces, unmapped affected routes, unresolved critical accessibility defects or unapproved critical regressions. Require complete affected-consumer migration and ownership classification. Report measured counts with source revision and evidence, not invented scores. Where a static checker cannot prove semantic correctness, require independent source and rendered review. Do not equate absence of detected violations with completeness.

Prove PersonCard across learner, faculty, guardian, trustee and executive; features across classes, people, institutions, events and editorial content; collections across sparse, large, shelf and narrow-container states; questionnaire across examination, facility questionnaire, evaluation and application; headers across person, organization, site, class and program; layouts across calendar, messaging, studio and instructional experiences. No consumer-specific presentation workaround is acceptable.

Render representative widths 320, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560; test allocated region width, navigation and dock states, long content, empty/loading/error, keyboard, reduced motion, zoom, LTR/RTL and light/dark. Preserve existing CI, accessibility, consumer and performance gates. Independent acceptance and visual approval remain human/reviewer gates until an enforceable repository mechanism exists; do not claim CI enforces them merely because this policy exists.

## Main-first integration and progression

Owner direction (2026-12-10): implement and integrate directly on main in coherent, independently verifiable commits. Do not create long-lived implementation branches, stacked PRs or alternative architectures. Each commit carries its slice's implementation, affected consumer migrations, obsolete code deletion, tests and documentation. Refresh main immediately before committing and preserve concurrent authorized work. A red main is repaired before further feature work; a commit that leaves a known pre-existing failure records it in its development log. A dependent assignment begins only after its predecessor's slice is on main with an exact-revision CI run. Pull requests remain available for owner-requested isolation or independent review of a slice; existing open PRs must be reconciled, not discarded or blindly merged. Preserve independent review, required CI and repository protections.

The integration owner records the main revision, any review PR and the accepted main SHA in the existing work specification or development log. A change to main that affects the candidate invalidates stale verification; reconcile the candidate and rerun applicable checks against the proposed integration revision. Close or retire branches only after accepted integration and preservation of outstanding authorized work. Never treat a draft PR, a passing build on an outdated base or an unmerged contract as the baseline for a new task. This rule supersedes conflicting assignment-local dependency language.
