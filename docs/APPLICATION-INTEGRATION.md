# Brentwood V1 application integration contract

Current authoritative technical package pin: [VERIFIED-PACKAGE-BASELINE.md](VERIFIED-PACKAGE-BASELINE.md). See [cross-foundation crosswalk](workstreams/CROSS-FOUNDATION-CROSSWALK.md) and [application composition standard](workstreams/APPLICATION-COMPOSITION-STANDARD.md). Earlier counts, revisions and artifacts below are historical.

Status: candidate. Consume an explicitly selected, green Git revision and its packed artifact. Brentwood is the independent design foundation for the Becomuna product. The design system is presentation-only, and its Storybook fixtures are not application implementations.

## Implementation readiness

The Brentwood V1 package is prepared for final independent package verification and subsequent Becomuna Pass 1 consumption. Use only the exact green candidate produced from `1.0.0-alpha.1`, verify provenance and install the inner tarball. Non-reporting owner visual approval and manual accessibility review are accepted by owner decision December 4, 2026. Stable release owner approval was recorded December 4; technical clearance of the exact new artifact remains separate.

## Pass 1 checklist (rebuilt app)

1. Download the `integration-candidate` CI artifact for the pinned commit. Verify `SHA256SUMS` and `provenance.json`. Install that exact tarball (not a floating branch, not a local unpack). The staged package is also verified against the exact CI head revision, workflow run ID and run attempt before consumer testing and promotion. Technical staging can support a consumer check even when visual comparison fails; staging is never a promotable artifact. All package, visual, cross-browser, downstream consumer and performance gates remain mandatory. A failed-job-only rerun cannot promote a stale attempt’s staged archive; use a complete workflow rerun.
2. Import `@becomuna/brentwood/styles.css` once at the product root.
3. Mount one `ProductShell` with the application router owning destinations and current page (`onNavigate` + native modified clicks).
4. Render one collection or record page through `PageFrame` / `PageHeader` (or `RecordHeader`) with authorized read models.
5. Verify skip-to-content, one main landmark, one h1, focus on route change, and 320/1280 reflow in the real app shell.

Pass 1 targets the rebuilt Becomuna application foundation only. Do not retrofit the retired implementation or change its data model. In the database → design → API → screens rebuild sequence, Pass 1 refers to actual application consumption after the foundational phases. Independent package consumer verification can proceed now. Use the cross-foundation handoff for the expanded product coverage. Analytics/intelligence application wiring is a separate workstream. Storybook references are not a substitute for packed-tarball integration.

## Brentwood V1 candidate contract

## Current candidate

Use the authoritative [verified package baseline](VERIFIED-PACKAGE-BASELINE.md): ff793e5, run 47348366244, artifact 15850006336. Independent provenance/checksum verification completed; installed-package smoke and typed consumer browser workflow passed. Catalog: 353 exports (191 runtime values, 162 types). Node 24, React peer `^19.2.0`. Exact archive and checksum are recorded in the baseline document. Subsequent corrective code requires a fresh verified artifact before changing the pin.

This is a private candidate, not stable `1.0.0`. Non-reporting visual approval and manual accessibility review are closed. Analytics owner acceptance was recorded December 4; new analytics dark colors, backend phase acceptance, and real rebuilt-app Pass 1 remain open. Do not install historical tarballs or floating branches.

## Install and consume

- Prefer the verified tarball retained by CI. For a local candidate build, use the repository's Node 24 version and npm ci, then npm run build and npm run test:package with Chromium installed. The smoke test retains the exact tested tarball and provenance in artifacts/consumer-package after successful execution. Install that tarball in the rebuilt application using its normal package manager and lockfile. Preserve the exact commit and artifact checksum with the application dependency decision; do not depend on a floating main or an unversioned local directory in production.
- Import `@becomuna/brentwood/styles.css` once at the product root. Import components and types from the layer entry points: `@becomuna/brentwood/core`, `/patterns`, `/pages`, `/domain` and `/analytics`. The catalog's `entryPoint` field names each export's entry. The root `@becomuna/brentwood` is a transitional aggregate of the four layers and is removed before a stable release. All canonical page compositions (including domain and analytics pages) import from `/pages`. Reusable controls and reporting primitives remain on their respective layer entries. Use the catalog for associated types. Do not copy fonts, Tailwind internals, component source or tokens. Public/partner-branded websites remain separate.
- Use the generated catalog.json for discovery and candidate classifications. Prefer foundation-candidate and documented candidate components; keep legacy experimental wrappers out of new routes. No stable-release claim until explicit approval.
- Run the package's existing test:package (Chromium must be installed) and application build. The external consumer verifies TypeScript and production bundling; its browser test exercises the packed product shell, record editing, scoped rows and history navigation at 320/1280px. A local fictional fixture is not proof of actual application data flow.

## Runtime requirements (unreleased changes)

These apply to the unreleased changes pending in [.changeset/](../.changeset/), not to the ff793e5 pin.

