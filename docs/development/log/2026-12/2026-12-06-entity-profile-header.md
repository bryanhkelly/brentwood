# Consolidate entity-first record headers

## Meaningful changes

Owner requested a consistent LinkedIn-inspired identity-first header across people, courses, organizations and sites. Extended the existing RecordHeader and Avatar rather than introducing a competing header. Moved the leading identity to the start edge; added prominent person portraits or square entity images, semantic fallback icons, optional metadata and shared summary metrics. Person/Professional profile, Organization, Deployment, Class administration and learner Class now use the shared contract. Added an identity family archetype and original fictional vector fixtures to demonstrate imagery without a network dependency. Updated the existing permanent standard and active work spec.

## Verification

Source changes and story coverage added. Fresh canonical CI and actual screenshot review are required. Existing component-boundary, package-size and visual acceptance issues remain open. No production photo, logo, activity count or asset authorization is implied by fixtures.

## Remaining work

Apply the same header to site/program/course detail candidates as those are built, reconcile full authorized data/action coverage with CAN OS, and complete responsive, RTL, missing-image and visual acceptance. Becomuna remains unchanged.

## References

[Product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md); [active work](../../work/PAGE-TEMPLATES.md).
