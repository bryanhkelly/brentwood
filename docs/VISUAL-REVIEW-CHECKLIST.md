# Flagship visual review checklist

Purpose: human acceptance by workstream. Do **not** expand the capture matrix only to satisfy this list. Review artifacts from a green CI run of the exact commit under decision (see OPEN-GAPS.md).

Widths: inspect **320** and **1280** for every row; spot-check 390/768/1440 when a defect is suspected. Mark Pass / Fail / Accepted limitation.

## Non-reporting (foundations + experiences)

| # | Artifact stem (`artifacts/foundation-visual-review/`) | What to judge |
| ---: | --- | --- |
| 1 | `collection-{320,1280}.png` | Directory hierarchy, readable status/actions via scroll region, no document overflow |
| 2 | `record-{320,1280}.png` | Record header hierarchy, status/actions, facts |
| 3 | `record-form-{320,1280}.png` | Form layout, primary actions reachable, validation affordances clear |
| 4 | `master-detail-selected-{320,1280}.png` | Selected detail; narrow return control; queue hidden when required |
| 5 | `instructional-{320,1280}.png` | Lesson hierarchy, tabs, next action; editorial surface not a second theme |
| 6 | `assessment-{320,1280}.png` | Prompt/response clarity; confirmation path obvious |
| 7 | `score-matrix-{320,1280}.png` | Named scroll region; blank vs zero readable |
| 8 | `product-shell-{320,1280}.png` | Top bar not cramped; skip-to-content geometry; context readable |
| 9 | `learner-home-{320,1280}.png` | Next learning action first; progress values not clipped |
| 10 | `teacher-command-center-{320,1280}.png` | Staff flagship; session/attendance/review distinct |
| 11 | `program-administrator-{320,1280}.png` | Offering identity/actions reachable without surprise scroll |
| 12 | `confirmation-{320,1280}.png` | Pending save state; dialog hierarchy |

Non-reporting outcome does not lock analytics or the whole system. Record in OPEN-GAPS.md.

## Intelligence / analytics (separate workstream)

Owned by the intelligence agent. Do not treat these as blocked by the non-reporting freeze. Review when that workstream is ready:

| # | Artifact stem | What to judge |
| ---: | --- | --- |
| A1 | `dashboard-{320,1280}.png` | Shell + metrics + charts; print tables available |
| A2 | `analytical-report-{320,1280}.png` | Scope/period, exact values, definitions |
| A3 | `geographic-reporting-{320,1280}.png` | Map supplementary; table owns selection; null ≠ zero |
| A4 | `national-funding-{320,1280}.png` | Institutional funding composition |
| A5 | `impact-document` + `community-impact-report-print.pdf` | Print tables/definitions; filters hidden in print |
| A6 | Curated chart recipes (`grouped-comparison`, `normalized-stacked`, `signed-variance`, `comparative-trend`, `signature-metrics`) | Contract fidelity per ANALYTICS-CONTRACT.md |

## Review record

| Field | Non-reporting | Analytics |
| --- | --- | --- |
| Commit | | |
| CI run / artifact ID | | |
| Reviewer | | |
| Date | | |
| Outcome | | |
| Defects filed | | |
