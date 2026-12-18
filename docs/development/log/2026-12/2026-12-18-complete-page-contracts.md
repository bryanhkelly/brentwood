# Complete page contracts for Becomuna routes

Date: 2026-12-18. Product-owner directed: pages are designed and composed in Brentwood, exported as presentation components, and made operational in Becomuna. Branch `claude/sharp-mendel-z3v1ke`.

- [AGENTS.md](../../../../AGENTS.md) states that every authenticated Becomuna route renders one Brentwood page export, that a page export is a complete presentation contract, and that a missing page or narrow contract is extended here first.
- The [product page standard](../../../engineering/PRODUCT-PAGE-STANDARD.md#complete-page-contracts) adds "Complete page contracts", including the four layers and sizing a contract from the route it replaces.
- Becomuna's matching change adds `apps/web/page-compositions.json` and a `brentwood:check` rule. At the time, 5 of 83 Becomuna page files rendered one of the 70 page exports in its pinned archive (`7e7b82f0`); 47 have an export to adopt and 26 need one designed.

Evidence: documentation only; `npm run docs:check` and `npm run docs:test`. No component, story or capture change.
