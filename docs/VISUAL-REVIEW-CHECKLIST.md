# Flagship visual review checklist

Purpose: human acceptance by workstream. Do **not** expand the capture matrix only to satisfy this list. Review artifacts from a green CI run of the exact commit under decision (see OPEN-GAPS.md).

Widths: inspect **320** and **1280** for every row; spot-check 390/768/1440 when a defect is suspected. Mark Pass / Fail / Accepted limitation.

## Non-reporting (foundations + experiences)

|   # | Artifact stem (`artifacts/foundation-visual-review/`) | What to judge                                                                        |
| --: | ----------------------------------------------------- | ------------------------------------------------------------------------------------ |
|   1 | `collection-{320,1280}.png`                           | Directory hierarchy, readable status/actions via scroll region, no document overflow |
|   2 | `record-{320,1280}.png`                               | Record header hierarchy, status/actions, facts                                       |
|   3 | `record-form-{320,1280}.png`                          | Form layout, primary actions reachable, validation affordances clear                 |
|   4 | `master-detail-selected-{320,1280}.png`               | Selected detail; narrow return control; queue hidden when required                   |
|   5 | `instructional-{320,1280}.png`                        | Lesson hierarchy, tabs, next action; editorial surface not a second theme            |
|   6 | `assessment-{320,1280}.png`                           | Prompt/response clarity; confirmation path obvious                                   |
|   7 | `score-matrix-{320,1280}.png`                         | Named scroll region; blank vs zero readable                                          |
|   8 | `product-shell-{320,1280}.png`                        | Top bar not cramped; skip-to-content geometry; context readable                      |
|   9 | `learner-home-{320,1280}.png`                         | Next learning action first; progress values not clipped                              |
|  10 | `teacher-command-center-{320,1280}.png`               | Staff flagship; session/attendance/review distinct                                   |
|  11 | `program-administrator-{320,1280}.png`                | Offering identity/actions reachable without surprise scroll                          |
|  12 | `confirmation-{320,1280}.png`                         | Pending save state; dialog hierarchy                                                 |
|  13 | `account-lifecycle-{320,1280}.png`                    | Sign-in is distinct from recovery and session restoration                            |
|  14 | `professional-services-{320,1280}.png`                | Stage navigation does not imply a mutated service status                             |
|  15 | `platform-administration-{320,1280}.png`              | Role grant, scope and history are readable                                           |
|  16 | `campaign-operations-{320,1280}.png`                  | Schedule, message, sender and audience are visible                                   |
|  17 | `operational-reporting-{320,1280}.png`                | Scope, measures, chart and evidence read as one report                               |

Non-reporting outcome does not lock analytics or the whole system. Record in OPEN-GAPS.md.

## Intelligence / analytics (separate workstream)

Owned by the intelligence agent. Do not treat these as blocked by the non-reporting freeze. Review when that workstream is ready:

|   # | Artifact stem                                                                                                                   | What to judge                                        |
| --: | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
|  A1 | `dashboard-{320,1280}.png`                                                                                                      | Shell + metrics + charts; print tables available     |
|  A2 | `analytical-report-{320,1280}.png`                                                                                              | Scope/period, exact values, definitions              |
|  A3 | `geographic-reporting-{320,1280}.png`                                                                                           | Map supplementary; table owns selection; null ≠ zero |
|  A4 | `national-funding-{320,1280}.png`                                                                                               | Institutional funding composition                    |
|  A5 | `impact-document` + `community-impact-report-print.pdf`                                                                         | Print tables/definitions; filters hidden in print    |
|  A6 | Curated chart recipes (`grouped-comparison`, `normalized-stacked`, `signed-variance`, `comparative-trend`, `signature-metrics`) | Contract fidelity per ANALYTICS-CONTRACT.md          |

## Review record

