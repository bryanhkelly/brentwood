---
"@becomuna/brentwood": minor
---

One layout for public profiles.

- `ProfileLayout` presents an institution, site, course, teacher or event with the same header, actions, section order and supporting column. Callers supply authorized content; a section without content is left out.
- Commands are standard: one primary command, then follow and share as icon buttons. When they scroll out of view, a pinned bar keeps them and the tabs in reach.
- `ProfileSection` gives the other tabs the same open section heading.
- `RecordHeader` accepts `navigation`, section tabs attached to the base of a profile header.
- `EntityCard` accepts `coverFocalPoint` and `coverFallback`.
- `ProductShell` keeps keyboard focus clear of the pinned bar as well as its own header.
- Translate the new text with `strings={{ profile: { follow: "…" } }}`.
