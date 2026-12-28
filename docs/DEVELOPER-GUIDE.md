# Brentwood V1 developer guide

## Start with the package

Use Node 24 and npm ci in this repository. Build with npm run build; install the packed artifact in a consumer using the normal package manager. Import the package's compiled styles exactly once at the product root. Do not copy Tailwind configuration, private source components, fonts or product tokens into each app.

```tsx
import "@becomuna/brentwood/styles.css";
import { PageFrame, PageHeader, Stack, Button, Field, Input } from "@becomuna/brentwood/patterns";
```

## Select a composition before adding a component

1. Choose the closest [page archetype](PAGE-ARCHETYPES.md). Use ProductShell only at the application shell boundary, and exactly one PageFrame/main and one primary heading per page.
2. Compose using Stack, Inline, Grid and Surface. Use PageHeader or RecordHeader, then reusable presentation components; do not create a second shell for each feature.
3. Put state and business commands in the owning feature. Pass authorized values, destinations, callbacks and explicit outcomes to the design system. Do not import route, API, database or auth/session logic into this package.
4. Read the [component guidance](COMPONENT-GUIDANCE.md) for when to use each core control, then consult the generated catalog (package subpath `./catalog.json`) and [interaction contracts](INTERACTION-CONTRACTS.md). Candidate is not stable; experimental components need explicit review before wider adoption. Do not deep-import internals.
5. For new capabilities, first check the [source-backed comparison](PRODUCT-CAPABILITY-COVERAGE.md) and existing stories. Prefer direct composition or a narrow prop extension over parallel implementations.

## Common decisions

| Need                           | Prefer                                           | Avoid                                                            |
| ------------------------------ | ------------------------------------------------ | ---------------------------------------------------------------- |
| Record list                    | FilterBar + DirectoryTable                       | New table/selection engine                                       |
| Small record edit              | Drawer + Field + ActionFooter                    | Nested form frameworks                                           |
| Full editor                    | StudioLayout                                     | Route-aware builder framework                                    |
| Local content switch           | ContentTabs                                      | Fake links or route navigation                                   |
| Navigate to another record     | Native link / caller-owned route                 | Buttons impersonating links                                      |
| Confirm a command              | ActionDialog                                     | Unreviewed automatic actions                                     |
| Save and recover               | SaveButton, SaveStatus                           | Blind retries after partial or unknown outcomes                  |
| Long-running operation         | AsyncOperationStatus                             | Invented progress or completion                                  |
| Scores and attendance          | RecordMatrix + owner-supplied controls           | Treating missing as zero or absent                               |
| Evidence reporting             | ReportChart and exact-value table                | Charts as the sole source of information                         |
| Notifications and AI proposals | NotificationFeed, AssistantMessage, ActionDialog | Implying delivery, approval or execution from presentation alone |

## Acceptance of a change

Use the established clean-install/typecheck/package/Storybook/visual capture pipeline. Add a focused story for the actual interaction, including disabled/pending and recovery when relevant; do not invent separate QA routes or mock-only application APIs. Preserve keyboard behavior, native semantics, accessible names, focus return, and contained scrolling. Verify 320/390/768/1280/1440 widths where layout matters. Keep the generated catalog and public entry aligned. A green screenshot capture means no capture/runtime/document overflow failures; it does not mean someone has reviewed the visual design.

## Before application integration

Review the source-backed capability inventory and mark unsupported capabilities honestly. Review the public surface for duplicate and experimental abstractions, inspect actual screenshots, record exact green revision and release approval. The original Becomuna repo is a reference, not a dependency. The design system does not implement the database, canonical API or generated SDK. Public site rendering and partner identity remain separate from the Becomuna product identity.

## Operational density

Choose Table/DirectoryTable density="compact" for dense read-only operational collections, "standard" for routine tables and "comfortable" for lower-density records. RecordMatrix defaults to compact spacing without shrinking input controls. Freeze identifying row headers only in genuine matrices with a named internal scroll region. Never substitute a horizontal page scroll for a contained table. Named scroll regions show edge fades while more columns remain off-screen.

## Iconography

Use ProductIcon with a semantic name for shared product concepts, navigation and actions. The component is decorative: supply visible labels or accessible names on the containing control. Use the searchable Product iconography Storybook foundation to choose the icon. StatusBadge and Notice own status/severity icons; do not substitute entity icons. See [design excellence](DESIGN-EXCELLENCE.md) for size and stroke rules.

For anything scheduled, set `activity` on the entry, or use `ActivityIcon` and `ActivityLabel`. The activity type picks the icon and name; do not choose one by hand. `color` stays free for the source calendar, and status stays with StatusBadge.

## Intelligence presentation

Review the [analytics contract](ANALYTICS-CONTRACT.md) before composing a dashboard. MetricCard supports standard and hero emphasis, small complete labeled trends and target comparisons. Use ReportChart for full analytical visualizations and disclose exact values. Do not treat an illustrative reference as proof of business measures or authorized evidence.

## Learning composition

