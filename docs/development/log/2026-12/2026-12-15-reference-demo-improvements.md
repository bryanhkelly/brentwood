# Reference demo improvements (2026-12-15)

## Scope

Implemented owner-requested demo app improvements except social/Open Graph cards (item 10).

## Changes

- Suggested demo paths on the Level 0 account gate with one-click sign-in and deep links.
- In-app and gate **Reset simulation data** clearing local/session fictional state.
- Seeded community center staff grants (`staff-9001`–`9006`) and grant-driven site capability; persona labels no longer imply registrar/instructor access without a staff grant.
- Per-site Launch Studio snapshots (`siteLaunches`) initialized when adding a site.
- SDK simulation notices on distributed-class and program-class command feedback; `sdk-gap-dispositions.json` documents intentional partial/gap adapters.
- Live-vs-archive notice on intelligence report pages; browser journeys `demo-entry-paths` and `archetype-routes-smoke`.

## Verification

- `npm run reference:test` (229 pass; `reference-storage.test.ts` still requires full install typescript resolution in isolated runs).
- Not run locally: `npm run reference:browser`, full `npm run check` (pending CI).

## Limitations

- Catalog journey completion (196 legacy rows) remains incremental; this slice improves entry, grants, launch linkage, and regression coverage only.
- Historical closed-cohort archive in participation analysis remains intentionally separate from mutable pilot state.
