# 01 — Canonical product page inventory and Storybook organization

Status: authorized discovery and organization workstream for `v1/page-consolidation`. This document defines the lead agent's first assignment. It does not certify that the inventory, pages, or application cutover are complete.

## Objective

Derive the canonical product page inventory and Section 07 information architecture from evidence, not from a predetermined list of screens. Preserve existing design work, recover retained legacy functionality, and prepare a single Brentwood production page library for an agent-only development model.

## Source authorities

Review all three repositories at recorded commit SHAs before proposing a structure:

- [Brentwood](https://github.com/bryanhkelly/brentwood): design authority. Inspect the actual Storybook titles, reference stories, archetypes, public exports, catalog, components, fixtures, interaction tests, visual captures, existing documentation and open gaps. Reuse existing compositions and components before creating new ones. Review the five retained `keep/` branches for relevant work without merging indiscriminately.
- [CAN OS](https://github.com/bryanhkelly/can-os): read-only functional and experience reference. Inventory implemented routes, navigation, role workspaces, page variants, dialogs, flows, capabilities and prior visual experiences. Inspect current main and the historical V6.1 baseline cited by Brentwood when useful. Identify obsolete or superseded functionality instead of blindly copying it.
- [Becomuna](https://github.com/bryanhkelly/becomuna): current architectural and integration authority. Inspect main, route registry, navigation, role and capability guards, page modules, canonical OpenAPI/SDK contracts and relevant active work. Map retained capabilities to current integration points; flag missing APIs rather than inventing contracts.

Where sources differ, Brentwood controls visual design, CAN OS establishes retained functional intent, and Becomuna controls current business semantics and integration. Document conflicts and resolutions. Do not recreate Sections or split credit and noncredit into competing systems.

## Step 1 — Discover and reconcile

1. Enumerate actual source routes and story entries. Include nested routes, role-specific experiences, route aliases, capability-gated views, mobile variations, empty/loading/error/denied states, and public/account flows. Do not equate a file, route, story, tab, or dialog with a unique page.
2. Crosswalk every retained CAN OS experience and every relevant Becomuna route against Brentwood stories and exports. Include Brentwood experiences not presently wired into Becomuna. Record omissions, duplication, design gaps, API gaps and deliberate exclusions. Preserve traceability to file paths, story IDs, routes and commit SHAs.
3. Separate true pages from reusable patterns, page states, overlays, and external/public surfaces. Respect the existing public website/partner-brand boundary; inventory those surfaces and classify their ownership instead of silently bringing them into Brentwood.
4. Derive the canonical page identity, audience/role, grouping and hierarchy from actual user journeys and navigation. Shared pages have one canonical identity even if several roles or entry points use them. Prefer one native Class experience with capability-driven variants, including Phase 1 and Phase 2 pilot learners.
5. Identify where a legacy or current implementation is more complete than an existing story. Retain functionality unless a documented architectural decision supersedes it.

## Step 2 — Establish Section 07

Preserve Sections 00–06 and 08–09, existing Storybook tooling, appearance globals, visual language and canonical component catalog. Rename Section 07 from Reference experiences to Product pages. Derive its actual grouping and titles from the reconciled inventory; do not assume the example role groupings discussed earlier are exhaustive or mandatory.

Move or promote appropriate existing story entries into the new organization. Keep generic archetypes in Section 06. Maintain existing tests and capture coverage; update affected story IDs, deep links, capture manifests and documentation in the same coherent change. Do not create placeholder stories that imply a page is implemented. Distinguish reference-only, in-development and verified production pages in the catalog. Existing working stories must not disappear without a recorded replacement or exclusion.

## Step 3 — Design the page factory plan

Classify each page as template-generated, template-assisted, or individually engineered based on its actual interaction and layout requirements, not arbitrary percentages. Reuse the existing archetypes and catalog; identify candidate typed templates and representative implementations. Prefer direct React composition and build-time generation of ordinary typed source, not a new runtime rendering engine, repository, Storybook, styling layer or competing framework. A generated page must have the same quality and export contract as a manually engineered page.

Prioritize the learner Class as a flagship reference, reviewing Brentwood's existing InstructionalMedia and instructional workspace, CAN OS learning experiences, and Becomuna's learner Class and Classroom Connect integration. Include class/instructor details above media, session navigation, live/external meeting, recorded, synchronized classroom, independent and in-person modes as applicable; identify genuine gaps. Keep authorization, synchronization, SDK/API access, evidence and persistence in Becomuna. Do not design separate Phase 1/2 products.

Plan additional flagship pages only after the inventory demonstrates the need. For each template, record the existing component basis, typed data/actions, supported states, representative page, and applicable generated pages. Avoid speculative generic abstractions before proving reuse.

## Required deliverables

- `docs/workstreams/PRODUCT-PAGE-INVENTORY.md`: evidence-backed crosswalk, page grouping, classification, exclusions, gaps, source revisions and decisions.
- `src/page-catalog.json` (or a single documented equivalent machine-readable source): canonical page IDs, titles, Storybook hierarchy, audiences, route/legacy/story references, template and generation class, state coverage, dependency/contract references, implementation status and integration status. Validate unique IDs and route/experience coverage; derive human-readable summaries where practical rather than maintain competing inventories.
- Updated Section 07 organization, Storybook sorting and all affected references/tests/capture configuration.
- `docs/workstreams/PRODUCT-PAGE-IMPLEMENTATION-PLAN.md`: templates, flagship work, generation tooling, workstream ownership, dependencies, page acceptance and subsequent cutover mapping. Record explicit unresolved issues and owners.

## Scope and acceptance gates

Work on `v1/page-consolidation`, keeping main stable. This initial assignment authorizes inventory, planning, and Storybook organization, not bulk new page development, new production exports, or Becomuna cutover. Respect the existing AGENTS.md non-reporting freeze and public export governance. Record intentional freeze changes and reconcile conflicting instructions before subsequent implementation. Preserve analytics ownership and existing package/visual baselines.

The later page implementation phase must promote actual production React components into Brentwood; Storybook and Becomuna must consume the same exports, with typed caller-owned data/actions and no SDK, API clients, application routing, business services or persistence in Brentwood. Retain zero application visual overrides. Generated fixtures are fictional and must not become production data or infer authorization, completion or successful outcomes.

Run relevant catalog validation, Storybook build, interaction and capture regression, package verification, and `npm run check` / `npm run test:storybook` according to AGENTS.md. Record actual commands and results, source and output revisions, story ID changes, unresolved gaps and blockers. Do not claim acceptance solely from inspection. Stop at the inventory and organization acceptance gate; the owner approves the canonical inventory and implementation plan before bulk page construction. Do not modify Becomuna or CAN OS during this phase.
