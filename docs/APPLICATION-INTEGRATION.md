# Brentwood V1 application integration contract

Status: candidate. Consume an explicitly selected, green Git revision and its packed artifact. Brentwood is the independent design foundation for the Becomuna product. The design system is presentation-only, and its Storybook fixtures are not application implementations.

## Implementation readiness

The Brentwood V1 package is prepared for final independent package verification and subsequent Becomuna Pass 1 consumption. Use only the exact green candidate produced from `1.0.0-alpha.1`, verify provenance and install the inner tarball. Owner visual signoff and stable `1.0.0` approval remain separate.

## Pass 1 checklist (rebuilt app)

1. Download the `integration-candidate` CI artifact for the pinned commit. Verify `SHA256SUMS` and `provenance.json`. Install that exact tarball (not a floating branch, not a local unpack).
2. Import `@becomuna/brentwood/styles.css` once at the product root.
3. Mount one `ProductShell` with the application router owning destinations and current page (`onNavigate` + native modified clicks).
4. Render one collection or record page through `PageFrame` / `PageHeader` (or `RecordHeader`) with authorized read models.
5. Verify skip-to-content, one main landmark, one h1, focus on route change, and 320/1280 reflow in the real app shell.

Pass 1 targets the rebuilt Becomuna application foundation only. Do not retrofit the retired implementation or change its data model. In the database → design → API → screens rebuild sequence, Pass 1 refers to actual application consumption after the foundational phases. Independent package consumer verification can proceed now. Use the cross-foundation handoff for the expanded product coverage. Analytics/intelligence application wiring is a separate workstream. Storybook references are not a substitute for packed-tarball integration.

## Brentwood V1 candidate contract

## Final Brentwood V1 local candidate

| Item | Verified value |
|---|---|
| Implementation revision | `29797e38c58f81c1e6745aa8be3a9573401099a8` |
| Package | `@becomuna/brentwood@1.0.0-alpha.1` |
| Tarball | `becomuna-brentwood-1.0.0-alpha.1.tgz` |
| Tarball SHA-256 | `551f2b80b8b2c60ed49ab79a942a0e652d086deca5a776baaea7edcff1232920` |
| npm integrity | `sha512-C8lCFaBQ6bJkN51ku2v4+U7oE6g+SbfEFPy+Tgfh7i0YetOz8N7AIVm2gOzXLHAD8zaceBr/PE4+oh3fyRoZzA==` |
| Node / React | Node `24.22.1`; React peer `^19.2.0` |
| Browser package evidence | 320px and 1280px typed external-consumer workflow passed |
| Catalog | candidate status; 150 named exports; 95 runtime / 55 types |

This is a private candidate, not stable `1.0.0` publication. Stable publication and the compact Becomuna B identity still require owner approval.

Use this explicitly pinned candidate for initial non-reporting application consumption, not a final whole-system lock.

