# Brentwood V1 application integration contract

Current authoritative technical package pin: [VERIFIED-PACKAGE-BASELINE.md](VERIFIED-PACKAGE-BASELINE.md). See [cross-foundation crosswalk](workstreams/CROSS-FOUNDATION-CROSSWALK.md) and [application composition standard](workstreams/APPLICATION-COMPOSITION-STANDARD.md). Earlier counts, revisions and artifacts below are historical.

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

## Current candidate

**Consolidation status:** PR #4 is merged with the Cloudflare Storybook hosting configuration. A narrow geography-filter correction follows the merge. Verify the full main revision and its artifact before promoting the consolidated candidate. The verified predecessor is `46a1c8874192b5b7eee7c30332ee6bd94450c0bc` ([run 47070411335, artifact 15701288032](https://github.com/bryanhkelly/brentwood/actions/runs/47070411335/artifacts/15701288032)); its inner tarball SHA-256 is `8e5176dc2087a36793b148d0b47ab3470295652049e36222906c0fb7cbd4b9c1`. Provenance and checksum were independently read back. This is evidence for the predecessor only, not the consolidated main pin. Use the exact green main artifact and record its revision and checksum when selecting the next integration baseline.

Install only the `integration-candidate` artifact from the green `Design system verification` run on the commit being consumed. Verify `SHA256SUMS` and `provenance.json` before install. `sourceRevision` must equal that commit (the pull-request head, not GitHub's temporary merge commit), `sourceClean` must be true, and the package must be `@becomuna/brentwood@1.0.0-alpha.1` (`becomuna-brentwood-1.0.0-alpha.1.tgz`). Catalog status stays `candidate`. The named freeze is `scripts/public-api-freeze.mjs` (174 exports on this revision: 112 runtime, 62 types). Node 24. React peer `^19.2.0`.

This is a private candidate, not stable `1.0.0`. Stable publication and the compact Becomuna B identity still require owner approval. Do not install historical tarballs from `ba41e104`, `29797e38`, or `@becomuna/design-system@7.0.0-alpha.0`. Those pins predate this acceptance revision.

Owner visual approval and real rebuilt-app Pass 1 remain open. Analytics application wiring remains a separate workstream. A later commit does not replace this pin until its own provenance artifact is verified.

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

Application owns query state, authorization, route transitions, draft validity, commands and persisted results. Provide controlled values, authorized options, valid destinations and explicit callbacks to Brentwood. ProductShell onNavigate receives the ordinary activation event; preventDefault only when the application router handles that destination. Keep modified clicks native. On actual route transition focus the new page heading or PageFrame; do not override normal dialog close focus unnecessarily.

Use QueryState for observed query loading/error/empty state. Use ContextTray or ActionDialog for local editing and confirmation. Preserve drafts during failed commands and pending state; announce success only after an actual confirmed outcome. Avoid duplicate requests. Use canonical controls, Field, ActionFooter, StatusBadge and WorkspaceNotice. Authorization is never inferred from a hidden or disabled action.

Use native Classes in the application instructional model, never a parallel school Section model. Content sections within an editor are document organization, not instructional roster entities. Participation, attendance, assignment submission, review and grade are distinct. Non-credit learning can still have scores. Site readiness, website publication and enrollment availability are distinct. Programs and offerings are distinct. Persist business records through the canonical API/SDK; database readback is evidence, not a replacement mutation path.

## Acceptance and ownership

The consuming application must provide real end-to-end API-driven verification and accessibility of each retained workflow. Review all role-specific paths at 320/390/768/1280/1440 CSS px, with keyboard navigation, focus visibility and native browser zoom/text resize in representative real app pages. The package's 320px viewport verifies reflow geometry; its CSS root-font resize probe is not equivalent to full native zoom or assistive-technology certification. Review actual rendered artifacts at the chosen commit; report failures and accepted limitations. Do not modify the old application/database during design-system preparation. Version locking and publication require explicit approval, including the separate intelligence pass.

## Expanded product reference evidence

See [commerce, enrollment and intelligence handoff](COMMERCE-ENROLLMENT-HANDOFF.md) for scenario mapping and outstanding domain decisions. The verified candidate includes 14 additional Storybook stories covering purchasing, licensing, enrollment, admissions, billing, marketplace, subscriptions, registrar transfers, funding claims, benefit allocation and transaction history. These are tested fixture interactions, not actual API transactions. Do not infer production authorization, payment integration or metric correctness from them. The analytics owner retains separate acceptance.
