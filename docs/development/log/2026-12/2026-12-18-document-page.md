# December 18, 2026 — Public document page

The product owner asked for privacy, terms and help links on Becomuna's sign-in page, with boilerplate text. Brentwood had no page for public reading text, so this adds one.

## Meaningful changes

- `DocumentPage` ([source](../../../../src/components/workspace/document-page.tsx)) is a public, read-only document in the reading frame:
  - a title, optional eyebrow and subtitle, and the date the text last changed;
  - headed sections of paragraphs and an optional bulleted list;
  - an "On this page" list for three or more sections, whose links move focus to the section heading rather than change the address, so hosts that route by hash keep working;
  - related links and a way back.
- The [page catalog](../../../product/page-catalog.json) gains `shared.document` with the routes `/privacy`, `/terms` and `/help`.
- The reference application routes `/account/help` to it, linked from account security settings.
- The freeze list, component guidance and usage registry name `DocumentPage`, `DocumentPageProps` and `DocumentSection`.

## Verification

- `typecheck`, `lint`, `format:check`, `naming:check`, `docs:check`, `docs:test`, `pages:contracts`, `test:unit`, `reference:pages`, `reference:design`, `reference:test` and `audit:foundations` pass.
- The two new stories pass in Storybook. One follows a contents link and checks that its heading has focus.

## Limitations

- The page renders text the host supplies. It does not format links or emphasis within paragraphs.
