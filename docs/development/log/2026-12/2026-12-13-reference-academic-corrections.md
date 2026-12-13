# Reference journey 8: academic grade corrections — 2026-12-13

## Baseline

- Continued `REFERENCE-ACCEPTANCE` from `2b7f9563` on `main`, under the owner's direction to patch journey 8 issues and obvious gaps.
- The reference already connected fictional Secondary Academy scores, released grades, registrar adoption, explicit example credit, report cards, transcripts and guardian readback. A released grade could be reopened without a rationale or a way to abandon the correction.
- Compared the academic slice with pinned CAN OS revision `e8a513cded5e3140551f92e2ef464444b49f3324`. That comparison also identified broader SIS behavior that remains outside this correction patch.

## Implemented

- Starting a grade correction now requires a nonempty rationale, trimmed and capped at 2,000 characters. The teacher receives canonical inline validation; the registrar can read the latest rationale.
- **Cancel grade correction** restores the last released scores and released state without changing the official grade, credit award, issued report cards, transcripts or official-grade history.
- While a correction is open, a notice explains that existing issued records remain available. A completed correction creates new report-card and transcript snapshots; earlier versions remain guardian-visible as superseded records.
- Restoration accepts historical reopen events that predate rationale capture and labels them `Recorded before correction rationale was captured` rather than discarding the learner's academic history.

## Verification

- `reference:test`: 183/183 passed, including missing rationale, cancellation and exact score restoration, corrected record snapshots, superseded history, official-grade/credit behavior, round-trip restoration and legacy reopen events.
- `reference:build`: passed with 2,451 modules transformed. Focused ESLint passed for all six inspected source/test files; `git diff --check` and the naming check passed.
- Focused `cross-workspace-learner-journey`: passed in 155 seconds. It covers rationale validation, a cancelled correction with changed scores, reload persistence, a real correction from 80/90 to 90/100, registrar release/adoption/credit, corrected report-card and transcript issuance, guardian readback and preservation of the old versions.
- Full `reference:browser`: passed all 11 journeys in 392 seconds. The run included the intelligence acceptance assertions and Ask integration journey.
- `reference:design`: 0 direct violations and 0 inherited fixture findings. All three Level 0 contract tests passed. The Level 0 report remained 196/196 mapped and 196 unresolved, with 0/69 accepted pages.
- Reviewed `academic-grade-correction.png`, `academic-report-card-corrected.png` and `academic-report-card-corrected-mobile.png`. The corrected guardian record shows revision 2 at 95% with 0.5 example credits earned; the 390 px layout is readable without horizontal overflow.

## Remaining journey 8 source-comparison gaps

- `teacher.gradebook.tsx`: an authorized Class picker/redirect with loading, error, empty and invalid-Class handling is not reproduced by this single-Class correction slice.
- `student.report-card.tsx`: independent report-card and transcript loading, separate failures and retries remain unimplemented.
- `guardian.report-cards.tsx`: authorized-child selection, refresh, scoped errors and empty states remain unimplemented.
- `admissions.transcripts.tsx`: two-character student search, optional issuance purpose, credit-issuer constraints, multiple-issuer blocking and explicit non-graduation semantics remain unimplemented.
- The attendance portion of journey 8 is unchanged. The four SIS catalog rows therefore remain unresolved and `OPEN-GAPS.md` remains at 10 resolved rows. This patch is not Level 0 acceptance or production readiness.

## Integration

- Implementation revision `e402078349fdd61d7fe6c499a05e1b36a25b844c` was pushed directly to `main` and fast-forwarded into the clean LF checkout.
- Clean-checkout component boundaries passed: 1,477 dependency edges, 0 runtime cycles and 0 violations.
- `npm run check` passed documentation (6/6), formatting, naming, foundation checks (237/237), unit/SSR checks (701/701), typecheck, package build and publication lint. ESLint had 0 errors and retained two existing `report-workspace.tsx` hook-dependency warnings. The command stopped at the known `test:size` failure: whole library 208.1/150 kB, Core 51.3/49.5 kB, Patterns 174.5/160 kB and Domain 83.4/68 kB gzip. Button, core controls and Analytics passed; no budget or optimization changed.
- Separate `npm run test:package` passed: 697 public exports, installed SSR/styles/fonts/catalog checks, typed consumer production build, and browser checks at 320 px and 1280 px. Separate Storybook verification passed its build (2,653 modules) and all 171 files / 720 interaction tests.
- GitHub Actions run `49105642720` completed against the implementation revision with an overall failure. Reference application, package consumer checks, Storybook build/tests and all five cross-browser jobs passed; the prior formatting failure is fixed. The performance job failed at the existing `test:size` budgets, which were preserved without optimization or threshold changes.
- Both visual-capture stages and the health measurement succeeded, but screenshot comparison failed: 846 views compared with baseline run `48595057394` (`f9ba4c5`, December 10) reported 700 changed, added or removed views without approval. This correction commit changes no `src` or Storybook fixture files, so the result is retained as accumulated visual-review debt rather than patched or approved here. Dependent visual, consumer and candidate jobs were skipped; `page-review` was also skipped.
- Independent exact-revision review and integration-owner acceptance remain pending. No Level 0 acceptance, production readiness or initiative completion is claimed.
