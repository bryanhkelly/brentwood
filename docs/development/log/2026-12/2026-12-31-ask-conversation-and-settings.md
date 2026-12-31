# Ask: conversation states and settings

Base revision: `14059402`.

## Meaningful changes

- `AssistantWorkspacePage` conversations gain the states a live Ask needs: an answer being written, a failed answer with its reason and an optional "Ask again", a "This is wrong" report on each answer, loading and load failure, a send or delete failure, a birth date question for people with none on file, and a reason Ask is unavailable to someone. Sending waits while a question is being answered; the draft stays editable. Older conversations can be loaded.
- Every new conversation field is optional. `onReview` and `onDecline` are now optional, for an Ask that only reads.
- `AssistantMessage` gains `evidenceLabel` and `footer`. Evidence links are underlined, because a plain list did not look clickable.
- `AskSettingsPage` is new: platform administrators choose the connected AI provider, its model, and whether children's details may be sent. The owner directed on December 31 that these are product settings, not hosting variables.

## Verification

Typecheck, lint, formatting, copy, naming, documentation, page contract, foundation, unit, build, publish, size and installed-package checks pass locally. The full Storybook suite passes (222 files, 1,166 tests). Screens were checked at 1280 and 420 pixels wide.

## Remaining work

Package promotion and adoption in Becomuna. The owner approved the look of the Ask screens on December 31 from desktop and phone screenshots, and directed that this work go to main.

## References

- [Ask stories](../../../../src/reference/assistant-workspace.stories.tsx)
- [Ask settings stories](../../../../src/reference/ask-settings-page.stories.tsx)
