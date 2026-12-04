# Verified integration package — December 4, 2026

**Status: technically verified candidate, not a stable release or whole-system acceptance.**

| Field | Verified value |
| --- | --- |
| Package | `@becomuna/brentwood@1.0.0-alpha.1` |
| Source revision | [7cd7741a098080f2f4a12c195f2ed97f4696ca92](https://github.com/bryanhkelly/brentwood/commit/7cd7741a098080f2f4a12c195f2ed97f4696ca92) |
| Source tree | `e995df7506ad135109e84b037b698506b162bc0e` |
| CI | [47339933400](https://github.com/bryanhkelly/brentwood/actions/runs/47339933400), attempt 1, successful |
| Artifact | [integration-candidate 15843342821](https://github.com/bryanhkelly/brentwood/actions/runs/47339933400/artifacts/15843342821) |
| Inner archive | `becomuna-brentwood-1.0.0-alpha.1.tgz` |
| SHA-256 | `92d7901a9386d109f130c3bc7ae06dc1827743b83b1fe1c690d0d9bcce977786` |
| Source clean | true |
| Node | v24.22.3 |
| Catalog | 308 named public exports: 174 runtime values, 134 types |
| Browser verification | 331/331 tests; 87/87 files |
| Responsive capture | 425 screenshots; capture job passed |
| Deployment | Workers Builds passed on source revision; deployed Storybook readback showed new component families |

Artifact downloaded and extracted independently; provenance and SHA256SUMS matched the exact inner archive. Catalog counted from the packed package, not estimated from source additions. Runtime values are not all individual visual components.

## Installation contract

Use the exact archive above, verify its digest and install through the consuming application's package manager and lockfile. Import public package exports and compiled styles only. Do not use a floating branch or rebuild the artifact under the same pin. A later documentation-only commit does not invalidate this recorded artifact; any replacement package requires its own green verification, provenance and checksum. This document is not a tag or publication authorization.

## Remaining acceptance

- Full manual visual/accessibility acceptance of the exact candidate, including newly added states; automated capture is not owner approval.
- Separate reporting/intelligence owner acceptance.
- Backend contract reconciliation and accepted phase gates; see [cross-foundation crosswalk](workstreams/CROSS-FOUNDATION-CROSSWALK.md).
- Actual consuming application Pass 1 and end-to-end persistence evidence remain separate.
- Owner-approved stable release and product identity. Existing V7 directive denotes the Becomuna application generation; Brentwood V1 denotes the package product/release line. No change to package version or approved visual language.

Historical test counts and artifact references elsewhere remain historical; this is the authoritative verified package pin unless superseded by a new verified manifest.
