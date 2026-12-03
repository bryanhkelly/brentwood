# Flagship visual review checklist

Purpose: human acceptance of the foundation candidate. Do **not** expand the capture matrix to satisfy this list. Review the artifacts from a green CI run of the exact commit under decision (see OPEN-GAPS.md).

Widths: inspect **320** and **1280** for every row; spot-check 390/768/1440 when a defect is suspected. Mark Pass / Fail / Accepted limitation.

| # | Artifact stem (`artifacts/foundation-visual-review/`) | What to judge |
| ---: | --- | --- |
| 1 | `collection-{320,1280}.png` | Directory hierarchy, readable status/actions via scroll region, no document overflow |
| 2 | `record-{320,1280}.png` | Record header hierarchy, status/actions, facts; focus target not decorative |
| 3 | `dashboard-{320,1280}.png` | Shell + metrics + charts; print tables still available in capture checks |
| 4 | `record-form-{320,1280}.png` | Form layout, primary actions reachable, validation affordances clear |
| 5 | `master-detail-selected-{320,1280}.png` | Selected detail; narrow return control; queue hidden when required |
| 6 | `instructional-{320,1280}.png` | Lesson hierarchy, tabs, next action; editorial surface not a second theme |
| 7 | `assessment-{320,1280}.png` | Prompt/response clarity; confirmation path obvious |
| 8 | `score-matrix-{320,1280}.png` | Named scroll region; blank vs zero readable; frozen identity when applicable |
| 9 | `product-shell-{320,1280}.png` | Top bar not cramped; skip-to-content geometry; context readable |
| 10 | `learner-home-{320,1280}.png` | Next learning action first; progress values not clipped |
| 11 | `teacher-command-center-{320,1280}.png` | Staff flagship; session/attendance/review distinct |
| 12 | `impact-document` + `community-impact-report-print.pdf` | Print tables/definitions; filters hidden in print; label/value not split awkwardly |

## Review record

| Field | Value |
| --- | --- |
| Commit | |
| CI run / artifact ID | |
| Reviewer | |
| Date | |
| Outcome | Pass / Fail / Pass with accepted limitations |
| Defects filed | |

Outcome does not tag a release by itself. Record the lock decision in OPEN-GAPS.md.
