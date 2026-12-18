# Reference application routes every catalog page

Date: 2026-12-18. Product-owner directed: the reference application is the complete demo of the app, so every catalog page with a production export must be reachable at a hash route and rendered by that export. Branch `claude/sharp-mendel-z3v1ke`.

- **Coverage check:** `npm run reference:pages` (`scripts/reference-page-coverage.mjs`, run in CI) requires each such page to be rendered from `@becomuna/brentwood` and to have a route with its `catalogId`. `apps/reference/page-coverage.json` may only shrink; its one remaining entry is `shared.not-found`, which has no route of its own.
- **Pages added:** 43 pages were added across five route modules. These are `calendar-pages`, `commerce-pages`, `administration-pages`, `intelligence-pages` and `shared-pages`, each with browser-local fictional state where commands change data.
  - Existing routes that rendered a reference-only composition now render the canonical export.
  - Richer reference views stay reachable:
    - `/events/directory`
    - `/conferences/bookings`
    - `/reports/operations`
    - `/intelligence` beside `/intelligence/executive`
    - `?view=wallet` and `?view=issued`
    - `/programs` beside `/programs/overview`
    - `/curriculum` beside `/curriculum/:courseId`
- **Additive library props:**
  - `IntelligencePage` `width` and `frameId`
  - `OrganizationEventsPage`, `LearnerReportCardsPage` and `CredentialWalletPage` `actions`
  - `CommunicationsPage` `presentation="embedded"`
  - administration form `serverErrors`
- **Changed library behaviour:**
  - `verifiedMinutes` is a caller-formatted string.
  - Phone card collections that scroll sideways are positioned so visually hidden labels stay inside them.

## Contract gaps found while routing

These are not fixed in this change. Each is a candidate for a later contract round.

- **Calendar and events**
  - `OrganizationEventsPage` has no location or capacity fields.
  - `SchoolCalendarPage` and `ClassAnnouncementsPage` never show an accepted withdrawal.
  - `PersonalCalendarPage` never confirms a created or copied subscription address.
  - `PersonalEventRegistration` has no event link, and `PersonalAppointment` has no description.
- **Commerce**
  - The catalog names `OrganizationBillingPage`, but no such export exists.
  - `FundingWorkspacePage`, `OrganizationInvoicePage`, `MyPurchaseReceiptPage` and `PurchaseReturnPage` take no `frameId` or width.
  - A sent alert is not added to recipients' notifications.
- **Administration**
  - `ProgramsOverviewPage` is a link hub only.
  - `CurriculumPage` edits one course.
  - `InstitutionalRelationshipsPage` and `InstitutionalTagsPage` have no save command.
  - Credential drafts cannot store verified activity time.
  - `SiteSettingsPage` has no address field.
  - `CampaignDetailPage`, `PlatformAccountsPage`, `CurriculumPage`, `LaunchWorkspacePage` and `WebsiteBrandPage` take no `frameId`.
- **Intelligence**
  - `IntelligencePage` has no section navigation, filters or drill-down.
  - `ReportCenterPage` has a fixed "Operational reporting" title, a fixed `#home` breadcrumb, and no slot for a report catalog.
  - The four report sections need a host page frame.
- **Learner and shared**
  - `LearnerReportCardsPage` has no issued-document or revision links.
  - `CredentialWalletPage` has no artwork or record links.
  - `FamilyPage` lives at `/family/dependents` because `/family` is the guardian home.

Evidence:

- **Library:** build, typecheck, lint, format, naming, docs and component boundaries pass, and so does the Node 24 package smoke. Storybook tests: 848 passed.
- **Reference application:** `reference:design`, `reference:pages` and `reference:test` (244) pass, and so does `reference:build`. All 14 `reference:browser` journeys pass.
