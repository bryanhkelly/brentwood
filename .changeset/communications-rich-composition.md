---
"@becomuna/brentwood": minor
---

Formatted communication composition, mentions and shallow replies.

#### Added

- `MessageComposer` now accepts `composition="formatted"`, optional heading/quote features, caller-authorized mention identities, and reply or edit context. Plain composition remains the default, including compact Enter-to-send replies.
- `MessageDraft` and `AnnouncementDraft` can retain structured `FormattedContentBlock` content alongside the required plain-text `body` projection used for search, previews and validation.
- `ConversationMessage` supports structured content, date separators, shallow parent/reply context, edited labels and caller-owned actions. `ConversationThread` renders formatted content through the safe canonical `RichContentViewer`.
- `FormattedTextField` supports optional quote formatting, inline mentions, compact sizing and explicit control IDs. Mention labels remain escaped text and retain caller-supplied identity metadata.
- `CommunicationsPage` preserves independent scroll positions and caller-owned drafts when switching conversations without automatically scrolling on background updates.

#### Migration

1. Existing plain message composers require no changes. Use `composition="formatted"` only for detailed messages, discussions and announcements that need the additional controls.
2. When supplying or persisting formatted content, keep `body` synchronized with its plain-text projection. The composer does this automatically for edits; application restoration and migration code must sanitize and retain both values.
3. Supply only authorized mention options. Brentwood does not look up recipients, infer permissions, store drafts or deliver messages.
4. Tests that interact with formatted composition must wait for the existing lazy editor to load.
