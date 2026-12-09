# Brentwood V1 design excellence

First refinement pass. Candidate until rendered visual review and verification on the resulting revision. Preserve the fixed product identity, square geometry, existing fonts and canonical presentation APIs. No partner themes or new runtime dependencies.

## Semantic color and severity

Each status has explicit foreground, accent (icon), border and background tokens. The warning surface is amber ivory rather than a brown opacity wash. The dark foreground remains readable; the accent has at least 3:1 contrast on its own surface. Borders are decorative, not the sole indicator of state. Keep status text and an icon; never convey severity through color alone.

| Family  | Foreground | Icon accent | Border    | Background |
| ------- | ---------- | ----------- | --------- | ---------- |
| neutral | `#475569`  | `#64748b`   | `#cbd5e1` | `#f8fafc`  |
| info    | `#115e59`  | `#0f766e`   | `#99f6e4` | `#f0fdfa`  |
| success | `#10724d`  | `#10724d`   | `#bbf7d0` | `#f0fdf4`  |
| warning | `#92400e`  | `#b45309`   | `#fcd34d` | `#fffbeb`  |
| danger  | `#991b1b`  | `#c93232`   | `#fecaca` | `#fef2f2`  |

Use neutral for draft or ordinary waiting; info for scheduled or active work; success for confirmed completion; attention for a real exception or risk; danger for actual failure or critical conditions. The application determines business state and severity. The existing StatusTone names and component props remain unchanged.

Action and selection share the primary blue family (`#135fdb` in light mode). Selected navigation, chips and switches distinguish selection through the semantic selection surface (`#eaf1ff` in light mode), foreground and control state rather than a second brand hue. Information and the info status family use teal (`#0f766e`). Success, warning and danger stay on their own status hues. Analytical series colors remain under the intelligence workstream.

## Hierarchy and interaction

Instrument Serif remains the page and major-section voice. Routine dashboard panel titles use the existing DM Sans subheading role, consistent with Panel. Reserve editorial typography for meaningful hierarchy. Filled primary/destructive buttons use darker hover surfaces rather than underlined button labels; preserve native focus, pending and disabled behavior.

## Acceptance and next passes

Review semantic families and button states alongside existing reference compositions, including at narrow widths. Verify exact-token contrast, compiled browser styles and full package CI. Next: shared density and surface rules; canonical icon vocabulary; metric hierarchy and dashboard compositions; learning and operational layouts. Do not lock V7 until rendered acceptance, accessibility and package checks are complete.

## Executive dashboard refinement

MetricCard now presents the label before the metric, supports a plain surface and accepts caller-supplied comparison copy with explicit optional severity. Do not assume a positive numeric change is a good outcome. Use the existing report-value-format helper rather than duplicate formatting logic. Percentage changes in rates use percentage points, not relative percent. No comparison is shown when the selected period lacks a baseline. ReportChart offers an opt-in native exact-value disclosure for overview pages; detailed and print presentations retain visible tables by default. The executive reference uses both capabilities and verifies the period change and access to exact values. The semantic color family story is included in the five-width screenshot matrix.

## Canonical icon vocabulary (guidance)

Use Lucide React; keep existing 14/16/20px size roles and a 2px stroke for standard interface marks. Do not use an entity icon as a status icon. Reuse the same semantic mapping in navigation, collections, and record references: overview LayoutDashboard; organization Building2; site MapPin; people Users; programs GraduationCap; class BookOpen; session CalendarClock; assessment ClipboardCheck; reporting ChartNoAxesColumn; evidence FileCheck; settings Settings. Action icons: Plus, Pencil, Search, Trash2, ChevronDown, ArrowLeft. Pair icon-only interactive controls with an accessible name; visible labels should take precedence for unfamiliar concepts. The product shell still accepts caller-owned icon nodes; this is guidance rather than a new icon registry or a forced migration.

## Operational density and record identity

Table density is an explicit presentation choice: compact (4px vertical cell padding), standard (8px), comfortable (12px). Controls retain their existing accessible geometry; compact does not mean tiny targets. DirectoryTable forwards density; RecordMatrix defaults to compact and freezes the identifying row-header column at widths of 640px and above. At narrow widths the named scroll region remains available without a frozen column consuming the viewport. The default table is unchanged in density and does not freeze its first column. These are table-specific contracts, not a new application-wide theme. Compare the three modes in the semantic table story and capture all five widths.

## Canonical icon implementation

ProductIcon now owns the documented entity, navigation and action mappings; it is decorative and derives its accessible name from adjacent text or its containing control. Existing Lucide imports remain valid for unmapped concepts and the separate status vocabulary. Compact/standard/emphasis use 14/16/20px and stroke 2; prominent/display use 24/32px and stroke 1.5. The executive reference uses the canonical mapping. The searchable Storybook gallery uses the actual same mapping, not a parallel list, and joins the responsive capture matrix. No new icon library or proprietary logo is introduced.

## Intelligence metric hierarchy