Use cool neutrals for the default composition and the soft-blue editorial Surface tone sparingly to orient and welcome learners; never substitute it for status or selection. Do not introduce sand, ivory or an additional brand color family. Use the reading typography role, comfortable buttons, one next action, and a clear completion requirement. InstructionalMedia supports a learning presentation without changing playback authorization or persistence. Keep learning progress supplied by the owning feature and never equate a played recording with completion.

## Persona home pages

See Learner home and Guardian home under Reference experiences. Compose with ProductShell, PageFrame, DashboardLayout, Surface, DashboardProgress, MetricCard and Drawer. A learner home leads with the next meaningful learning action, not administrative KPIs. A guardian home makes the selected learner explicit and presents authorized facts, updates and schedule in plain language. Do not share progress across selected learners or imply an actual relationship from the presentation control. Keep detailed business workflows in the appropriate application pages.

For instructional staff, use the Teaching and facilitation command center references. Start with the next assigned session, then show role-appropriate work and attendance. Route into the established delivery workspace rather than duplicating session controls on home. Do not equate instructional media playback, attendance, completed learning and assessment review. Keep facilitator and teacher responsibilities separate.

For operations, use the Registrar command center and Site leader command center references. Registrar uses compact tables and explicit filters with contextual record review; site leadership uses authorized scope selection and a concise readiness/operations overview. Keep document review separate from enrollment, readiness separate from approval, publication separate from enabling enrollment, and attendance recording coverage separate from attendance rates.

See [Composition profiles](./COMPOSITION-PROFILES.md) for the intended learning, operational and intelligence defaults. They are composition contracts, not themes or role authorization.

Institutional reporting has four reference families: executive overview, geographic opportunity intelligence, partnerships/funding and community impact. Use ReportMeasureContext for shared metadata and existing chart, metric, geography and record presentation. The impact document is a printable reference composition, not an export service. Reported values and source records must share the same scope and period.

## Program administration

Use the Program administration reference for the portfolio-to-offering workflow. Keep reusable program definitions separate from site-specific offerings, delivery modes, capacity and enrollment state. Use compact DirectoryTable, explicit scope/filter controls and Drawer for editing. Existing enrollments constrain capacity in the fictional example. Saving is not publication or enrollment activation; the application owns real policies and transactions.

## Content creation

The editor studio reference demonstrates content and assessment authoring within a single ordered draft. Use StudioLayout, existing fields, action footer, learner preview and confirmation. Keep optional scoring independent of credit, and save independent of publication. Container width determines studio columns; narrow views retain document order. Application owns curriculum versioning, release and scoring rules.

## Candidate release discipline

Use `ContentTab.deferUntilSelected` for expensive optional panels whose inputs are supplied by the caller. The accessible tabpanel exists from the start, its content mounts on first selection, and it remains mounted afterward so draft and interaction state survive switching. For a deferred composition, pass existing shared controls into the lazy module rather than introducing a new common dependency chunk. Leave ordinary or required panels eager.

Internal pattern/domain components should use the scoped localization hook with their actual default namespaces; public `useBrentwood` and the complete dictionary remain available for existing consumers. Namespace defaults have one source and partial nested overrides retain the untranslated defaults.

[Release readiness](./RELEASE-READINESS.md) records the acceptance gates and the reserved intelligence/reporting scope. Prefer ProductShell, PageFrame, ProductIcon and ContentTabs; keep legacy experimental wrappers out of new work. Do not infer stable API status from a candidate classification. Keep the package version unchanged until explicit release approval.

When a directory's primary record action is contextual editing, consider making the record identity itself a named native Button in the first column rather than repeating a long action in a distant column. Preserve explicit accessible action names, focus return and the labeled horizontal table region for secondary data. For editor studios, put whole-draft save/discard controls after editable fields and before the preview, with explicit scope and one primary action. Do not rearrange visual order independently of keyboard order.

## Application integration boundary

Install an exact approved packed artifact and import compiled CSS once. The installed-package smoke test includes a typed Vite consumer composition using only public entry points. Use ProductShell's optional onNavigate(item,event) for ordinary link activation: an application router may preventDefault for a client-side route transition; modified clicks retain native browser behavior. The app owns route loading, current selection, arrival focus, authorized context, unsaved draft policy, API/SDK calls and confirmed mutation outcomes. Do not introduce an application router or data client in this package. Use full localized date labels supplied by the owning schedule feature; date arithmetic remains application-owned.

## Application handoff

Non-reporting foundations are **ready for Pass 1**. Start with [Application integration contract](APPLICATION-INTEGRATION.md): install the pinned verified tarball, mount one `ProductShell` + one page composition, and prove skip/focus/reflow in the rebuilt app. Prefer foundation-candidate exports from `catalog.json`. Keep authorization, persistence, and data fetching in the application. Analytics remains a separate workstream—see [ANALYTICS-CONTRACT.md](ANALYTICS-CONTRACT.md) before composing dashboards. Whole-system lock still requires both acceptances in [OPEN-GAPS.md](OPEN-GAPS.md). Do not confuse the installed consumer smoke fixture with persisted business outcomes.
