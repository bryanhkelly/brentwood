# Reference foundations slice 16: Launch Studio for any registry site — 2026-12-14

## Baseline

- Continued from `3bc49ae3` on `main`.
- Launch Studio existed only for the community center:
  - route `/organizations/community/sites/center/launch`;
  - conversation drafts keyed `siteHome:conversation:<section>`;
  - destinations into community workspaces.
- A site created through the registry had no launch planning.

## Implemented

- **Route:** `/organizations/<org>/sites/<site>/launch?section=…` opens Launch Studio for `east-bay` or any created `site-N`.
  - `siteLaunchPath` builds it; the community center keeps its original route.
  - An unknown, archived, or wrong-organization site renders **Site unavailable.**
- **Conversation** (`launch-conversation.tsx`):
  - Drafts for other sites are keyed `siteHome:conversation:<section>:<site>` (`launchConversationKey`), with earlier context drawn from that site's own overview and community conversations. Work draft validation accepts these keys.
  - The working brief is titled with the site name.
  - Destinations point at the site's own records: site profile, programs and staff tabs, the organization record, Classes and faculty recruitment. The community center keeps its workspaces.
- **Navigation:** the Launch Studio section links and the back link (**Site record**) follow the site.
- **Site record:** the site record gains a **Launch Studio** action while the site is active.

## Walked and verified

`blank-slate-institution`:

1. From **Harbor Main Campus**, **Launch Studio** opens `/organizations/org-1/sites/site-1/launch`, titled with the site.
2. A message sent there survives reload.
3. **People & hiring** stays on the site, and its **Site staff** destination opens the site's Staff tab.
4. The community center's Launch Studio does not show Harbor's conversation.
5. Harbor's launch route under the wrong organization is unavailable.

## Verification

- `reference:test` passed 208/208. Reference typecheck, ESLint (`apps/reference`), Prettier and `reference:design` (0 violations) passed.
- Full `reference:browser` passed 12/12.
- GitHub CI was not observed.

## Not covered (still open)

- **Opening authorization and Launch Example:** the operating authorization, qualification, website generation, outreach and opening snapshot (`state.launch`, `?legacy=1`) remain the community center's. Created sites open through the registry's active status and staff, not an authorization record.
- **Website, campaigns and enrollment policy:** these are community-wide workspaces. A created site's Launch Studio links to its own records instead.
