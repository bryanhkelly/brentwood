# Reference journey 1: organization site directory — 2026-12-13

## Baseline and direction

- Continued `REFERENCE-ACCEPTANCE` from exact revision `78733f02` on `main` under the owner's 2026-12-13 refocus: complete the demo by user journey; no further expansion of the simulation-adapter architecture.
- Journey 1 (institution establishment and site launch) was walked in the browser as the site leader from sign-in. The existing suite already exercises conversational and operational Launch Studio, outreach, campaigns, academic year, local deployment, content preparation, website approval and opening.

## Gaps found through the interface

- The organization Sites directory listed only the Community Learning Center, with an empty Status column. East Bay Learning Center is a shared site used by educator affiliation, faculty agreements, licensing, opportunities and reporting, but it had no organization listing or site record.
- The Community Learning Center's Programs tab listed only the original pilot program; Programs configured and published through Program setup never appeared there.
- Pinned CAN OS `sites.index.tsx` ("Your schools", a directory with profile links) and `sites.$siteId.profile.tsx` (site profile with linkable tabs) were compared directly.

## Implemented

- The Sites directory lists both shared sites with status: the Center shows Launching or Open from the launch milestone, and East Bay shows Active.
- East Bay has a site record at `/organizations/community/sites/east-bay` using the canonical `SiteProfilePage`. It derives its facts, hosted classes and independent faculty from the shared educator and licensing records, has linkable `?tab=` sections that survive reload, and links to faculty agreements, whose host-site selector covers both sites.
- The Center's Programs tab lists every configured Program with its Class registration count, capacity and publication or registration state, and opens the Program record.
- The catalog marks `sites.index.tsx` and `sites.$siteId.profile.tsx` as `reference-journey-implemented` with this evidence. `docs:check` now requires a journey and an existing evidence log for that disposition. Page acceptance remains `not-verified`.

## Verification

- `reference:build` passed. Reference typecheck and focused ESLint passed. `docs:check` and all six `docs:test` tests passed.
- The `administration-routes` journey now asserts both sites and their statuses, opening East Bay, URL-backed Programs and Overview tabs, the honest empty state and reload. The `cross-workspace-learner-journey` asserts that the published Program appears on the Center's Programs tab with "Registration open". Reviewed `partner-site.png`: canonical record layout, no overrides.
- Full `reference:browser` passed all 11 journeys.
- `level-zero:report`: 196/196 mapped, 194 unresolved, 0/69 accepted pages.

## Remaining in journey 1

- Creating a new site (`site.new.tsx`) remains a public/onboarding boundary review. The demo has one launchable site; "Create a site" from sign-in opens its Launch Studio.
- Becomuna finding: site creation and listing exist (`createSite`, `listSites`). The reference app has no multi-site launch state.
