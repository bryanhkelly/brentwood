# Reference foundations slice 19: organization authority derived from grants — 2026-12-14

## Baseline

Continued from `1f0009ab` on `main`. Before this slice:

- Any persona that reached an administration route could create organizations, correct and archive any organization or site, open any organization's People directory and invite staff anywhere. Authority came from the route-implied persona, not from records.
- Site-scoped role grants existed as staff invitations (`staff-state.ts`), but only active Instructors could be acted as, and no grant affected what an actor could do in administration.
- The community site leader's faculty page offered every registry site as a host site, including sites of organizations it had no relationship with.

## Implemented

- **Authority derivation** (`institution-state.ts`):
  - Organization records carry `administrator`, the actor that established them (a persona or a created staff id). The seeded Community Learning Network's administrator is the seeded site leader. Seeded network organizations have none and are administered by the platform administrator. `createOrganization` now requires the establishing actor and refuses malformed actor keys; restore reads the saved actor.
  - `institutionAuthority(registry, grants, actor)` derives management from records: the platform administrator manages every organization; otherwise an actor manages organizations it established, and organizations where the person (matched by email across their records) holds an active **Site leader** grant. A staff actor without active access holds nothing, including organizations they established. Creating an organization is open to site leaders and the platform administrator.
- **Acting Site leader** (`main.tsx`): active created Site leaders appear in **Switch workspace** next to active Instructors, with their role and site. Selecting one opens their organization. Their navigation is their organization, its People directory and the organization directory. Routes outside their grants (community pilot workspaces such as the site overview, sites they do not administer, other people's records) show **Not available** with a link back to their organization. The acting identity persists across reload in session storage as before.
- **Administration gated by authority** (`admin.tsx`): **Create organization**, **Edit organization**, **Archive/Reopen organization**, **Add site**, **Edit/Archive/Reopen site**, **Invite staff**, **Launch Studio** and **Faculty agreements** on site records, and the community **People directory** action appear only for managers. A People directory outside the actor's authority shows an explanation instead of its people.
- **Faculty host sites** (`educator.tsx`): the faculty and Class proposal pages offer only sites the actor administers. The seeded community site leader sees community sites and the sites of organizations it established; a Harbor Site leader sees only Harbor sites.

## Walked and verified

`blank-slate-institution`, at the end of the journey:

1. The seeded site leader invites **Lena Ortiz** as Site leader at Harbor Main Campus; she is accepted and activated in the Harbor People directory.
2. Switching to Lena opens **Harbor Learning Collective**. After reload she still has **Edit organization**, and **Edit site** on Harbor Waterfront Annex. Her faculty page offers exactly **Harbor Main Campus** and **Harbor Waterfront Annex**.
3. Tidewater (established by the seeded site leader) has no **Edit organization** for her, and its People directory is withheld. The community organization shows no **People directory** action. `/site-overview` shows that her grants do not include it.
4. Lena establishes **Ortiz Learning Lab** and can edit it. Switching back to the seeded site leader, that organization is read-only.
5. After the seeded site leader deactivates Lena's access, she no longer appears in **Switch workspace**.

The existing journey steps for the seeded site leader (organization creation, Harbor sites, staff, faculty at Harbor, Classes) are unchanged and pass, because the seeded site leader established Harbor.

Unit coverage (`institution-state.test.ts`): seeded leader scope, registrar with none, platform with all, Site leader grant, the same person's other record, Instructor grant with no authority, inactive access, `managesSite`, creation rights, an organization established by staff, revocation by deactivation, malformed actor keys and restore.

## Verification

- `reference:test` passed 212/212. Reference typecheck, `eslint apps/reference`, Prettier (`--end-of-line auto`) and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12 (`BRENTWOOD_REFERENCE_PORT=4194`), including `learner-dashboard-and-workspace-primitives`.
- `docs:check` and `docs:test` passed.
- GitHub CI was not observed: `gh` is not installed and the GitHub MCP connector fails authorization.

## Not covered

- Only Site leader grants confer authority, and only over organization administration. Registrar, Instructor and other roles are not yet derived from grants for their own workspaces; the seeded personas still drive community pilot workspaces (registrar queue, site overview, campaigns, settings). Instructors acting as created staff were already limited to their own teaching home.
- Program Class setup still offers sites of every organization to whoever reaches it; it is reachable from the seeded site leader's catalog, which a created Site leader cannot open. This belongs with curriculum and Program ownership by organization (next item).
- The platform role-grant registry on `/platform/accounts` is a library fixture and is not connected to these reference grants.
