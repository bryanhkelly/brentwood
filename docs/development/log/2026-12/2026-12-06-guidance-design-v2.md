# Guidance & learning design pass

## Meaningful changes

Introduced specialized guidance presentation patterns, replaced header text actions with a standard help icon, added a responsive nonmodal shell dock and contextual callout emphasis, and integrated a searchable persona guide and evidence-driven onboarding checklist in the reference application. Retained the existing controlled GuidedExperience contract and browser-local state; no live API integration or new dependencies.

## Verification

Added Storybook coverage for search, docked background interaction, target callout, evidence gating, focus restoration and manual help when opted out. Source changes are not executed acceptance evidence; full CI and rendered acceptance remain required.

## Remaining work

Validate the integrated panel in compact, mobile, dark, RTL and screen-reader flows. Expand the guide library beyond the persona's current guide, contextual feature discovery at additional controls, and production authoring/analytics separately. Existing bundle budget remains unchanged.

## References

- [Interaction contracts](../../../INTERACTION-CONTRACTS.md)
- [Guidance patterns](../../../../src/components/workspace/guidance-patterns.tsx)