| Item | Verified value |
| --- | --- |
| Historical source revision | `ba41e104a4824f607b636af08fad0a1d92c4d678` |
| CI | [47036248050](https://github.com/bryanhkelly/design-system/actions/runs/47036248050) — success |
| Tested package artifact | [integration-candidate 15686257615](https://github.com/bryanhkelly/design-system/actions/runs/47036248050/artifacts/15686257615) |
| Historical package | `@becomuna/design-system@7.0.0-alpha.0` |
| Historical tarball | `becomuna-design-system-7.0.0-alpha.0.tgz` |
| SHA-256 (tarball bytes) | `b5cd8badb219584b6905466b4e4efdd9da337696001940c8d4496a335938de8e` |
| npm integrity | `sha512-HMrkL08C+ndnSfYN6stKxOOvfbSHYej1A5EbpeoqhQrKLLV6eqb2j+DQxW/OlqpzsZj6FIodBLkVVSUSTA+QUA==` |
| Build Node | `v24.22.3` |
| Catalog | candidate, 150 exports (95 runtime, 55 types) |

Independent artifact readback confirmed SHA-256, npm SHA-512 integrity, provenance revision `ba41e104`, `sourceClean: true`, package name/version, and compiled public entry points. Full CI passed 224 browser tests, 52 foundation tests and 310 captures. Named public-API freeze holds (88 frozen values / 41 frozen types); analytics baseline includes heatmap exports. This pin replaces `8b21149`. The package tarball is byte-identical to that pin; expanded reference stories and capture coverage are outside the runtime package. Captures of several new interactive stories showed transient states; dedicated deterministic review stories were added after this verified pin and require fresh CI. Owner visual approval and real rebuilt-app Pass 1 remain open. Later analytics-only commits do not automatically replace this pin.

Extract the CI artifact, verify the tarball against SHA256SUMS and provenance.json, then install the exact tarball through the rebuilt application's package manager. Record this source revision and checksum with the dependency lockfile. Do not install from a floating branch, repack the tarball, or use a failed-run diagnostic artifact.

## Install and consume

- Prefer the verified tarball retained by CI. For a local candidate build, use the repository's Node 24 version and npm ci, then npm run build and npm run test:package with Chromium installed. The smoke test retains the exact tested tarball and provenance in artifacts/consumer-package after successful execution. Install that tarball in the rebuilt application using its normal package manager and lockfile. Preserve the exact commit and artifact checksum with the application dependency decision; do not depend on a floating main or an unversioned local directory in production.
- Import `@becomuna/brentwood/styles.css` once at the product root. Import components and types only from `@becomuna/brentwood`. Do not copy fonts, Tailwind internals, component source or tokens. Public/partner-branded websites remain separate.
- Use the generated catalog.json for discovery and candidate classifications. Prefer foundation-candidate and documented candidate components; keep legacy experimental wrappers out of new routes. No stable-release claim until explicit approval.
- Run the package's existing test:package (Chromium must be installed) and application build. The external consumer verifies TypeScript and production bundling; its browser test exercises the packed product shell, record editing, scoped rows and history navigation at 320/1280px. A local fictional fixture is not proof of actual application data flow.

## Integration sequence

| Pass | Application work | Acceptance |
| --- | --- | --- |
| 1 | Establish one product shell and canonical route/page composition | Router owns actual destinations and active state; one main and one primary page heading; skip and return focus work |
| 2 | Connect identity and organization/site context | Server-authorized options only; owner-controlled pending, failed and confirmed state; replace scoped data when confirmed |
| 3 | Restore learner, guardian, teacher, facilitator and registrar workflows | Real canonical HTTP API and generated SDK commands; verify persisted outcomes and visibility, not just UI |
| 4 | Connect program offerings, site establishment, authoring and administrative records | Preserve independent lifecycle states; no hidden side-effect from a draft save |
| 5 | Complete remaining operational surfaces and regression acceptance | Keyboard/pointer/touch, error recovery, reflow and manual visual review with real authorized data |

## State and interaction contract

Application owns query state, authorization, route transitions, draft validity, commands and persisted results. Provide controlled values, authorized options, valid destinations and explicit callbacks to V7. ProductShell onNavigate receives the ordinary activation event; preventDefault only when the application router handles that destination. Keep modified clicks native. On actual route transition focus the new page heading or PageFrame; do not override normal dialog close focus unnecessarily.

Use QueryState for observed query loading/error/empty state. Use ContextTray or ActionDialog for local editing and confirmation. Preserve drafts during failed commands and pending state; announce success only after an actual confirmed outcome. Avoid duplicate requests. Use canonical controls, Field, ActionFooter, StatusBadge and WorkspaceNotice. Authorization is never inferred from a hidden or disabled action.

Use native Classes in the application instructional model, never a parallel school Section model. Content sections within an editor are document organization, not instructional roster entities. Participation, attendance, assignment submission, review and grade are distinct. Non-credit learning can still have scores. Site readiness, website publication and enrollment availability are distinct. Programs and offerings are distinct. Persist business records through the canonical API/SDK; database readback is evidence, not a replacement mutation path.

## Acceptance and ownership

The consuming application must provide real end-to-end API-driven verification and accessibility of each retained workflow. Review all role-specific paths at 320/390/768/1280/1440 CSS px, with keyboard navigation, focus visibility and native browser zoom/text resize in representative real app pages. The package's 320px viewport verifies reflow geometry; its CSS root-font resize probe is not equivalent to full native zoom or assistive-technology certification. Review actual rendered artifacts at the chosen commit; report failures and accepted limitations. Do not modify the old application/database during design-system preparation. Version locking and publication require explicit approval, including the separate intelligence pass.

## Expanded product reference evidence

See [commerce, enrollment and intelligence handoff](COMMERCE-ENROLLMENT-HANDOFF.md) for scenario mapping and outstanding domain decisions. The verified candidate includes 14 additional Storybook stories covering purchasing, licensing, enrollment, admissions, billing, marketplace, subscriptions, registrar transfers, funding claims, benefit allocation and transaction history. These are tested fixture interactions, not actual API transactions. Do not infer production authorization, payment integration or metric correctness from them. The analytics owner retains separate acceptance.