- **Browsers:** current Chrome and Edge, Firefox 125+, and Safari 17+. Popovers, menus and listboxes use the native popover API; dialogs use native `<dialog>`. Older browsers are not supported and there is no polyfill.
- **Theme and density:** set `data-theme="light" | "dark" | "system"` and `data-density="compact" | "standard" | "comfortable"` on `<html>` (or a subtree). The application owns the user's preference and its persistence; set the attribute during server rendering to avoid a flash of the wrong theme.
- **Accessibility preferences:** set `data-motion="reduce"`, `data-text-size="large"`, `data-contrast="more"` and `data-links="underline"` on `<html>` from the person's saved settings. They add to the operating-system preferences and apply in light and dark themes. Larger text scales every rem-based size; more contrast gives secondary text the primary text color and strengthens boundaries; underlined links underline every text link, not links presented as buttons.
- **Workspace width:** `data-workspace-width="adaptive" | "centered" | "full"` on the application root affects wide and dashboard compositions only. Use `ProductShell` controlled collapse props for persisted navigation choices and `automaticCollapse` for the responsive default. Persistence belongs to the application.
- **Locale:** wrap the app in `BrentwoodProvider` with the user's `locale` and `timeZone`, and pass `strings` to translate built-in labels. Core strings are top-level keys; pattern and domain strings sit in namespaces (for example `strings={{ schedule: { selectedDate: "…" } }}`) and can be overridden one key at a time (`BrentwoodStringOverrides`). Interpolated strings are functions. Weekday names come from `Intl` for the provider's locale. Text the application supplies (titles, labels, statuses it names) is never translated by the design system.
- **Server components:** the ESM entry starts with `"use client"`. Import Brentwood from client components or pass server data to them as props.
- **Fonts:** `styles.css` imports `fonts.css`, which references packaged WOFF2 files. Your bundler must copy them; do not self-host different font files.
- **Tokens:** `@becomuna/brentwood/tokens.json` (DTCG 2025.10) is for tools such as charts or email templates that cannot read CSS variables. Components read CSS variables, not this file.
- **Bundle size:** the chart plotting code is already a separate chunk that `ReportChart` loads on first render. Pages without charts do not download it; keep it that way by not importing chart internals. Uploads, message composing, authoring and administrative panels also load the first time they are shown. They present their own loading and retry states; set `onDeferredFeatureRecovery` on `BrentwoodProvider` to decide what a repeated failure does.

## Integration sequence

| Pass | Application work                                                                    | Acceptance                                                                                                               |
| ---- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1    | Establish one product shell and canonical route/page composition                    | Router owns actual destinations and active state; one main and one primary page heading; skip and return focus work      |
| 2    | Connect identity and organization/site context                                      | Server-authorized options only; owner-controlled pending, failed and confirmed state; replace scoped data when confirmed |
| 3    | Restore learner, guardian, teacher, facilitator and registrar workflows             | Real canonical HTTP API and generated SDK commands; verify persisted outcomes and visibility, not just UI                |
| 4    | Connect program offerings, site establishment, authoring and administrative records | Preserve independent lifecycle states; no hidden side-effect from a draft save                                           |
| 5    | Complete remaining operational surfaces and regression acceptance                   | Keyboard/pointer/touch, error recovery, reflow and manual visual review with real authorized data                        |

## State and interaction contract

Application owns query state, authorization, route transitions, draft validity, commands and persisted results. Provide controlled values, authorized options, valid destinations and explicit callbacks to Brentwood. ProductShell onNavigate receives the ordinary activation event; preventDefault only when the application router handles that destination. Keep modified clicks native. On actual route transition focus the new page heading or PageFrame; do not override normal dialog close focus unnecessarily.

Use QueryState for observed query loading/error/empty state. Use Drawer or ActionDialog for local editing and confirmation. Preserve drafts during failed commands and pending state; announce success only after an actual confirmed outcome. Avoid duplicate requests. Use canonical controls, Field, ActionFooter, StatusBadge and Notice. Authorization is never inferred from a hidden or disabled action.

Use native Classes in the application instructional model, never a parallel school Section model. Content sections within an editor are document organization, not instructional roster entities. Participation, attendance, assignment submission, review and grade are distinct. Non-credit learning can still have scores. Site readiness, website publication and enrollment availability are distinct. Programs and offerings are distinct. Persist business records through the canonical API/SDK; database readback is evidence, not a replacement mutation path.

## Acceptance and ownership

The consuming application must provide real end-to-end API-driven verification and accessibility of each retained workflow. Review all role-specific paths at 320/390/768/1280/1440 CSS px, with keyboard navigation, focus visibility and native browser zoom/text resize in representative real app pages. The package's 320px viewport verifies reflow geometry; its CSS root-font resize probe is not equivalent to full native zoom or assistive-technology certification. Review actual rendered artifacts at the chosen commit; report failures and accepted limitations. Do not modify the old application/database during design-system preparation. Version locking and publication require technical clearance of the exact artifact and fresh approval of unreleased changes.

## Expanded product reference evidence

See [commerce, enrollment and intelligence handoff](COMMERCE-ENROLLMENT-HANDOFF.md) for scenario mapping and outstanding domain decisions. The verified candidate includes 14 additional Storybook stories covering purchasing, licensing, enrollment, admissions, billing, marketplace, subscriptions, registrar transfers, funding claims, benefit allocation and transaction history. These are tested fixture interactions, not actual API transactions. Do not infer production authorization, payment integration or metric correctness from them. The analytics owner retains separate acceptance.
