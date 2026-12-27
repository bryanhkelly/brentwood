# Site address names

Date: 2026-12-27. The product owner directed letting site address names change, as part of Becomuna's readable addresses.

## Meaningful changes

- `SiteSettingsPage`: the Site address section says that names can change, that links with the old names still work, and that the organization name is part of every site's address. The labels and the save command use the same plain words. The props are unchanged.
- The Site address story and the reference application change an existing name.

## Verification

Typecheck, lint, format, naming, documentation, foundation and unit tests passed locally, and the 16 site settings stories passed in Chromium. This revision starts from `8a90d9de`, the revision Becomuna pins, so Becomuna can adopt it without the later password changes on main.

## Remaining work

The full CI matrix has not run on this revision.
