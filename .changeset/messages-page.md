---
"@becomuna/brentwood": minor
---

`MessagesPage` is the canonical Messages route: mailboxes and classes in one sidebar, a reading pane, classes read as channels with a side thread, person and class details, and a new-message drawer that says who can read a message before it is sent. `MessageComposer` gains `submitPresentation="label"`, `ConversationThread` gains `presentation="flat"` and `onOpenAuthor`, and `MasterDetailWorkspace` gains `emphasis="queue"` with an optional detail pane. `ProductIcon` gains `send`. A guardian's `family` lists their children in the same sidebar. New messages no longer move someone who is reading earlier ones: a button takes them to the latest, and their own reply always comes into view.
