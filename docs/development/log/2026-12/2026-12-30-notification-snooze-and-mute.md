# Notifications: snooze and mute

Base revision: `781600dcf8bf548d7206c4cc5b8c1b400ea3283c`.

## Meaningful changes

- The owner of a notification feed lists the management actions it supports in `manageActions`. Without the list the menu is unchanged.
- Two actions are new: `snooze-tomorrow` ("Remind me tomorrow") and `unmute`. A snoozed notification offers "Show now".
- `topicName` on a notification names what is muted, such as "Mute Pottery".
- `snoozedItems` adds a Snoozed view to the full feed, with the time each notification returns.
- The Following view appears only when following is supported.

## Verification

Typecheck, lint of the changed files, the documentation check and the feed stories, with a new `SnoozeAndMute` story, passed locally. At the owner's direction the full suite was left to CI.

## Remaining work

Independent and owner visual review; package promotion.

## References

- [Story](../../../../src/components/workspace/notification-feed.stories.tsx)
