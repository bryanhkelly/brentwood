# Questionnaire

QUESTIONNAIRE implementation. Status: candidate, not closed. Independent visual/API review and integration-owner acceptance remain required against the exact integrated revision.

Source revision: `3e66f5bec5ceafc02210439c5595553dca018e08`. Implementation revision: recorded in the docs-only verification follow-up.

## Canonical architecture

- `QuestionResponseField` owns 21 response kinds: short, long and rich text; single and multiple choice; true/false; numeric, rating and Likert scales; date, time and date/time; file and media responses; image choice; matrix, ranking, matching and ordering; fill-in-the-blank; and composite responses.
- `Questionnaire` owns controlled responses, errors, visibility, drafts/resume, review flags, review/submission, progress and async states. Delivery is independent of experience: `single-page`, `sections`, `one-question`, or `contextual` for intake, registration, application, survey, evaluation, assessment, or examination.
- Assessment facts, timers, accommodations, result release and explanations remain explicit caller-owned data. Submission does not infer a score, mastery, credit or completion.
- `QuestionnaireAuthoring` owns authoring presentation and controlled question/section edits, provenance, reuse, readiness and participant preview. Rich-text authoring and its participant renderer remain deferred/lazy.
- `InstructionalKnowledgeCheck` composes the existing media surface with inline or overlay checkpoints. Manual and externally supplied timecodes, interruption, submission-gated explanations and resumption are controlled by the caller; it adds no second playback engine or persistence.

## Removed and migrated

- Removed `AssessmentOption`, `AssessmentQuestion`, `AssessmentResponse` and `AssessmentResponseField` without aliases. `QuestionDefinition` and `QuestionResponseValue` replace their data shapes.
- Migrated facilitated learning, Conversation Studio, participation pages, classroom fixtures/stories, education-record stories, the assessment archetype and its reference workflow, reference classroom connection, reference application assembly, ecosystem learning and launch qualification.
- Reference assessment authoring now uses `QuestionnaireAuthoring`; publication still requires exactly one long-text item for that fixed administration. Preview responses are local and do not create an assessment response.
- Recorded class delivery accepts `InstructionalKnowledgeCheck` configuration while retaining the existing player, focus mode and mini-player. The reference lesson exercises a real controlled manual checkpoint and resumes the same recording.

## Enforcement

- `scripts/questionnaire-boundaries.mjs` rejects the four retired symbols, competing response/delivery engines and removal of canonical delegation from known consumers.
- `tests/questionnaire-boundaries.test.mjs` covers retired contracts, competing engines and delegation. The check runs through `check-component-boundaries` and `test:foundations`.
- Public exports, catalog classification, component guidance and public API freezes name the canonical components. `.changeset/canonical-questionnaire.md` records the breaking migration.

## Evidence and verification

- Full Storybook passed 170 files and 715 tests on the integrated source. Focused coverage includes all response families, validation/focus, drafts, conditional visibility, review/submission, sectioned examination, one-question flags, authoring/reuse/preview, survey authoring, manual/external checkpoints and overlay delivery.
- `artifacts/questionnaire-review/results.json` records 15 rendered views with zero runtime errors or horizontal overflow, applied dark/RTL globals, a 320 px narrow container and a visible 2 px keyboard outline. These captures are evidence for independent review, not visual approval.
- Library typecheck and build passed with 700 named public exports. Publishing checks passed, and the installed package consumer passed SSR, typed production bundling and 320/1280 px browser interaction checks.
- Foundation checks passed 216/216; unit/SSR checks passed 693/693. Naming checks passed. Lint had zero errors and retained two pre-existing React Hook warnings in analytics-owned `report-workspace.tsx`.
- Reference TypeScript/Vite build, the 1,451-edge component-boundary check (zero cycles/violations), 164 reference tests and reference design check (zero direct or inherited findings) passed. Deferred authoring emitted as a separate chunk.
- All 10 complete reference browser journeys passed on the final integrated source, including cross-workspace learning, page patterns, entity headers and intelligence acceptance. Browser evidence is stored under `artifacts/reference-application/` (not committed); the preview listener was confirmed stopped.
- `npx prettier --check . --end-of-line auto` passed. Standard `npm run check` passed documentation and lint, then stopped at `format:check`: with `core.autocrlf=true`, standard Prettier reported 956 files in this CRLF checkout. Later stages were run separately with their actual results recorded here; no mass reformat or budget change was made.
- The integrated foundation audit has six pre-existing QUESTIONNAIRE-family routes in other owned compositions. This slice introduces no new questionnaire foundation-routing findings; those routes remain independently owned and do not constitute acceptance.

## Open

- Independent visual and public API review; integration-owner acceptance. The coordinator retains QUESTIONNAIRE as queued; this log does not accept or retire the intake.
- Unchanged size budgets still fail: whole library 207.4/150 kB, core 50.6/49.5 kB, patterns 173.6/160 kB and domain 82.5/68 kB gzip. Button 14.6/16 kB, core controls 25.4/28 kB and analytics 61.5/63 kB pass; analytics has less than 5% headroom. No budget was relaxed.
