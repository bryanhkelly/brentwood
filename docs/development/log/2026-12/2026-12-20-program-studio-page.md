# December 20, 2026 — Program Studio page

The product owner assigned Becomuna's program configuration Phase 1: a program's audience, credentials and blueprints, set up in a Program Studio of its own and linked from Launch Studio. Brentwood had no page for it, so this adds one with the first three steps.

## Meaningful changes

- `ProgramStudioPage` ([source](../../../../src/components/workspace/program-studio-page.tsx)) is a program's guided setup, one step at a time:
  - step progress the host supplies, with later steps listed as upcoming;
  - **Start from**: a blank program or one of the host's blueprints, as radio cards, with the program's name and description; an existing program shows the starting point it was built from;
  - **Who it's for**: children and teens, adults or both; grade or age bands for minors and adult bands, each with its ages; an optional custom age range; when age is measured, with a cutoff date asked for only when chosen; family participation; and whether age exceptions may be approved;
  - **What learners earn**: whether the program awards credit and whether it awards a certificate, which kinds, and the details each kind needs (who awards it, unit and units, contact hours, certifying body, exam, completion rule), with messages on the credential's own fields. Answering no removes that outcome's credentials, and credentials that need credit (a diploma) are offered only with credit;
  - blueprint rules: a suggested answer is marked "Suggested by …"; a fixed answer is disabled and marked "Set by …; it can't be changed here"; a step a blueprint answered completely opens as a summary, kept or changed;
  - a read-only notice instead of the form, such as for a published version, and loading and load-failure states.
- The [page catalog](../../../product/page-catalog.json) gains `administration.program-studio` at `/programs/new` and `/programs/:programId/studio`, contextual to `administration.programs`.
- The reference application routes `/programs/new` to it with browser-local fictional data and Becomuna's band and credential catalogs.
- The freeze list, component guidance family and usage registry name `ProgramStudioPage` and its types.
- The [foundation routing record](../../FOUNDATION-ROUTING.md) counts two more routed ENFORCEMENT findings: the props spreads into `ProgramStudioPage` in its fixture and reference route, the same pattern as Launch Studio's.

## Verification

- Typecheck, lint, format, docs check and tests, page contracts, naming, foundations, unit tests, build, `test:publish`, `test:package` and `reference:test` pass. `test:size` fails the same budgets it fails on main.
- Seven new stories pass: Interactive (blank or blueprint start, a required name, blueprint suggestions, the cutoff date, then credit with no kind chosen), Outcomes (credential details and their messages, a diploma only with credit, removing credit), AnsweredByBlueprint, LockedFields, Published, Loading and LoadFailed.

## Limitations

- Steps four onward (rules, calendar, admission, pricing, website, review, publish) are listed but not built; later phases add them.
- Age exceptions are a yes or no here; approving one is a separate site administration task not yet designed.
- Credential issuers are typed names; choosing an issuing organization from the network is later work.
- Independent review of the rendered page is still needed.
