# December 6, 2026 — page inventory baseline

## Meaningful changes

Reviewed Becomuna's agent-first documentation cleanup on integration/consolidate-2026-12 at 585fc877 (not main). Applied the same separation of standing rules, product inventory, active work and dated evidence to this initiative; retired the numbered directive into active work with Git history preserved. Cataloged current and candidate app route declarations, CAN OS route files and navigation metadata, and working page groupings. Reviewed native Class, recorded learning, role home, messages, and existing Brentwood reference stories. Reorganized existing Section 07 stories with stable explicit IDs; moved generic ProductShell to Section 06. No page exports or application changes.

## Verification

Source-derived route mapping: 94 declarations across integration and main-only differences; 0 unmapped current declarations (excluding explicit transport/public/alias cases); 196 legacy route files; 58 candidate page groups. 0 proposed legacy file references not present in tree. No browser, build, package or full semantic acceptance is claimed; direct GitHub access from the execution container failed DNS resolution. Verify the exact committed revision in CI and review unresolved rows before accepting the inventory.

## Remaining work

Complete semantic disposition of unresolved legacy routes and active Becomuna branch work, including actual role navigation, variant boundaries and data/action contracts. Verify all stories and package gates; correct any formatter/build failures. Promote the learner Class and reusable templates only after inventory and governance acceptance. See [active state](../../STATE.json).

## References

- [Becomuna documentation baseline](https://github.com/bryanhkelly/becomuna/tree/585fc87760e4cd15855bf72ce002600742bc8221/docs/development)
- [CAN OS source](https://github.com/bryanhkelly/can-os/tree/e8a513cded5e3140551f92e2ef464444b49f3324)
- [Brentwood main baseline](https://github.com/bryanhkelly/brentwood/tree/2cebc623158e2f111aff1b37d3ef26539ce69ba3)
- [Retired numbered directive](https://github.com/bryanhkelly/brentwood/blob/73fc4874601fb4ec54b977c62bff8e0c4a760787/docs/workstreams/01-PRODUCT-PAGE-INVENTORY-AND-ORGANIZATION.md)
- [Page catalog](../../../product/page-catalog.json)
