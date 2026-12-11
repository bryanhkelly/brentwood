# Learner assignment workspace

The owner supplied expanded and collapsed mockups for the learner assignment page. The reference page now follows them with Brentwood components.

- The header carries status, due date, points and response type. The due date links to its calendar entry and replaces the separate "Back to calendar" link for learners. Staff keep that link.
- The overview collapses, and the writing area grows when it does. The choice is stored with the private draft.
- The response is formatted text. The submitted record keeps plain text plus validated structure; older plain-text work still reads and edits.
- Submitting asks for confirmation. Help and the full rubric open in dialogs. Focus mode is available from the page.

Differences from the mockups: button labels use sentence case (docs/INTERACTION-CONTRACTS.md), every source is labelled "Document" because the resource records hold no finer type, and "View full rubric" uses the standard outline button.

A long response used to put the line being typed behind the pinned actions in Chromium. The pinned footer now reserves scroll room, and the learner journey checks it.

Open: owner visual approval, API review of `FormattedTextField`, and an authoring field for the one-sentence assignment summary (only the sample assignments have one).
