---
"@becomuna/brentwood": patch
---

`LearnerClassPage` keeps the recording's place in the page while the mini-player is pinned.

- In video focus, the recording area reserves the unpinned player's full height (video, chapters and transcript) while the player is pinned to the corner. Previously only the video's own box was kept, so pinning shortened the page; near the end of the page the browser clamped the scroll position, and the player could unpin, flicker or stay unpinned.
