# Reference demo improvements (2026-12-15)

## Scope

Implemented owner-requested demo app improvements except social/Open Graph cards (item 10).

## Changes

- Suggested demo paths on the Level 0 account gate with one-click sign-in and deep links.
- In-app and gate **Reset simulation data** clearing local/session fictional state.
- Seeded community center staff grants (`staff-9001`–`9006`); site/registrar/facilitation personas receive grant-backed authority from the matching seeded grant on the active route, without persisting a duplicate staff actor when choosing persona rows in the workspace switcher.
- Per-site Launch Studio snapshots (`siteLaunches`) initialized when adding a site.
- SDK simulation notices on distributed-class and program-class command feedback; `sdk-gap-dispositions.json` documents intentional partial/gap adapters.
- Live-vs-archive notice on intelligence report pages; browser journeys `demo-entry-paths` and `archetype-routes-smoke`.

## Verification

- Integrated on **main** at merge `33df5aff7d17a16bea5e5ff0a17b687100671782` (PR #57).
- `npm run reference:test` — 235 pass on merged main (local).
- `reference-application` (full `reference:browser` suite) passed on PR head `cc64bfdc` in GitHub Actions; full `verify` / performance / Netlify gates remain owned by the design-system workflow.

## Follow-up (same day, main)

- Extracted `reference-identity.ts` (grant resolution, switcher value, site-leader grant detection) with unit tests; `referenceSession.selectPersona` clears acting staff without binding pilot grants.
- Corrected implicit grant resolution: a defined route persona never falls back to stored persona (learner/guardian routes stay free of site-leader grants).
- Documented identity model in `apps/reference/README.md` and `OPEN-GAPS.md` §9.

## Limitations

- Catalog journey completion (196 legacy rows) remains incremental; this slice improves entry, grants, launch linkage, and regression coverage only.
- Historical closed-cohort archive in participation analysis remains intentionally separate from mutable pilot state.
