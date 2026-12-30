# December 28 — docked guidance viewport acceptance

## Meaningful changes

- Match the product shell's CSS dynamic viewport height against a non-layout-affecting 100dvh probe rather than window.innerHeight, which may include scrollbar space. Await the ResizeObserver-driven top-bar measurement while retaining the exact available-height and dock maximum-height assertions.
- No production component, style, public export or size budget is changed.

## Verification

- Candidate run 52373936622 exposed a WebKit-only 811 versus 828 pixel geometry mismatch. Local TypeScript passed and all 15 focused Storybook Chromium interactions (guided experience, questionnaire and assessment) passed, using an available local Chromium binary and a sandbox-only loopback network enumeration workaround. These local accommodations are not committed.
- The pinned independent WebKit run must still confirm the correction.

## Remaining work

- Verify all independent browser engines and visual comparisons. The existing domain and aggregate size failures remain release blockers; no package promotion or consumer pin change is authorized by this test correction alone.

## References

- [Canonical page layer contract](2026-12-28-canonical-pages-layer-contract.md)
- [Candidate CI](https://github.com/bryanhkelly/brentwood/actions/runs/52373936622)
