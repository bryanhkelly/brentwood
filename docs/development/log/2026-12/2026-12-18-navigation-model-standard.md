# Navigation model standard

Date: 2026-12-18. Product-owner directed, following an information-architecture review of Brentwood and Becomuna. Branch `claude/epic-einstein-lp7yg8`.

## Meaningful changes

- Added the [navigation model standard](../../../engineering/NAVIGATION-MODEL.md). It names the shared vocabulary for product navigation (group, destination, address, owned routes, shell routes), the rules every navigation must meet, and where each repository implements it.
- The reference application's `primary-navigation.ts` and Becomuna's `apps/web/src/navigation-model.ts` are the two implementations. Becomuna's model was extracted on the same branch name in that repository.
- No library code, public export or story changed.

## Verification

`npm run docs:check` and `npm run docs:test`.

## Limitations

Becomuna's navigation still uses its capability-based destinations, not the reference application's persona destinations. The standard records this as a review gap (rule 4).
