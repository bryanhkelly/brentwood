# Site settings sections, hybrid delivery and site addresses

Date: 2026-12-20. Product owner directed: site settings should look like personal settings; a site can be hybrid; an online site needs at least a mailing address and may have a physical address, and an in-person site needs a physical address; rooms are physical, and online sessions get meeting links when scheduled rather than predesignated online rooms.

## Page contracts

- **`SiteSettingsPage`:** arranged like personal settings, with the settings menu (`AccountSettingsDirectory`) beside the section shown. Sections: Overview, Profile, Location and delivery, Rooms and spaces, Website and brand, Site address (URL), People and access, Close site. New required `sectionHref` and optional `section` (`SiteSettingsSection`, overview by default); sections the workspace may not use are left out of the menu. New `roomsBlocked` (`"online"` or `"address"`) replaces the room form with a notice that links to Location and delivery. `SiteSettingsProfile.address` is optional and no longer shown: the addresses are edited in Location and delivery. The General panel's read-only address is gone.
- **`SiteSetupDetailsDraft`:** `kind` is replaced by `delivery` (`SiteDelivery`: `in_person`, `hybrid` or `online`), with `mailingSameAsPhysical` and `mailingAddress`. The physical address is required in person and hybrid; online it is optional and described as an office or other place that is not a learning location, never shown publicly. The mailing address is required online; in person and hybrid it is the physical address unless the person unticks "Mail goes to the physical address".
- **`SiteSetupDetailsForm` (internal):** a `part` (`all`, `location` or `profile`). Site settings shows the location part in Location and delivery and the profile part in Profile; Launch Studio shows both. Every part saves the whole draft.
- **Freeze list:** adds `SiteDelivery` and `SiteSettingsSection`.

## Stories and reference

- **Site settings:** `OrganizationAdministrator` (the menu), `Profile`, `LocationAndDelivery`, `OnlineSite`, `Rooms`, `RoomsAtAnOnlineSite`, `SiteLeader`, `ClosedSite`, `Unauthorized`, `Loading`, `SetUpAndLaunch`. The Virtual room type is no longer offered.
- **Launch Studio forms:** an online site asks for a mailing address.
- **Reference app:** `/organizations/:organizationId/sites/:siteId/settings/:section`; moving between sections keeps the drafts.

## Remaining work

- Becomuna wires the sections, the delivery and the mailing address (migration 0156).
- Phase 2 (compliance documents) and phase 3 (hours, closures, emergency information, policies) are separate changes.
