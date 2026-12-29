# Messages: guardians, and the independent review

Based on main 03937564. Completes the Messages page admitted on December 28.

## Meaningful changes

- `MessagesPage` takes `family`: a guardian's children in the same sidebar. Each opens what staff and that child write to each other, read-only. The guardian's own messages stay in Inbox.
- Get help stays at the foot of the list, the class channel and the open conversation on narrow screens. It was only in the list, and class tags covered part of it.
- The conversation title keeps a readable width at twice the text size; its actions wrap instead.
- The narrow navigation brings the open mailbox, class or child into view, and shows its group names.
- Row focus outlines the whole row. Author names are at least 24px high. The conversation heading uses the standard focus outline.
- A labelled reply keeps naming who receives it after a failed send. Its keyboard hint is in the string dictionary and names Command as well.
- `list.search.onChange` is `onQueryChange`. `onOpenAuthor` takes the place of `authorHref` on a message.

## Admission

- Scenario: every signed-in person's correspondence, at `/messages`. One consumer; see the [decision](../../../DECISIONS.md).
- Registry search: `InternalMessagesPage`, `MasterDetailWorkspace`, `ConversationThread`, `MessageComposer`, `ActionInbox`, `Drawer`. The parts are extended or reused; no page held mailboxes and channels together.
- Layer: pages. Owner: shared product experience.

## Review

API review: automated reviewer independent of the author — changes requested — working tree on 03937564

- Admission: scenario and layer accepted; the record was missing and is added above.
- Props, state and events: conforms after the `onQueryChange` rename and the author precedence.
- Accessibility contract: asserted in `Guardian`, `GuardianPhone`, `ClassChannelPhone`, `LargeText`, `LearnerPhone`, `FlatThreadAndLabelledReply` and `QueueEmphasis`.
- Evidence: story, usage, SSR, freeze and changeset present.

The same reviewer looked at every Messages story at 390 and 1440 pixels, with samples at 320, 768 and 1024, right to left, dark and at twice the text size, and requested changes. All nine blocking and six other findings are addressed. The reviewer has not looked again.

## Remaining work

Owner visual review. No screen reader, forced colors, Firefox, WebKit or touch device check has run. The Messages stories are not in the visual baseline capture set. Bundle size budgets already fail on main.

## References

- [Messages page stories](../../../../src/reference/messages-page.stories.tsx)
- [Component API standard](../../../COMPONENT-API-STANDARD.md)
