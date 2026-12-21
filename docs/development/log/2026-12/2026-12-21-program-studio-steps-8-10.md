# December 21, 2026 — Program Studio: Website, Review and Publish

Program Studio listed Website, Review and Publish as upcoming. Becomuna needs them to write a program's public page, to review every answer with what follows from it, and to publish the program, open registration and put the page live. This adds steps 8 to 10 to `ProgramStudioPage`, one commit each, built on the Pricing step (`d041c762`) on the local branch `program-studio-steps-8-10`.

## Meaningful changes

- New public types in [the page source](../../../../src/components/workspace/program-studio-page.tsx), added to the frozen type list in `scripts/public-api-freeze.mjs`: `ProgramWebsiteSectionDraft`, `ProgramWebsiteQuestionDraft`, `ProgramWebsiteDraft`, `ProgramStudioWebsiteFact`, `ProgramStudioWebsiteClaim`, `ProgramStudioWebsiteStep`, `ProgramStudioReviewSection`, `ProgramStudioObligation`, `ProgramReviewDraft`, `ProgramStudioReviewStep`, `ProgramStudioPublishAction` and `ProgramStudioPublishStep`. `ProgramStudioCurrentStep` now includes all ten steps. Publishing commands use the existing `PageCommandState`.
- Website asks for a headline, a summary shown in search results and link previews, up to six highlights, up to eight sections and up to twelve questions families ask. Facts such as ages, dates, price and location are not typed: beside the form the facts the host derives from other steps show read only, each with a Change command that opens its step through `onStepChange`, with the page's claims and whether each is verified or needs evidence, and why. A live preview of the page renders in `ArtifactPreview`.
- Review shows each step's answers in its own region with an Edit command that opens the step, flags and names unfinished steps, then lists what follows from the answers in three `ReadinessRequirements` groups (You must do, Families must provide, Families will see and acknowledge), each item with its reason always shown, its source and its state. An optional jurisdiction and the confirmation are submitted with Confirm review. Without a form, the answers and obligations show read only, without Edit commands, with the locked notice.
- Publish lists the three actions in order, each its own command with its state, its blocked reason, when it was done in the reader's locale and time zone, its own accepted or failed message and an optional undo. Without `onAction`, or with `locked`, the states show without commands.
- The fixture validates Website and Review locally and refuses confirmation while steps remain; choosing a jurisdiction adds its requirement. Saving Pricing opens Website, saving Website opens Review and confirming Review opens Publish, so the reference app's Program Studio route reaches them. `programPublishActions` derives the three actions, each waiting for the one before and publishing for a confirmed review. There are eighteen new stories: each step's interactive flow, filled, failed, locked and read-only states, unfinished steps at Review, and Publish with nothing done, published with registration available, everything done with undo commands and blocked before review. The Pricing story now ends on Website. The catalog requirements and component usage guidance describe the steps.

## Verification

- These pass after each commit: typecheck, the reference app's typecheck, lint, docs check and tests, page contracts, naming, foundations, unit tests, build, `test:publish`, `test:package`, `reference:pages` and `reference:design`.
- All 46 Program Studio stories pass in the Storybook browser runner.
- Prettier passes on every changed file. `format:check` across the whole repository fails in this Windows clone because `core.autocrlf` checks files out with CRLF line endings. `test:size` fails as it already does on main: the patterns, domain and analytics entries are over budget.

## Limitations

- Brentwood does not decide which facts the page shows, which claims need evidence, which obligations follow from the answers, which jurisdictions apply, or when an action may be taken. The host derives them, owns each publishing command, validation and persistence.
- The fixture's review answers show calendar dates as typed and its obligations are fictional.
- Not yet independently reviewed, promoted or adopted by Becomuna.
