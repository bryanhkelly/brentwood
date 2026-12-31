---
"@becomuna/brentwood": minor
---

Pages for documents and work, and fuller program details and My Learning.

- `DocumentsPage` lists the files one person may already open: groups, search, saved views, documents asked of them, each file's source, record and status, and one document's facts, preview and versions.
- `WorkQueuePage` lists everything that waits for one person, most urgent first, with a filter by kind.
- `DiscoveryDetailPage` accepts a description, facts, `registration` ("How to join"), and a class's dates, place, instructor and registration note. `registrationHref` and `purchase` are optional. Admission now shows whenever `admission` is supplied. Before, it showed only for credit, so stop supplying it where applications are not taken.
- `MyLearningPage` accepts `nextTask` and `totals`. The next task and the three counts come before the overview, and the counts share one row on a phone.
- `FacilitatorSessionView` asks why a learner was away only when they are marked absent or excused.
- `MyPurchaseReceiptPage` and `OrganizationInvoicePage` accept `actions`, `SiteSettingsPage` accepts `related` and `history`, and `ProgramStudioPage` accepts `notice`.
