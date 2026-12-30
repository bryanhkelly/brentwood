# Notification groups: show the sender and unread state

Base revision: `76e981648c8b133bcc685e4965204c743eba9851`.

## Meaningful changes

- The collapsed row of grouped notifications shows the sender's picture or initials, or the category icon, as a single row does.
- It is emphasized and carries the unread dot while anything in the group is unread. Screen readers hear "Unread".
- No public name or property changes.

## Verification

Typecheck, lint of the changed files and the new `GroupedConversation` story passed locally. At the owner's direction the full suite was left to CI.

## Remaining work

Independent and owner visual review; package promotion.

## References

- [Story](../../../../src/components/workspace/notification-feed.stories.tsx)