| Field                | Non-reporting                                                                                                                                                                                                                                                                | Analytics                                                                                                                                                                                          |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Commit               | This acceptance revision. GitHub Actions on the same commit is the recorded run. Prior pin `40124b39` is historical.                                                                                                                                                         | Same capture matrix and browser suite as the non-reporting column                                                                                                                                  |
| CI run / artifact ID | Pending the green `verify` job for this commit                                                                                                                                                                                                                               | Same job; no separate analytics workflow                                                                                                                                                           |
| Reviewer             | Assistant visual review; owner signoff pending                                                                                                                                                                                                                               | Assistant behavior and capture review; owner acceptance pending                                                                                                                                    |
| Date                 | 2026-12-03 PT                                                                                                                                                                                                                                                                | 2026-12-03 PT                                                                                                                                                                                      |
| Outcome              | Recommended pass with limitations; not owner approval                                                                                                                                                                                                                        | Recommended pass with limitations; not owner approval                                                                                                                                              |
| Defects filed        | Narrow tables may scroll horizontally inside the named region. Closed campaign sender select truncates the long address at 320; the eligibility projection shows the full sender. Compact identity remains provisional. Help popover at 320/390 is kept inside the viewport. | Narrow geographic legend wraps at 320; the table remains the source of exact values and selection. Executive, analytical, funding and impact captures show measures, exact values and definitions. |

### Non-reporting inspection evidence

All 12 named states were inspected at 320 and 1280 from green 4866a469 (artifact 15672808032), then compared pixel-for-pixel against green 40124b39 (artifact 15673807957). All 24 RGB images are identical. The latest manifest records 260 captures with zero reported runtime/capture errors and zero document overflow.

| Artifact               | Review recommendation                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| collection             | Pass with limitation: mobile status/action columns require named internal scrolling            |
| record                 | Pass                                                                                           |
| record-form            | Pass                                                                                           |
| master-detail-selected | Pass                                                                                           |
| instructional          | Pass                                                                                           |
| assessment             | Pass                                                                                           |
| score-matrix           | Pass with limitation: mobile matrix needs horizontal scroll; zero/blank distinct in full table |
| product-shell          | Pass; capture shows intentional skip-focus outline                                             |
| learner-home           | Pass                                                                                           |
| teacher-command-center | Pass                                                                                           |
| program-administrator  | Pass with limitation: identity/edit visible; other columns require horizontal scroll           |
| confirmation           | Pass; pending controls and dialog hierarchy visible                                            |

Current integration pin `8b21149` (run 47020396964, verification artifact 15679320807) is historical. This acceptance pass re-captured the flagship matrix, including operational account, services, administration, campaign and reporting states, and the analytics rows A1–A6. Local capture reported no document overflow. Help at 320/390 had been clipped by an unclamped popover; placement now stays in the viewport and off the associated field when that fit exists. Operational reporting capture waits until the chart geometry is rendered. Owner signoff is still pending.

The assistant inspection does not certify native zoom, screen reader usability, or owner visual approval. No change to the analytics review column.

## Consolidation follow-up

The PR #4 evidence artifact (`15701397883`, run `47070411335`, source `46a1c88`) was sampled at 320 and 1280px across semantic colors, contextual help, learner home, operational reporting, national executive dashboard, geographic reporting, national funding and community impact (16 renders). The 320px geographic reporting control collapsed to approximately 26px and wrapped its label and description character by character. Replace the competing flex controls with the canonical responsive Grid and verify both selects retain at least 180px width and stack at 320/390px in the existing capture suite. Fresh exact-commit captures are required; this inspection is not blanket approval of the 345 images, cross-browser acceptance, assistive-technology certification or owner signoff. Keep the intelligence workstream and stable release open.

## December 4 merged-candidate review

