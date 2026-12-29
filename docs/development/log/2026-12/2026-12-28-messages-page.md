# Messages page

Owner-approved redesign of the Messages route, based on main 8e82295ac043808127c13a7cf773498253f89499.

## Meaningful changes

- New `MessagesPage` export: mailboxes (Inbox, Unread, Follow up, Sent, Announcements) and classes in one sidebar. A mailbox opens a list and reading pane. A class opens as a channel with Discussion and Announcements, and one thread beside it.
- Names, photos and class tags open details in the shared `Drawer`; person and class details link to each other.
- Who can read a message is stated above every reply and in the new-message drawer, and the send button names them.
- The page can show a featured mailbox and a sealed pane for the safeguarding team. The application decides who receives them; the page never infers it.
- `MessageComposer`, `ConversationThread` and `MasterDetailWorkspace` gained the options this page needed. Their defaults are unchanged.
- The page catalog names `MessagesPage` for `/messages`, and the reference application renders it. `InternalMessagesPage` stays exported.

## Verification

The 14 Messages stories, including their interaction and accessibility checks, passed in Chromium. The application then ran the page against its real API; that found the empty reading pane collapsing to one letter a line, which is fixed and covered by the `Empty` story. Lint, types, unit, foundation, boundary, naming, page-contract and documentation checks passed. The `blank-slate-institution`, `administration-routes` and `cross-workspace-learner-journey` reference journeys passed before the lists moved to `RecordList`.

In the full story run `Deploy Offering` and `Deploy Without Operation` failed on two landmarks both named "Pagination", in files this change does not touch. `Large Roster` failed once in that run and passed when run again.

## Remaining work

The guardian view and the review followed in [the December 29 record](2026-12-29-messages-guardians-and-review.md).

## References

- [Page catalog](../../../product/page-catalog.json)
- [Messages page stories](../../../../src/reference/messages-page.stories.tsx)
