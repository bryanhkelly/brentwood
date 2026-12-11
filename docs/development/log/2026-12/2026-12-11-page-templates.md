# Page templates

PAGE-TEMPLATES implementation. Status: candidate, not closed. Visual changes await owner approval and closure needs an independent reviewer's record against the exact revision.

## Page patterns and width

- `apps/reference/page-patterns.ts` maps all 118 routes to one of twelve functional patterns (dashboard, discovery, collection, record, form, questionnaire, instructional, analytical, document, editorial, landing, guided) and a physical geometry (single, two-column, three-column, split-pane, full-canvas, focused).
- `pageWidthFor(pattern, geometry)` uses only the existing PageFrame widths. Dashboard, analytical and full-canvas pages use `dashboard`. Focused geometry uses `reading`. Two-column, three-column and split-pane pages use `wide`. Single-column Form and Guided pages use `standard`. Questionnaire, Document and Editorial pages use `reading`. Every other single-column page uses `wide`.
- Pages moved to their pattern's width:
  - Directories and site operations: wide.
  - Personal activity: wide.
  - Student care: personal care standard, services and safeguarding wide.
  - Participation: guardian page standard, survey administration wide.
  - Institutional settings: standard.
  - Relationships, notifications, organization invoices and the shared educator frame: wide.
- The `page-patterns` demo journey visits every route and fails when a page renders another width. Four routes need setup that other journeys create, and are listed shrink-only: educator delivery, educator registration, virtual meeting and website preview.

## Sections

- `PageSection` (Patterns entry) is the open section. It has a heading (h2 section or h3 subheading), an optional description, an optional View all link or button, actions, then content.
  - It replaces `ProfileSection`; the public API freeze is updated.
  - Its header is built only from Stack, Inline and Typography.
- Every page section now uses PageSection, Panel (framed) or DisclosureSection (expandable). Arrangement belongs to the content inside.
- Migrated:
  - Library: program administration, registrar, learner dashboard, my learning, curriculum (edit section), site leader, website and brand, launch workspace, operational administration.
  - Demo: calendar, assignments, personal account, learning preferences, credential profile, home, live room, learner profile, Ask, resources, discovery, and the step headings of the campaign, launch onboarding, program, class and school-year setups.
  - The example website brand fixture.
- Visible changes:
  - Two assignment headings (Assignment, Success criteria) move from label style to the standard subheading.
  - View all links use the shared PageSection header.
- A heading at the root of a layout pane (for example a studio navigation pane) is the pane's title, because the layout already names that region. Wrapping it in a section would add a second region with the same name, so those headings stay as they are.

## Enforcement

- `scripts/section-practice-boundaries.mjs` runs inside `check-component-boundaries`. In page compositions it flags a Stack, section or div whose first child is an h2 or h3 Typography followed by content.
- It does not flag:
  - title blocks inside an Inline row;
  - headings at the root of a layout pane.
- It covers workspace pages, the demo and the fixtures. Stories and analytics-owned pages are out of scope.
- Shrink-only gaps, 19 in all:
  - assignment workflow 2, class materials 1, class proposal setup 1;
  - assistant workspace 2, campaign detail 1, curriculum 1, teaching dashboard 2;
  - learner class 1 and staff instruction 2 (both wait for Domain entry headroom);
  - fixtures: facilitated learning 1, instructional workspace 4, relationship 1.
- Tests are in `tests/section-practice-boundaries.test.mjs`, which is part of `test:foundations`.

## Spacing and type literals

- All 44 routed PAGE-TEMPLATES literals are cleared. Fixed spacing now uses the responsive tokens (0.75rem standard, 1rem relaxed, 1.5rem section). Text sizes now use Typography roles.
- Two are recorded as legitimate, not routed:
  - The classroom join code display (monospace, wide tracking, so similar characters stay apart).
  - The marker indent of a numbered list.
- `FOUNDATION-ROUTING.md` is regenerated and shows PAGE-TEMPLATES with 0 routed and 5 legitimate findings.

## Galleries

- `06 Page archetypes/Page Pattern Gallery` composes one existing reference page story per pattern with `composeStory`, so it cannot drift from the real page. It covers eleven patterns; Editorial has no product page yet.
- `06 Page archetypes/Section Gallery` shows one example of each of the seven section families, built only from exported components:
  - Feature: RotatingDashboardBanner with autoplay off.
  - Collection: CardCollection grid, shelf, ranked and list.
  - Editorial and Content: RichContentViewer, with a DisclosureSection.
  - Summary: RecordFacts, open and in a Panel.
  - Activity: StatusTimeline.
  - Question: SelectionCard radios in a fieldset.

## Evidence

- One route per routed pattern at 320, 390, 768, 1280 and 1440 px: 50 captures in `artifacts/page-templates-evidence/` (not committed), with `results.json`.
  - Each page rendered its expected width.
  - No page scrolled sideways at any width.
  - Landing and editorial have no routed page.
- Narrow containers are covered by the 320 px captures and by the existing CardCollection and Form narrow-container stories. The galleries are not captured in narrow containers.
- Checks at this revision: see the review request. Size: Core 49.5 of 49.5 kB, Patterns 159.0 of 160 kB, Domain 67.9 of 68 kB. The whole library is 193.3 kB against its unchanged 150 kB budget and still fails.

## Open

- Setup sub-routes (campaign, program create, class setup, school-year setup, launch onboarding) are not route keys. They all use reading width and are not in the pattern map.
- 31 PageFrames still pass no explicit width and use the standard default. Their routes match the map, and the journey checks them.
- Domain-entry pages (learner class, staff instruction, facilitated learning) cannot take PageSection within the 68 kB budget.
- Discovery and questionnaires are mapped only. The learner Class rebuild is out of scope.
