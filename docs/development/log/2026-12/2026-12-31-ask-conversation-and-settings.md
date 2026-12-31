# Ask: conversation states and settings

Base revision: `14059402`.

## Meaningful changes

- `AssistantWorkspacePage` conversations gain the states a live Ask needs: an answer being written, a failed answer with its reason and an optional "Ask again", a way to rate and copy each answer, loading and load failure, a send or delete failure, a birth date question for people with none on file, and a reason Ask is unavailable to someone. Sending waits while a question is being answered; the draft stays editable. Older conversations can be loaded.
- Later the same day, at the owner's request, the conversation took on common chat controls. Thumbs up and down replace the "This is wrong" report, and thumbs down offers reasons and a note. Each answer can be copied. A reply being written says what is being done, and a stop button takes the place of send. A new answer opens at its question instead of at its end. The question being read stays pinned above its answer, and a list jumps to any earlier question.
- Every new conversation field is optional. `onReview` and `onDecline` are now optional, for an Ask that only reads.
- `AssistantMessage` gains `blocks` (headings, paragraphs and lists in place of plain text), `evidenceLabel` and `footer`. Evidence links are underlined, because a plain list did not look clickable.
- Conversations accept `maxLength`, the longest question the host takes (4,000 when left out).
- The reference application renders the Ask settings page at `/platform/ask`, and the birth date question is a `PageSection`. The first push to main (`32e7746`) missed both, so its `verify` and `reference-application` jobs failed on component boundaries and reference page coverage.
- `AskSettingsPage` is new: platform administrators choose the connected AI provider, its model, and whether children's details may be sent. The owner directed on December 31 that these are product settings, not hosting variables.

## Verification

Typecheck, lint, formatting, copy, naming, documentation, page contract, foundation, unit, build, publish, size and installed-package checks pass locally. The full Storybook suite passes (222 files, 1,166 tests). Screens were checked at 1280 and 420 pixels wide.

## Remaining work

On `e862717f` (run 53032970506) two unrelated stories failed, one in each browser. In Firefox the sessions story missed its message within the default one-second wait; browser stories now wait up to five seconds. In WebKit the questionnaire story `OneQuestionApplicationWithFlags` lost its typed text. Its cause is not known and nothing here changes it.

Package promotion and adoption in Becomuna. The owner approved the look of the Ask screens on December 31 from desktop and phone screenshots, and directed that this work go to main.

## References

- [Ask stories](../../../../src/reference/assistant-workspace.stories.tsx)
- [Ask settings stories](../../../../src/reference/ask-settings-page.stories.tsx)
