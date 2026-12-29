# Keep the conversation reader anchored when the message window changes

Base revision: `05788a3b8e32055a24eb1db3e9537baa94fda592`.

## Meaningful changes

- Conversation history identifies new tail messages by stable message identity, including replacements where a bounded window stays the same size. A removed message is not a new message.
- Preserve the first surviving visible message's offset when history is prepended, trimmed or replaced. Jump to latest retains conversation focus. The canonical ConversationThread supplies a non-visual message identifier; no new public export or app code.
- Extend the existing IncomingWhileReading interaction story for both append and fixed-size replacement.

## Verification

- Changed files formatted using the installed local Prettier. Exact Storybook browser and installed-package verification are pending on the scoped verification ref; local checkout is substantially behind current main and cannot fetch the remote through Git.

## Remaining work

- Verify the interaction in the full cross-browser matrix, compare screenshots, and preserve the owner's existing visual approvals. Existing bundle budget gates and exact package promotion remain independent blockers. No package pin was changed.

## References

- [Messages page](../../../../src/components/workspace/messages-page.tsx)
- [Interaction story](../../../../src/reference/messages-page.stories.tsx)
