---
"@becomuna/brentwood": minor
---

Assignment workspace.

- `FormattedTextField` edits paragraphs, headings, lists, links and emphasis in one field. It supplies and receives `FormattedContentBlock` values, never HTML. Pasted text loses its formatting.
- `FormattedContentBlock` extends `ContentBlock` with underlined and linked passages. `ContentBlock` and `RichContentEditor` are unchanged. `RichContentViewer` accepts both, and renders overlapping passages and passages inside list items.
- Interface strings added since the approved package are optional in `BrentwoodStrings`, so applications that supply a full set keep compiling.
- `DisclosureSection` accepts `icon` and `collapsedSummary`. `Panel` and `DashboardPanel` accept `icon`. `MasterDetailListItem` accepts `icon`. `SaveStatus` accepts `presentation="inline"`, `label` and `timeLabel`.
- `LearnerWorkPage` accepts `detailFacts` and `detailActions`.
- A pinned `ActionFooter` now reserves scroll room, so focus and typing stay above it.
- `ProductIcon` gains document, points, save and forward.