MetricCard now supports a hero metric role, a compact non-interactive trend and an explicit target comparison. The trend uses labeled source points and an accessible exact-value description; it never connects missing points or substitutes zeros. Target values use existing report formatting and attainment utilities, preserve above-target text and cap only the decorative bar. No status is inferred from direction or target attainment. The executive reference shows a monthly participation trend and an 85% completion target using fictional data. The metric story covers above-target, missing and standard/hero presentations at five widths.

## Strong outlined secondary action

The existing Button variant="outline" now uses the dedicated action-outline family instead of the input border. Default: 1px midnight navy (#101d39) on white, matching navy text. Hover: navy fill and white text. Pressed: deep slate (#344b69) and white text. Unavailable and pending: canvas surface, muted readable text and light slate border (#cbd5e1). Primary remains filled blue; secondary remains the existing subtle filled variant for compatibility; ghost remains low-emphasis. No new public variant or global border change. Selection chips, input boundaries and ordinary containers retain their existing treatments. The button hierarchy story and five-width capture validate the default, actual pointer hover/pressed, keyboard focus and disabled/pending/slotted states.

The first pointer capture run (46981225543) sampled the default colors immediately after hover. Capture now uses a non-mutating story and waits for the actual computed hover, pressed and restored states; failures retain pointer/media-query diagnostics. This is not a relaxation of the color checks. Full rerun required.

## Product shell and context

ProductShell retains a stable typographic wordmark, including a compact B shorthand (not an approved new logo). The existing shell has a persistent account slot alongside contextual workspace and actions. ProductContextSwitcher renders caller-provided workspace or account choices using the native Modal and existing Button/ProductIcon components. It has an accessible dialog name, explicit current selection, disabled choices and Escape/focus-return behavior. No account discovery, auth, persistence or switching business logic lives in V7. The interactive reference demonstrates both choices and captures the shell at five widths. Keep context selection distinct from navigation and reporting filters.

## Learning expression and editorial surfaces

Surface tone="editorial" is a limited soft-blue surface (#f5f8ff, boundary #cdddf4). Use cool neutral canvas, white and slate surfaces for ordinary content and reserve this blue tint for selective learner orientation or introductory content. It is not a theme, severity, selection or interactive color. The sand, ivory and warm complementary accent have been removed by design decision; the established amber warning family is unchanged. Keep navy ink, blue actions, square geometry and existing reading typography. Warmth comes from space, readable type, human-centered content and imagery, not a second brand palette. InstructionalMedia presentation="learning" offers an intentional video-shaped activation surface and comfortable control size, without altering authorized playback. The existing instructional reference keeps Class information above recording, a lesson rail, progress, lesson/activity/resources, a clear completion requirement and next lesson action. Owner remains responsible for actual completion and progression rules. The existing five-width instructional capture exercises the updated composition.

Context trigger names now derive directly from the visible option label and detail, with a visually hidden action prefix. This removes the separately assembled aria-label and its punctuation mismatch with visible text (axe label-content-name-mismatch, run 46983509487). No accessibility rule is suppressed.

## Learner and guardian flagship references

Two complete home compositions demonstrate the same fixed product language without adding a new component family. Learner home prioritizes the next learning action, clear class progress, active classes and upcoming sessions; the reference opens the corresponding class details preview and restores focus. Guardian home uses the existing context switcher for an authorized learner selection, with progress, attendance, upcoming activity and learning updates changing together. Both use the cool neutral/soft-blue editorial treatment, comfortable actions and native interaction patterns. Story data is fictional; class navigation, learner relationships, permissions, academic rules and persistence remain application responsibilities. Added two responsive capture cases and browser interactions. No new public exports or dependencies.

## Teaching and facilitation command centers

Extend the existing delivery reference instead of duplicating session controls. Both role homes prioritize the assigned session, actual attendance recording progress and today's schedule. The instructor also sees the submitted-work review queue; the facilitator sees room and shared-screen responsibilities, without review actions. The reference preserves session, saved attendance and review state when moving between overview and the existing delivery workspace. The interaction stories execute review (teacher only), session opening, recording activation, attendance save, session closure and return to the overview. Await full verification. Example data remains local; business permissions and persistence remain application-owned. Two additional capture cases at five widths. No new public component or dependency.

Shared DashboardTimeline titles now use the body text scale (14px) rather than the caption scale, and the status/title row wraps within the available rail width. This maintains the schedule's visual hierarchy and contained layout on learner, guardian and staff home pages.

## Registrar and site leader command centers

Registrar prioritizes the operational queue over decorative cards: plain metrics, compact DirectoryTable, search and review-state filters, actionable exceptions and a Drawer for the selected application. The example records a document review without implying approval or enrollment. Site leader prioritizes scoped readiness, learner/program/session metrics, attendance record coverage, daily schedule and distinct website/enrollment state. Switching sites replaces the visible scope and preserves only the relevant local review state. Use existing semantic colors: ordinary review waiting is neutral; missing required documents warrant attention. No new public components or dependencies. Two additional capture cases at five widths and interactive stories; await full execution verification. All records are fictional; actual scope, metrics, authorization and lifecycle decisions belong to the application.

## Release quality pass: focus and print

Implemented explicit arrival focus for Start activity, View resources and Next lesson in the instructional reference; normal tab arrow-key focus remains on the tab. Closed exact-value disclosures now have an independent print-only table, so browser print does not depend on opening details or a JS print event. Definitions remain available in print. Narrow product headers scroll with the page; wide sticky headers measure their actual height and reveal content focus when obscured. Frozen matrix rows now require adequate container width and use measured sticky cell geometry to reveal keyboard-focused controls. Capture tests exercise actual forward/backward Tab scrolling, shell skip focus and print media exact tables. These changes require full CI and manual visual review; no release tag.

## Controlled context and partial trend quality

ProductContextSwitcher accepts optional owner-controlled pending/failed/unavailable status and recovery. The story exercises retained selection during pending and failure, then a confirmed retry. Metric trends accept null observations; draw separate consecutive runs and isolated points, show how many observations are present, and retain exact accessible labels. Never connect across a missing observation or substitute zero. Reclassify flagship dashboard widgets as candidates rather than experimental; no stable release is implied.

## Institutional dashboard families and report documents

The existing executive overview and geographic opportunity reference now share the typed measure-context contract with the analytical report. Added national partnerships and funding and community impact references as two compositions of existing shell, metrics, charts, exact tables, record facts and source tray. The illustrative funding measure distinguishes signed commitments from cash receipt; impact counts engagements, not unique people or causal outcomes. Scope/period updates change all corresponding values, breakdown and evidence records. The community impact document uses the same measure/context and source records with print tables, repeated headers and hidden filters; CI captures print-media visibility and an A4 PDF for review. All values and references are fictional; no real funder/denominational claim, export authorization, aggregation engine or new public runtime component. Actual printed pagination and visual approval remain separate gates.

## Rendered review corrections (7654af36)

Downloaded actual CI verification archives for 604437f6 and 7654af36 (235 and 250 captures, respectively, with zero recorded runtime/overflow failures). Inspected desktop/mobile flagship contact sheets and the generated impact PDF. Observed three defects that overflow-only checks missed: the 320px shell squeezed context text to one letter per line; learner progress percentages wrapped; and long measure metadata dominated reports, with a label/value split across pages in the impact PDF. The shell now reserves a mobile account row and minimum desktop context basis. Progress values do not shrink/wrap. Interactive measure definitions use a native disclosure with independent print details; print facts use two columns and avoid splitting label/value pairs. Added geometry checks to the actual capture suite. These changes are not visually approved until the new artifacts are inspected. No new public exports or dependencies.

The funding desktop capture was also caught in its lazy plot loading state. Capture readiness now requires rendered nonzero chart geometry for both institutional reports, in addition to the analytical reference. Printed documents do not retain the cool-neutral browser canvas beyond the report body.

The registrar and funding renders also exposed inherited currentColor table borders, creating dark row rules and enclosing frames that compete with the intentional navy secondary actions. Explicitly use border-border on canonical Table rows/header/footer and DirectoryTable frames/pagination. The semantic table story checks the computed border color. Keep strong action and input boundaries unchanged; no global CSS reset or new tokens.

## Program administration reference

Added an operational portfolio and offering composition using existing shell, facts, table, filters, fields and tray. Demonstrates switching programs, editing capacity, creating a draft offering and retaining scope. Example-only state, no application policy or persistence. No new public component or dependency. Added five-width capture and browser interactions; full verification pending. Intelligence/reporting refinement is intentionally deferred to the owner's special pass.

## Authoring refinement

Extended the existing editor studio with add content/assessment, optional scored assessment prompts (including non-credit), learner preview, explicit saved/unsaved draft, validation focus and discard confirmation. StudioLayout uses container-based columns and restrained semantic borders, avoiding squeezing the editor when nested in a shell. All examples are local and do not publish, score submissions or define academic policies. No new public exports. Added assessment state capture and browser interactions. Verification pending.

## Rendered program and editor review (04be5798)

The combined candidate passed CI run 46994781916: 163 browser tests, 260 screenshot captures, and a catalog of 146 exports (94 runtime, 52 type; 79 foundation candidates, 58 candidates, 9 experimental). Downloaded verification artifact 15666507304 and inspected all 15 captures of the program administration, content editor and assessment-authoring references across five widths. Two usability refinements: program offering identity now doubles as its single, directly visible edit action, using the canonical Button in the first column instead of a repeated far-right name/action column. In the editor, draft actions now sit inside the editing canvas before the learner preview; add-content/assessment commands are secondary, with Save draft primary when dirty. Added actual capture geometry checks and focus-return assertion. No shared reporting or intelligence changes, dependencies or new exports. Corrected revision requires its own verification and visual review.
