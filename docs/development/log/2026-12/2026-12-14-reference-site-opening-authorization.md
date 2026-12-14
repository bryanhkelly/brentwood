# Reference foundations slice 23: opening authorization for created sites — 2026-12-14

## Baseline

Continued from `173e5c8b` on `main`. The operating authorization, qualification and opening snapshot (`state.launch`, the Launch Example at `?legacy=1`) belong to the Community Learning Center. A created site opened registration as soon as it was active and had an Instructor: no authorization was recorded, none could be revoked, and nothing about a site's opening appeared on its record.

## Implemented

- **Record** (`institution-state.ts`): every site except the Community Learning Center keeps `authorizations`, an ordered history of operating authorizations. Each records its id, the authorizing actor and the reason; a revocation records its actor and reason. Only the last can be current. The seeded East Bay site starts with one authorization as a starting condition.
- **Commands:**
  - `authorizeSite` / `authorizeSiteOpening` (`state.ts`) need an active site that is ready (`siteOpeningBlocker`: at least one active Instructor), a reason (`openingReasonError`: required, at most 500 characters) and no current authorization.
  - `revokeSiteAuthorization` / `revokeSiteOpening` need a current authorization and a reason, and close registration for the site's Program Classes. Placements, attendance and completions are kept and the Classes stay published.
  - `siteRegistrationBlocker` is the rule: the Community Learning Center follows its Launch Studio authorization; any other site needs a current authorization. `program-class.set-registration` rejects opening registration with that message.
- **Restore:** histories need sequential ids, valid actors and reasons, and every entry but the last revoked; otherwise the saved history is not restored (a seeded site keeps its seed). Program Classes restored with registration open at a site without a current authorization are closed.
- **UI** (`admin.tsx`, site record): an **Operating authorization** fact shows **Authorized: _reason_**, **Revoked: _reason_**, the readiness prerequisite, or **Not yet authorized. Classes cannot open registration.** Organization administrators see **Authorize opening** (disabled until ready) or **Revoke authorization**, each with a required **Reason** in an `ActionDialog`.

## Walked and verified

`blank-slate-institution`:

1. After publishing **Harbor money matters** at Harbor Main Campus, **Open registration** is refused with **Authorize this site to open before opening registration.**, and the Class stays closed.
2. On Harbor Main Campus, **Authorize opening** refuses an empty reason, then records **Instructor active; rooms and safety checks confirmed.**, shown after reload.
3. Harbor Waterfront Annex, with no active Instructor, cannot be authorized and says why.
4. Registration then opens and survives reload. The rest of the Harbor lifecycle passes unchanged.
5. At the end of the journey, revoking with **Fire inspection pending.** shows the revocation after reload and closes the Class's registration; authorizing again with **Inspection passed.** restores the current authorization.

Unit coverage: readiness, reason, the center's exclusion, malformed actors, duplicate authorization, revocation with actor and reason, reauthorization history, restore of created and seeded histories, a broken history not restored; and at state level the rejected registration, readiness without an Instructor, successful opening, revocation closing registration while keeping the Class published, and restore closing registration without an authorization.

## Verification

- `reference:test` passed 215/215. Reference typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`), including `learner-dashboard-and-workspace-primitives`.
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- The Community Learning Center's Launch Studio qualification, website generation and outreach steps are not reproduced for created sites; their opening is this authorization record.
- Authorization is by an organization administrator under derived authority; there is no separate independent reviewer role for created sites.
