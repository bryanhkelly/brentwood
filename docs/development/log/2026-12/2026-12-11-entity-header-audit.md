# Entity headers checked against the approved design

Every header in the reference application was captured at 1280 and 390 pixels and compared with the owner-reviewed profile compositions (institution, teacher, course and event) and the entity header rule in PRODUCT-PAGE-STANDARD.

The institution page matched. Other entity pages used the same component without its approved layout: the cover was inset, the back link sat inside the box and section tabs were detached. The shared `RecordHeader` now has one profile layout:

- The back link or parent link sits above the box.
- An authorized cover spans the box. The brand accent shows only when there is no cover. Optional editorial copy is text under the title, not a panel on the image.
- Section tabs join the base of the box on record and person pages. A record with a single section shows no tabs.
- Class and deployment records use the profile presentation. This replaces the 2026-12-07 decision to keep them compact.
- Scheduled events show a month and day tile through `identity.date`. The header text still states the full date and time.
- Summary measures pair up on phones.
- Header commands align to the end and can use half the header width. A link presented as a Button has no underline.

Reference pages: one primary command comes first; calendar, save and share are outlined icons; links that were plain text in the header are buttons or parent links; public class, program, faculty and event pages gained their share command and, where the viewer can act, a primary command. SHCU administration uses its own mark and cover. The catalog moved its licensing command to a menu.

The `entity-headers` browser journey checks 18 entity pages at both widths.

Not changed: the phone product bar still wraps its account control on class pages, where the focus control leaves no room for an untruncated name (6b6c4b2a). Teacher and event pages have no cover because no authorized artwork exists for them. Their page bodies still use panels rather than the profile section layout. Owner visual approval and independent acceptance remain open, so HEADERS stays open.
