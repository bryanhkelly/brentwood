# Reference journey 4: Class creation at an approved site — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `722cd213` on `main`.
- The existing suite covers Program creation, Class configuration with a pinned curriculum version, schedule and capacity validation, publication, opening and closing registration, and downstream discovery, calendar, teaching and reporting projections. Walked the Classes directory as the site leader.
- Compared pinned CAN OS `class.tsx` (`NativeClassManager`): one Class entry where staff create a Class from an adopted course at an approved physical or virtual site ("All launched Classes require an approved canonical physical or virtual Site"), with capacity and delivery, then publish an offering, close enrollment and redraft terms.

## Gaps found through the interface

- The Classes directory had no way to create a Class.
- Program Classes could only run at the Community Learning Center. East Bay, a shared site record since journey 1, could never host one, and the site's Programs tabs could not show where a Class actually runs.

## Implemented

- The Classes directory offers **Create class** to site leaders and explains that every Class belongs to a Program; it opens the existing Program and Class setup. Registrars still see the directory without the action.
- The local deployment plan has an optional host `site` (absent means the Center, so the pilot and saved data are unchanged). Program Class setup adds a **Class site** selector with both approved sites; a published Class stays at its site. The review step shows the site.
- Discovery uses the host site, so a Program Class at East Bay is offered at East Bay Learning Center. A public site link is shown only where a public site page exists.
- Site records list Program Classes where they run: the Center no longer lists East Bay-hosted Classes, and East Bay's Programs tab lists them with enrollment and publication state and opens the Program.
- Catalog: `class.tsx` is `reference-journey-implemented`. CAN OS's separate "Activate Class" is consolidated into explicit publication, and its offering terms map to the Program Class registration state.

## Verification

- `reference:test`: 174/174, including a new test that the deployment site persists and rejects unknown values, and that a published East Bay Program Class projects "East Bay Learning Center" to discovery and survives restoration.
- Reference typecheck, focused ESLint and `reference:build` passed.
- Full `reference:browser` passed all 11 journeys. `administration-routes` now opens **Create class** from Classes and reaches Program creation. `cross-workspace-learner-journey` asserts that the Class site defaults to the Center and offers East Bay.

## Remaining in journey 4

- An end-to-end browser path that publishes a Program Class at East Bay and registers through East Bay discovery is not yet exercised. The projection is unit-tested.
- Assigning newly invited staff (journey 2) as the Program Class instructor remains open.
- Becomuna findings: `placeClass` and `listSites` exist. Site eligibility per delivery mode is for the Becomuna workstream.
