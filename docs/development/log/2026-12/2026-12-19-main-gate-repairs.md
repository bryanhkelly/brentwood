# Repairs to the failing main gates

Date: 2026-12-19. Coordinator directed. This fixes the gates that failed on `main` at `2b51ef4`: the boundaries check (7 violations), `reference:pages`, an axe finding in the calendar hour grid, and two browser journeys. Not committed; the coordinator integrates it.

## Public API

Removing a prop is a breaking change. Both removals follow the header rule that an eyebrow is obsolete.

- **`AccountAccessPage`:** the `eyebrow` prop is removed. The product name belongs in the title, as in "Sign in to Becomuna".
- **`DocumentPage`:** the `eyebrow` prop is removed. The title and subtitle name the document.

Becomuna callers to migrate: `apps/web/src/app.tsx` (`AccountAccessPage`), `apps/web/src/pages/site-new-page.tsx` (`AccountAccessPage`) and `apps/web/src/pages/public-document-page.tsx` (`DocumentPage`). Neither prop was in the freeze list or the guidance registries.

## Pages

- **`DocumentPage`:** "On this page", each document section and "Related" are now `PageSection`s. The contents links still move focus to the section heading.
- **`LaunchStudioPage`:** the section conversation is a `PageSection`. The composer keeps the conversation's own loading state separate from an empty message.
- **Conversation composer:** Send stays available. Sending an empty message explains the problem on the message box with `useFormValidation`, as other forms do. Send is unavailable only while a message is sending or the conversation cannot take one yet. `ConversationStudio` says "Write a message or choose an option before sending." when it offers choices.
- **Calendar hour grid:** an entry's accessible name was a separate `aria-label`, so it did not contain the entry's visible text (axe `label-content-name-mismatch`). The name now comes from the visible title and time, with the source in visually hidden text. The `CalendarPage` story uses `timeGrid` again, as Becomuna does, and a new `WeekTimeGrid` story checks overlapping entries and their names.

## Reference app

- **Launch Studio guided setup:** the route at `/organizations/community/operations/community-launch/sites/center/launches/opening/studio` now renders `LaunchStudioPage` from the package. It uses the story fixture's browser-local state through a new `useLaunchStudioProps`. "Launch overview" opens the launch workspace and "Answer with the form instead" opens the Launch Studio form.
- **Browser journeys:** `blank-slate-institution` and `public-community-and-sign-in` expected "Create a site" to open the Create organization dialog. It now opens the site founding page (`SiteCreationPage`). Both journeys now check that page. `blank-slate-institution` then creates its organization from the organization directory, as before.
- **Foundation routing:** the ENFORCEMENT count is 308. The two new caller spreads are the Launch Studio route and its story fixture, the same pattern as the other administration routes.

## Verification

These pass:

- **Type, lint and format:** `typecheck`, `lint`, `format:check` and `naming:check`.
- **Docs and contracts:** `docs:check`, `docs:test` and `pages:contracts`.
- **Tests and build:** `test:foundations`, `test:unit`, `build`, `test:publish` and `test:package`.
- **Boundaries check:** 0 violations.
- **Reference app:** `reference:pages`, `reference:design`, `reference:test` and `reference:build`.
- **Storybook:** the calendar page, calendar views, launch studio, document page, account access and conversation studio stories, 31 tests.
- **Browser journeys:** the full `reference:browser` run passed every journey except the two above. Both pass after the fix, run on their own.

Limitations: the full browser run was not repeated after the two journey fixes. Visual baselines were not recaptured.
