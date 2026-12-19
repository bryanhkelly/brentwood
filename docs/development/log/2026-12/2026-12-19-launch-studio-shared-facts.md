# Launch Studio progress, return links and site settings setup

Date: 2026-12-19. Owner directed: make every Launch Studio follow-up recommendation, and let site settings change any Launch Studio item. Becomuna adopts this through a pin promotion, with migration 0150.

## Launch Studio (`LaunchStudioPage`)

- **Section summaries:** a forms-mode `destination` can carry a `summary`, shown as an info badge (for example "3 invitations sent, 1 accepted"). The host computes it from real records.
- **`assistantAvailable` (default true):** when false, the Assistant option is disabled and a caption says "The assistant isn't available right now, so Launch Studio uses forms." If the host is already in assistant mode, the option stays enabled so the page can show its own unavailable state.
- **`siteDetails.onlineBlocked`:** passed through to the shared site details form.

## Shared site details form (`SiteSetupDetailsForm`)

- **Country picker:** the address country is now a list of the ISO 3166 regions, named in the browser's language through `Intl.DisplayNames`. It is still stored as the two-letter code. An unknown saved value stays selectable. `AddressFields` gains an optional `countries` list to do this. Without it the field stays a text input.
- **`onlineBlocked` (new type `SiteSetupOnlineBlock`):** while a site has in-person learning spaces, Online is disabled and a notice explains why, with an optional link to the spaces. This stops the in-person or online choice from failing when it is saved.

## Site settings (`SiteSettingsPage`)

- The "Launch Studio" panel is now **Set up and launch**. It lists every Launch Studio item the host passes as `setupItems` (new type `SiteSetupItem`): a title, a description, an optional progress badge and a link to where the item is changed. "Open Launch Studio" stays as the panel's command.
- Site details stay inline on the page, through the shared form.
- `setupDetailsOnlineBlocked` passes the online block to the shared form.

## Return links

`ProgramsOverviewPage`, `WebsiteBrandPage` (workspace variant) and `PeopleDirectoryPage` gain `returnToLaunchHref`. When the host sets it, the page shows a "Return to Launch Studio" link as its breadcrumb. `PeopleDirectoryPage` keeps a breadcrumb the host passes in `page.breadcrumbs`.

## Stories and reference

- Launch Studio: the forms story picks a country and checks the team summary. The new `FormsWhileInPerson` story covers the unavailable assistant and the blocked Online choice.
- Site settings: new `SetUpAndLaunch` story.
- Programs overview: new `ReturnToLaunchStudio` story.
- The reference app passes setup items for the community center's site settings.

## Public API

New frozen types: `SiteSetupItem` and `SiteSetupOnlineBlock`. All new props are optional, so existing hosts are unaffected.
