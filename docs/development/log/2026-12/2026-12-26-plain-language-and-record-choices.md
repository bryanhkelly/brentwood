# December 26 — plain language, record choices, dates, statuses and icons

Revisions include `306c74e1` from `main` and follow `19b6258cf0a9c3a96980e70e04b97ae41bb8c4d5` on `claude/design-review-improvements`. The owner asked for clearer copy, real drop-downs, one date style, one icon per destination, small shared fixes and no repeated header details.

## Changes

- Interface text in the library and reference application follows the new [content standard](../../../CONTENT-STANDARD.md). `npm run copy:check` blocks system words and machine dates, and runs in `check` and CI.
- Forms that asked for typed record IDs now offer records by name through `choices`. The saved value is still the ID.
- `formatDate` writes every date by purpose. Reference pages, fixtures and stories use it.
- `StatusBadge` takes color, icon and case from one status vocabulary. Before this, 23 of 161 status words had conflicting tones.
- Each navigation destination has its own icon, checked by a unit test.
- The workspace switcher shows the workspace. The person's name and role are in the account menu.
- Panel headers line up with their content, buttons keep their natural width in stacked layouts, and the account divider uses the border color.

## Verification

- Unit, foundation, reference, documentation, page contract, naming, copy, lint, type, publish and installed-package checks passed.
- Storybook interaction tests and all 14 reference browser journeys passed, after their expected wording was updated.
- A browser crawl of reference routes under 12 personas found no machine dates or listed system words outside analytics-owned labels.
- `npm run test:size` fails. It failed before this work: the whole library was 192.4 kB, domain 95.5 kB and analytics 77.8 kB. They are now 197.8 kB, 100.6 kB and 84.2 kB. The new icons and record chooser are the likely causes.
- SDK reconciliation did not run because no Becomuna checkout was available.

## Remaining work

- Owner visual acceptance and independent API review.
- Policy owner review of legal, consent, custody, credential and safety wording.
- Becomuna supplies permitted records for each `choices` field.
- Analytics-owned components still show some machine dates and older labels, including the report center and "Intelligence reports".
- Bring the bundle back within its size budget.
