# One Calendar, and page contracts for Becomuna's pending pages

Date: 2026-12-18. Product-owner directed: there is one Calendar, and the old calendar and event URLs are deleted rather than kept as aliases. Separately, each Becomuna route still marked pending in `page-compositions.json` must be expressible by its Brentwood page export. Committed to `main` and `claude/sharp-mendel-z3v1ke`.

## One Calendar

- `CalendarPage` (`workspace/calendar-page.tsx`) is the single calendar of everything relevant to the person:
  - **Sources:** "My calendars" source toggles.
  - **Views:** Month, Week, Day and Agenda, plus a mini month.
  - **Finding entries:** search and caller filters.
  - **Create event:** one action or a menu. The create forms are organization event, closure, academic year and academic term.
  - **Entry drawer:** details with caller actions and confirmations.
  - **Calendar options:** export, and a subscription feed.
- **Removed exports:** `PersonalCalendarPage`, `PersonalEventsPage`, `SchoolCalendarPage`, `OrganizationEventsPage`, the old collaboration `CalendarPage`, and their types.
- **Renamed exports:**
  - `PersonalEventHistoryPage` is now the frameless `PersonalEventHistory`, which sits inside My Activity.
  - `SchoolCalendarForm` is now `CalendarForm`.
- **Catalog:** `shared.calendar` owns the calendar and its records.
  - `/calendar/new` is a new personal appointment.
  - `/calendar/appointments/:appointmentId` is a personal appointment.
  - `/calendar/events/:id` is an organization or community event.
  - The catalog entries `personal.calendar`, `personal.events`, `administration.school-calendar` and `administration.organization-events` are deleted.
- **Reference app:** `#/calendar` is the only calendar route. These routes are deleted:
  - `/me/calendar…`
  - `/me/events`
  - `/school-calendar`
  - `/events…`
  - the community event path

## Pending-page contracts

Every change is additive. A new variant is chosen by one new prop, and existing props and exports keep their meaning.

- **Personal and care:**
  - The new `StaffStudentCarePage`.
  - Activity, notifications, profile, student services and safeguarding props.
- **Organizations and people:**
  - Relationships and classification gain a save command and records.
  - Organization creation.
  - Organization and deployment record commands.
  - Deploy an offering.
  - Global account status.
  - People administration: filters, export, sign-out, roles and invitations.
- **Learning:**
  - The new `OfferingCatalogPage` and `CompletionPolicyPage`.
  - Learner class, records, transcripts and work sections.
  - Registration consent and own-context.
  - Guardian study-group permissions.
  - Report-card documents and credential artwork and links.
- **Instruction:**
  - The new `CurriculumLibraryPage`.
  - Attendance recording and correction.
  - Confirmed finalization.
  - Teaching dashboard sections.
  - Class administration management.
  - Class creation.
  - The Classroom Connect learner and the facilitator console.
- **Operations:**
  - The Go Links directory.
  - Launch entry and overview.
  - The website revision workspace.
  - Enrollment placement commands.
  - Registrar records.
  - Site address.
  - The new catalog entry `administration.program-portfolio`.
- **Commerce and intelligence:**
  - The new `OrganizationBillingPage`.
  - Funding ledger, purchasing commands, invoice record and service request.
  - Intelligence sections, filters, drill-down and hub.
  - The `ReportCenterPage` title, parent and catalog. This file is analytics-owned and the change is additive.
  - Campaign records.
  - Survey commands and questionnaire.

## Fixes made while integrating

- **Guidance registry:** two module names had been joined with no space between them, which broke `build:catalog`.
- **Widths:** the learner student care page and `CompletionPolicyPage` are single-form pages, so they use the standard width.
- **Reference notifications:** they only deliver urgent alerts sent in this browser, not the seeded history.
- **Browser journeys:** intelligence sections are links, and the student care status check is scoped to its panel.
- **Docs:** `docs/development/FOUNDATION-ROUTING.md` was regenerated.

## Verification

All of these pass:

- **Type, lint and format:** `typecheck`, `lint`, `format:check` and `naming:check`.
- **Docs and contracts:** `docs:check`, `docs:test` and `pages:contracts`.
- **Tests and build:** `test:foundations`, `test:unit`, `build`, `test:publish`, `test:package`, `build-storybook` and `test:storybook`.
- **Boundaries:** the component boundaries check.
- **Reference app:** `reference:pages` (90 of 91 routed), `reference:design`, `reference:test` and `reference:build`.
- **Browser journeys:** all `reference:browser` journeys. The four that failed in the full run passed when re-run after the fixes above.

`test:size` was already over budget on `main` and remains so.

## Remaining work

- Becomuna adapters (Phase B) for every pending page and for `/calendar`, deleting Becomuna's old calendar and event routes.
- `/family` is `GuardianDashboardPage` in the catalog. Becomuna follows that in Phase B.
- In the reference app, launch, website, registrar and enrollment still use their older views. Their new variants are covered by stories.
