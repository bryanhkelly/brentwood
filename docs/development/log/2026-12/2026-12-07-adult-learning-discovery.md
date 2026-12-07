# Adult learning discovery and sharing

- Extend the existing My Learning and calendar experiences rather than introducing a new primary navigation item.
- Fictional public noncredit offerings have stable dates and related-course metadata. Recommendations explain the relationship to existing learning; saves are independent of enrollment and scoped to the fictional learner.
- Calendar discovery is opt-in, has a distinct source and never blocks availability or exports as a commitment. Registration uses the existing personal placement transition.
- Public class details expose only offering metadata and permit guest preview before fictional sign-in. Sharing uses an offering URL, clipboard, native device sharing when supported, email and SMS. Restricted learning and private participation evidence are not shared.
- Use existing Brentwood public presentation components. No new library export, external dependency or production service.
- Validation: added focused state tests. Local build, browser interactions, deployment and CI were not run in the connector environment; verify via repository CI. QR, internal messaging, analytics attribution, cross-site authority and production public routes remain outside this pass.
