# December 18, 2026 — Launch Studio guided setup page

The product owner directed that Launch Studio become a guided setup in which each launch section is a conversation with the Gloo assistant, not a set of forms. Becomuna now records those conversations and the assistant's suggestions; Brentwood had no page for them, so this adds one.

## Meaningful changes

- `LaunchStudioPage` ([source](../../../../src/components/workspace/launch-studio-page.tsx)) is the guided setup for one launch:
  - section progress across the launch's sections, with complete, current and upcoming states and section navigation;
  - the current section's purpose, opening question and conversation, including a reply being written and failed and uncertain replies;
  - suggestions inside assistant replies that list the proposed brief answers, which the person adds to the brief or declines, with a busy state and a decision failure;
  - the section's working brief beside the conversation, with each answer marked confirmed, approved, not known yet, needed or (when unanswered and not required) optional, and a count of required answers confirmed;
  - an unavailable assistant, which replaces the message box with a pointer to the section's form;
  - loading and load-failure states, a send failure that keeps the draft with the host, and links to the form and the launch overview.
- The message box shared by `ConversationStudio` and the new page moves into an internal `ConversationComposer`; it gains a busy state. `ConversationStudio`'s behavior is unchanged.
- The [page catalog](../../../product/page-catalog.json) gains `administration.launch-studio` at `/organizations/:organizationId/operations/:operationId/sites/:siteId/launches/:launchId/studio`, contextual to `administration.launch`.
- The reference application routes `/organizations/community/operations/community-launch/sites/center/launches/opening/studio` to it with browser-local fictional data.
- The freeze list, component guidance and usage registry name `LaunchStudioPage`, `LaunchStudioPageProps`, `LaunchStudioSection`, `LaunchStudioTurn`, `LaunchStudioProposal`, `LaunchStudioChange` and `LaunchStudioFact`.

## Verification

- Every step of `npm run check` passes except `test:size`, which fails the same budgets on main (whole library 289.6 kB gzip on main, 291.2 kB with this change, budget 150 kB).
- Storybook: 208 files and 965 tests pass, including the five new stories (Interactive, AssistantUnavailable, ReplyProblems, Loading, LoadFailed). The interactive story adds a suggestion to the brief, sends a message, declines the next suggestion and moves to another section.
- The installed-package smoke test passes with `BRENTWOOD_CHROMIUM_EXECUTABLE` pointing at the local Chromium.

## Limitations

- The page shows a reply as written only once the host has it; there is no streaming.
- Attachments are not part of the section conversation.
- At phone widths the eleven sections are a long list above the conversation, as `GuidedSetupProgress` lays out any long step list; a compact section picker would serve narrow screens better.
- Independent review of the rendered page is still needed.

## Integration (December 19)

Becomuna main had pinned `b3ef3f8` from branch `claude/cool-pasteur-ojz4se` (account settings exports: `MyPurchasesContent`, `PersonalActivityContent`, `CalendarSubscriptionPanel` and accessibility preference attributes), which was not on Brentwood main. Brentwood main merges that branch so one revision carries both it and `LaunchStudioPage`. The merge is clean; the [foundation routing record](../../FOUNDATION-ROUTING.md) counts one more routed ENFORCEMENT finding, the prop spread in `MyPurchasesContent`. Check passes except the size budget main already fails; 208 Storybook files and 969 tests pass.
