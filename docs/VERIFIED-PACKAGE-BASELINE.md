# Verified integration package — December 4, 2026

**Status: technically verified candidate, not a stable release or whole-system acceptance.**

| Field                | Verified value                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Package              | `@becomuna/brentwood@1.0.0-alpha.1`                                                                                                  |
| Source revision      | [ff793e563b20f8a106931a65235c96393cfc96d0](https://github.com/bryanhkelly/brentwood/commit/ff793e563b20f8a106931a65235c96393cfc96d0) |
| Source tree          | `489e5c1471bb9b6abb09a2604e0c331d17664587`                                                                                           |
| CI                   | [47348366244](https://github.com/bryanhkelly/brentwood/actions/runs/47348366244), attempt 1, successful                              |
| Artifact             | [integration-candidate 15850006336](https://github.com/bryanhkelly/brentwood/actions/runs/47348366244/artifacts/15850006336)         |
| Evidence             | [verification-evidence 15849781150](https://github.com/bryanhkelly/brentwood/actions/runs/47348366244/artifacts/15849781150)         |
| Inner archive        | `becomuna-brentwood-1.0.0-alpha.1.tgz`                                                                                               |
| SHA-256              | `8c8da19f50e04235fef2cf57899f9e1892ddb8a50fa154f46189bc40e506d971`                                                                   |
| Source clean         | true                                                                                                                                 |
| Node                 | v24.22.3                                                                                                                             |
| Catalog              | 353 named public exports: 191 runtime values, 162 types                                                                              |
| Browser verification | 360/360 tests; 95/95 files                                                                                                           |
| Responsive capture   | 460 screenshots (92 states × 5 widths); no reported document overflow or capture errors                                              |
| Deployment           | Workers Builds passed for the merged revision; live Storybook index readback includes the new families                               |

The exact main artifact was downloaded independently. Its provenance, SHA256SUMS and computed inner archive digest agree. The catalog was counted from the packed archive. PR #23's independently built inner tarball has the same digest; its source tree matches this main revision. Earlier 7cd7741 package pin is historical.

## Downstream compatibility baseline

CI compares every build against the package Becomuna currently installs: source `43da2de`, SHA-256 `a165c98a…`, recorded with its reviewed intentional breaks in [`scripts/baselines/approved-breaks.json`](../scripts/baselines/approved-breaks.json). The archive above is historical evidence, not the comparison baseline.

## Installation contract

Install the exact archive above through the consuming application's package manager and lockfile; verify digest and provenance first. Import public package exports and compiled styles only. Never install from floating main or silently replace the pin. Any subsequent code correction requires its own green artifact before promotion. This document is not authorization to publish or tag stable 1.0.0.

## Acceptance still open

- Non-reporting visual approval and manual accessibility review closed by explicit owner decision December 4, 2026; see [VISUAL-REVIEW-CHECKLIST.md](VISUAL-REVIEW-CHECKLIST.md). Verify the toast accessible-name correction in the acceptance follow-up; it is not part of this artifact. The owner decision does not establish exhaustive accessibility certification.
- Separate intelligence/reporting owner acceptance.
- Backend phase acceptance and real rebuilt-app Pass 1.
- Owner-approved stable release and compact product identity.
