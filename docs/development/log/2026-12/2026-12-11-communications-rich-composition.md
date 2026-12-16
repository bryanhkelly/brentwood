# Communications rich composition

COMMUNICATIONS implementation candidate, not closed. Original baseline: `0671428230e3708477fa99565e9db798a01a78b3`; integrated base: `9238d7e428a7881dec70a0ca371cdc041560bdb8` (`Consolidate canonical media geometry and timed playback`). Independent review, owner visual approval, exact-revision CI and integration-owner acceptance remain required; the intake and coordinated assignment state are unchanged.

## Architecture and migration

- Extended canonical `MessageComposer`, `ConversationThread`, `CommunicationsPage`, `DiscussionPanel`, `AnnouncementFields`, `FormattedTextField`, `RichContentViewer`, recipient controls and `FileUploader`; no competing public component family was added.
- Plain compact replies remain the default. Detailed messages, discussions and announcements opt into formatted composition. Formatted drafts retain plain-text `body` plus optional structured `content`; mention output is escaped and retains `data-mention-id`.
- The formatted editor remains lazy. The final size report below records its exact chunk filename, `initial: false` disposition and gzip measurement.
- Deleted the reference application's duplicate new-conversation `ActionDialog`/`Textarea` composer and replaced it with canonical `Drawer` + `MessageComposer`. Existing full-conversation and instructor-panel deep links remain intact.
- Reference discussions persist fictional formatted content and mentions in browser-local application state. Library components gained no transport, authorization, persistence, service, WebSocket or AI-provider responsibility.
- Added controlled drafts, per-conversation scroll/draft restoration, shallow replies, editing, delivery states, attachments, announcements, multilingual history and failure/retry stories. `ContentMention` is included in the public API freeze.

## Automated evidence

Commands were run from the repository root on the implementation candidate after rebasing onto the integrated media revision. The evidence below supersedes the pre-rebase results.

- `npm run docs:check` — passed.
- `npm run docs:test` — 6/6 passed.
- `npm run lint` — no errors; two pre-existing warnings remain in `src/components/workspace/report-workspace.tsx` at lines 194 and 215.
- `npm run format:check` — passed on the final tree.
- `npm run naming:check` — passed.
- `npm run test:foundations` — 209/209 passed after correcting the integrated MEDIA routing count from 38 to 40, including the communications boundary tests.
- `node --test tests/communication-boundaries.test.mjs` — 5/5 passed.
- `npm run test:unit` — 671/671 passed across 6 files.
- `npm run typecheck` — passed on the integrated source.
- `npm run build` — passed on the integrated source; 671 named public exports generated.
- `npm run test:publish` — passed.
- `npm run test:package` — passed after the final source adjustment. The installed tarball passed public export, SSR, declaration, stylesheet/font, production consumer and browser checks at 320 and 1280 px.
- `npm run reference:build` — passed on the final source.
- `npm run reference:test` — 164/164 passed.
- `npm run reference:design` — zero direct violations and zero inherited fixture findings.
- `npm run build-storybook` — passed after the final source adjustment.
- `npm run test:storybook` — 693/693 tests passed across 166 files on the integrated source.

## Rendered and journey evidence

- Standard review command:

  ```bash
  BRENTWOOD_REVIEW_CASES=communications,messages-inbox,messages-conversation,class-discussions,learner-class-discussions,study-group-discussion,message-compose,announcements,announcement-compose,discussion-moderation,conversation npm run review:foundation
  ```

  The final run captured all 55 images at 320, 390, 768, 1280 and 1440 px in `artifacts/foundation-visual-review/`. Every result has zero document overflow and no runtime errors. Representative inbox, conversation, shallow-reply, announcement, moderation, compose and long-history images were manually inspected. Existing capture IDs were preserved.

- `node artifacts/capture-communications-adaptations.mjs` captured 10 light/dark/RTL cases with zero document overflow or runtime errors in `artifacts/communications-adaptations/`, plus `formatted-mention-attachment-draft.png`. The script waits for the lazy formatted textbox before capture. Manual inspection confirmed the loaded editor, an unclipped `Choose a person` control at 390 px RTL, dark composition, mention/attachment state and coherent conversation layouts. Visual approval remains manual and is not owner acceptance.
- `node artifacts/verify-reference-communications.mjs` passed against the final reference build. `artifacts/reference-communications/results.json` records safe formatted mention rendering, reload persistence, instructor draft restoration and full-conversation deep linking, with no runtime or request errors and 390 px document width equal to the viewport. `discussion-posted.png` and `full-conversation-mobile.png` were inspected.
- `BRENTWOOD_REFERENCE_JOURNEYS=learner-dashboard-and-workspace-primitives,cross-workspace-learner-journey npm run reference:browser` — both journeys passed on a clean integrated rerun: `learner-dashboard-and-workspace-primitives` in 58 seconds and `cross-workspace-learner-journey` in 174 seconds, including mobile private-composer clearance.

## Bundle measurements

`npm run test:size` still fails with the existing budgets unchanged. Final `artifacts/bundle-size.json` measurements are:

| Measurement     |  Initial gzip |        Budget | Result                     |
| --------------- | ------------: | ------------: | -------------------------- |
| Whole library   | 196,588 bytes | 150,000 bytes | Fail, 46,588 bytes over    |
| Core entry      |  49,595 bytes |  49,500 bytes | Fail, 95 bytes over        |
| Patterns entry  | 162,047 bytes | 160,000 bytes | Fail, 2,047 bytes over     |
| Domain entry    |  69,507 bytes |  68,000 bytes | Fail, 1,507 bytes over     |
| Analytics entry |  60,619 bytes |  63,000 bytes | Pass, 2,381 bytes headroom |

The formatted editor chunk is `formatted-text-editor-DhcFkf1w.js`, marked `initial: false`, at 5,077 bytes gzip. Analytics retains a less-than-5% headroom warning. No threshold was raised or failure waived.

## Open acceptance

- Resolve or explicitly route every bundle-budget failure recorded below without weakening the approved limits.
- Obtain owner visual approval and an independent reviewer's findings against the exact candidate revision.
- Obtain exact-revision CI and integration-owner acceptance, and only then consider retiring the intake. This commit and the evidence above do not close COMMUNICATIONS.
