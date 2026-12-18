# Page exports extracted from Becomuna routes

Date: 2026-12-18. Product-owner directed: the Becomuna routes that had no Brentwood page now get one, taken from the presentation Becomuna already shipped. Branch `claude/sharp-mendel-z3v1ke`.

- `ClassAnnouncementsPage` was the pilot. It also added the shared `PageCommandState` type and an internal `PageCommandNotice`. Its post command stays available and explains an empty title or message on the field.
- 25 further Becomuna page files now have presentation-only exports with stories, in five groups:
  - calendar: personal calendar, event, new event, school calendar, personal events;
  - commerce: online sales, offering prices, organization events, alerts, purchases, purchase return;
  - intelligence: instruction evidence, facilitator period summary, executive scorecard, workspace home;
  - records: family, award records, discovery detail, conferences;
  - administration: site settings, programs overview, website templates, internal messages, credential administration.
- The instruction evidence, period summary and executive scorecard modules compose report components. They are classified in the analytics layer and exported from `src/entries/analytics.ts`.
- The new pages are registered in the public API freeze, the authored families, usage guidance and the page catalog. Five consolidation routes move from a broader page to their new page: `/me/calendar`, `/me/events`, `/family`, `/website-templates` and `/discover/:deploymentId`.
- Confirmations that Becomuna asked through `useBrentwoodConfirmation` are now `ActionDialog`s inside the page. In online sales and offering prices, Becomuna never rendered the confirmation dialog, so "Reconcile refund" and "Retire" could not complete. The page exports render it.

Evidence: build, typecheck, lint, format, naming, docs and component boundary checks pass, and so does the Node 24 package smoke with Chromium. Story tests for the 25 new and changed story files: 111 passed.

`test:size` was already over budget at the parent commit: Patterns was 178.9 kB against a 160 kB budget, and Analytics 64.0 kB against 63 kB. With these pages, Patterns grows to 202.3 kB and Analytics to 74.1 kB. The bundle-budget decision is still open.
