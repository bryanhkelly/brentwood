# Profile related-record previews — 2026-12-08

## Changes

- Add one internal, bounded related-record preview composition using existing rich entity cards for site programs/spaces/team, program deployments, course units, event hosts and authorized study sessions. Existing full tabs and their commands remain intact. Hide absent, loading and errored projections; counts refer to supplied rows only. Never preview restricted collections or registrants.
- Add pilot instructor portfolio description, artwork, format and schedule; enrich published independent educator offering previews with start and tuition facts. Stop representing an event description as an actual agenda.
- Extend existing profile interaction stories for meaningful content and permission boundaries. Apply the exact previous CI formatting patches to three files and update permanent product guidance.

## Verification

Baseline `73500fd` [CI run 48204749534](https://github.com/bryanhkelly/brentwood/actions/runs/48204749534) failed verify formatting and the fixed library size budget. Reference browser was still running at inspection. Guarded source edits and exact formatter patches applied; fresh CI, Storybook and rendered acceptance are required. No local npm/browser environment is available for verification through the connector.

## Remaining

Approved media, credentials, detailed agenda, site facilities, contact, published professional work and outcomes need owner projections. Preserve privacy and avoid fabricated details. No new public exports, screens, capture cases, dependencies or consumer overrides.

## References

- [Product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md)
- [Profile information completeness](2026-12-08-profile-information-completeness.md)