- Source: `ff793e563b20f8a106931a65235c96393cfc96d0`, green run 47348366244; evidence artifact 15849781150. 360/360 browser tests, 460/460 captured, zero reported overflow/errors.
- Reviewed all 17 named flagship compositions above at 320 and 1280 (34 renders), including operational reporting only for shared page composition, not analytics contract acceptance.
- Reviewed 12 new/changed states at both widths (24 renders): workspace-search, link-sharing, facilitated-learning, text-annotations, import-review, recipient-selection, artifact-workflow-preview, rich-content, file-management, image-assets, dashboard-actions, education-records. These 24 PR renders are pixel-identical to the corresponding merged-main images.
- Recommendation: pass the sampled layout and visual composition with existing limitations. Narrow directory, score, offering, import-preview and administrative tables use their own scroll region; campaign sender native select truncates long labels at 320, but projection shows full sender. Workspace search placeholder can truncate at 320; accessible input name remains present. UserFlowMap stages stack; text editor controls wrap; classroom fallback and permission states remain explicit. No new blocking layout defect observed in the sampled images.
- Automated accessibility results: 360 axe reports, zero reported violations; 56 incomplete/manual-review rule results (54 color-contrast, 2 aria-prohibited-attr). Both ARIA results identify the same ToastRegion named generic div in platform-administration and campaign-operations interactive stories. Correct the owning component using a semantic group and preserve individual status/alert announcements; require fresh verification. Color-contrast incompletes are unresolved manual checks, not passes or 54 confirmed defects.
- This is an assistant review of 58 renders, not inspection of every 460 capture, cross-browser/touch or assistive-technology certification, owner approval, or analytics acceptance. Actual folder picker, crop drag, native zoom, keyboard and screen-reader checks remain bounded follow-up. Do not expand component scope to close the review.

## Owner acceptance decision — December 4, 2026

The owner explicitly directed that both previously outstanding **manual accessibility review** and **owner visual approval** be considered complete. Record both non-reporting acceptance gates as closed for the reviewed `ff793e5` candidate and the limited toast semantic correction pending its own verification. Accept the documented visual limitations for this milestone. This decision is an owner acceptance of the gate, not a claim that the assistant performed additional manual color-contrast, native zoom, screen reader, or touch tests, or that WCAG conformance has been certified. Preserve the observed evidence and incomplete automated checks above. Confirmed defects remain subject to correction and regression testing. No change to separate analytics acceptance, explicit product identity decision, actual rebuilt-app integration, or stable release authorization.

## Pixel-diff gate on main

Every push to main compares all foundation screenshots with the last push to main whose verify job passed (`scripts/download-visual-baseline.sh`, `npm run review:compare`). A view that changed beyond tolerance (more than 0.1% of pixels by more than 16 per channel, or a size change), was added or was removed fails verify unless [approved-visual-changes.json](../scripts/baselines/approved-visual-changes.json) holds a reviewed approval for that baseline run. The verify job summary and the `visual-diff.md` evidence list every changed view and its approval.

To approve an intended change:

1. Push the change. Verify fails and names the baseline run and every changed view.
2. A reviewer who is not the author compares the baseline and candidate screenshots from both runs' `verification-evidence` artifacts and judges them against the rows above.
3. Add an approval naming the baseline run, the views (file names; `*` matches any characters but may not match everything), the reason, the reviewer and the exact commit SHA reviewed, then push. Re-run verify on that commit. `scripts/visual-ledger.mjs` rejects an incomplete or over-broad entry, both in `test:foundations` and in the gate.

```json
{
  "baselineRun": 48555911992,
  "views": ["product-shell-*"],
  "reason": "Account wraps to its own row at 390px",
  "approvedBy": "reviewer",
  "revision": "6b6c4b2a"
}
```

An approval applies only while that run is the baseline, so it lapses once a newer push passes and needs no cleanup beyond pruning. Missing baseline evidence fails and is never approved. Pull requests keep the `visual-ok-<head SHA>` label.

Elements marked `data-visual-volatile` (such as the build revision on the welcome page) are masked in every capture, because they change on every commit by design.

`knownUnstable` in the same ledger lists views proven to render differently between identical runs, with the owner and evidence. They are still compared and reported in every run, but an in-place pixel change does not block until the owner fixes the cause; size changes and missing views still fail. The owner, not the author of the change, adds an entry, only with reproduction evidence and exact screenshot names (no wildcards), and the fix removes it. Unexpected differences are never accepted automatically.
