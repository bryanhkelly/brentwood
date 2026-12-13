# Brentwood product presentation

The [page catalog](page-catalog.json) is the single structured inventory for the page consolidation initiative. It records source revisions, current application route mappings, legacy route-file candidates and navigation metadata, proposed page identities, generation classifications and unresolved coverage. It is not a claim of production readiness or an alternate business capability registry.

- [Dashboard experience standard](DASHBOARD-EXPERIENCE-STANDARD.md) governs role home composition and acceptance.
- [Page archetypes](../PAGE-ARCHETYPES.md) and [component guidance](../COMPONENT-GUIDANCE.md) remain the existing design authority.
- [Product page standard](../engineering/PRODUCT-PAGE-STANDARD.md) defines the permanent page boundary.
- [Development state](../development/STATE.json) identifies active work and acceptance.

## Initial organization

Section 07 is organized by actual product audience and function: Learner, Guardian, Instruction, Administration, Shared, Commerce and Intelligence. Existing reference stories retain their identifiers; generic ProductShell belongs under Section 06. The catalog distinguishes role variants, transport, and unresolved legacy capabilities rather than turning every route into a page. Existing visual reference stories are not automatically production exports.

## Current review limits

CAN OS route files and navigation metadata have been inventoried; selected native Class, recorded learning, home, messages and route-navigation source were reviewed. The remaining unresolved legacy rows need semantic disposition and actual contracts before catalog acceptance. The Becomuna integration branch is a candidate, not the release baseline. Keep source evidence and actual acceptance distinct.

A legacy row marked `reference-journey-implemented` names its `journey` and the dated development log that records the browser evidence. It means the retained capability works end to end in the reference application and was compared with the pinned CAN OS route; it is not page acceptance, which stays `not-verified` until independent review.
