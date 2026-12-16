# Reference foundations slice 25: self-registration into the distributed Class — 2026-12-14

## Baseline

Continued from `6bc1db5f` on `main`. The distributed Class (`network-local`) accepted Alex Morgan's own registration journey and assisted registration by site staff. Personal learners could not register themselves:

- The personal offering list (`personalReferenceOfferings`) left the Class out.
- Its public page route did not resolve `network-local`.
- The personal learning Class route did not resolve it either, so even a learner registered by staff could not open the Class from their own learning workspace.
- The deployment's capacity and notices counted only Alex Morgan (for example **0 / 24** with other learners registered, and **Alex Morgan retains Class access** when registration closed).
- A created staff member acting in the teaching workspace could register into personal learning under their staff workspace key, which is never restored.

## Implemented

- `personalReferenceOfferings` includes the distributed Class. The same direct-registration command applies: registration must be open, and capacity is enforced.
- Routes: `/community/classes/network-local` (public Class page) and `/personal-learning/classes/network-local` (the learner's Class) resolve.
- `admin.tsx`: the distributed Class's capacity and notices derive from every registration (`programRegistrationCount`). Alex Morgan's own registration link is unchanged.
- `main.tsx`: personal registration is for persona learners and created learners only, not created staff acting in a workspace.

## Walked and verified

`cross-workspace-learner-journey`, after the distributed Class's local registration opens:

1. Danielle Mitchell opens the Class's public page and confirms free registration. After reload, the Class opens from her own learning workspace.
2. The deployment page shows attendance controls for Danielle Mitchell.
3. Closing registration shows **Registration is closed. Registered learners keep Class access and existing evidence.**
4. Evelyn Brooks then sees **Registration is closed. Existing registrations are not affected.** with no registration action.
5. National, regional and local reporting show **3** Class registrations (Alex Morgan, Sam Okoye and Danielle Mitchell); the other evidence values are unchanged.

Unit coverage: the Class is offered to personal learners once it is ready; registration applies while open and is refused with **Registration is closed for this Class.** once closed; it is not offered before it is pinned and ready.

## Verification

- `reference:test` passed 218/218. Reference typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`), including `learner-dashboard-and-workspace-primitives`.
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- Created learner records acting in their own workspace use the same path, but this was walked only for a persona learner (Danielle Mitchell).
- Withdrawal and transfer from the distributed Class through the personal learning page were not walked.
