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

- Exact-revision integration checks, independent review, integration-owner acceptance and Actions results remain pending.
