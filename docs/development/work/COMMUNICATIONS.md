# Messaging, composition and discussions

Priority: P1. Coordination role: Interaction architecture. Status: implementation candidate, not closed. Integrate on main under AGENTS.md. Independent review and integration-owner acceptance remain required. See the [assignment package](../intake/communications/README.md).

## Canonical architecture

- `CommunicationsPage` and `MasterDetailWorkspace` own the shared inbox/list/detail composition, responsive return navigation and independently scrolling history.
- `MessageComposer` owns plain and formatted controlled composition. Plain compact replies remain the default; detailed messages, discussions and announcements opt into the existing lazy `FormattedTextField`.
- `FormattedTextField`, its internal DOM serializer and `RichContentViewer` own continuous formatted writing and safe escaped rendering. A formatted draft retains its plain-text `body` projection for search, previews and validation, with optional structured `content`.
- `ConversationThread` owns supplied-order messages, date separators, one-level reply presentation, delivery states and caller-owned actions. `DiscussionPanel` and `AnnouncementFields` reuse the same composer rather than creating parallel editors.
- Recipient selection remains with `EntityPicker`/the supplied recipient slot. File selection and lifecycle remain with `FileUploader` and `AttachmentCollection`; overlays remain with `Drawer` and the existing overlay family.
- The library has no transport, authorization, persistence, service or AI-provider responsibility. Applications own delivery, recipient and mention eligibility, moderation, scheduling, storage and confirmed outcomes.

## Affected consumers and migration inventory

- Library contracts: `MessageComposer`, `ConversationThread`, `CommunicationsPage`, `DiscussionPanel`, `AnnouncementFields`, `FormattedTextField`, `RichContentViewer`, rich-content models and provider strings.
- Reference application: new-conversation drawer, instructor message panel deep link, class discussion replies, discussion and announcement fixtures, formatted draft restoration and browser-local draft persistence.
- Story consumers: formatted field interactions, composer send failure/retry, formatted editing and shallow replies, attachment recovery, announcement composition, learner/staff/study-group discussions, populated inbox/group conversations, long multilingual history and scroll/draft restoration.
- Existing full-conversation and instructor-panel deep links remain intact. The reference's separate new-conversation `ActionDialog`/`Textarea` implementation was deleted and replaced by canonical `Drawer` + `MessageComposer`; no obsolete public aliases or competing composer/uploader/split-pane implementations were added.

## Seven governance gates

1. **Inventory — candidate evidence recorded.** Existing communication components, reference adapters, stories, helpers, capture cases and overlapping Ask/campaign/upload/overlay responsibilities were inventoried at baseline `0671428230e3708477fa99565e9db798a01a78b3`.
2. **Architecture — implemented as above.** Existing owners were extended; no new public component family, transport, service, storage or authorization path was introduced.
3. **Design proof — candidate rendered evidence recorded.** Stories cover plain and formatted messages, class/study-group discussions, announcements, groups, mentions, quotes, multilingual long history, shallow replies, editing, attachments, failure/retry and narrow responsive compositions. The dated log records 55 standard captures, dark/RTL adaptations and focused reference journeys; owner visual approval remains open.
4. **Implementation — candidate.** Typed contracts, lazy formatted editing, safe serialization, boundary enforcement and browser interactions are present. `tests/communication-boundaries.test.mjs` includes positive and negative architecture checks and rejects transport, service and browser-storage dependencies.
5. **Migration and deletion — candidate.** Affected reference consumers and stories were migrated in the same slice; the duplicate new-conversation composer was removed. No production application migration or package-pin change is claimed.
6. **Independent verification — open.** A reviewer other than the implementing agent must attempt to disprove architecture, interaction, accessibility and rendered-quality closure against the exact candidate revision and record findings.
7. **Integration acceptance — open.** Refresh and reconcile main, record exact-revision checks and unresolved gaps, and obtain integration-owner acceptance before retiring the intake. STATE records the candidate (`75549cef`) as queued pending coordinator confirmation of ownership and review.

## Explicit exceptions, not replacement targets

- `ConversationStudio` remains the guided Ask/planning experience, not a private-message engine.
- Campaigns/outreach and notification preferences remain separate workflows; neither is a conversation thread.
- Canonical upload and overlay behavior stays with `FileUploader`, `AttachmentCollection`, `Drawer` and the existing overlay owners.
- Application authorization, live delivery, persistence, real attachments and production route integration are outside this presentation slice.

Verification and limitations are recorded in the dated development log. A commit, source inspection or passing local suite alone does not close this workstream.
