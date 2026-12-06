# Learner work and records

Source comparison: CAN OS student.assignments, student.report-card, guardian.attendance and admissions.my-credentials; Becomuna learner-work-page and learner-records-page. The new controlled pages use PageFrame, PageHeader, RecordHeader, DirectoryTable, QueryState and existing controls. Separate assignment and released-grade variants; attendance, transcript, report-card and credential records remain independently selected and authorized. Missing status and result stay unspecified; no calculated grades or completion.

| Capability                                           | Source / contract                                                    | Remaining integration                                                      |
| ---------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Assignment title, due date, Class                    | Becomuna class assignments SDK                                       | Aggregate owner-controlled filters and pagination                          |
| Submission state, feedback, exact activity drilldown | CAN OS homework index, Becomuna class workspace                      | Confirm per-assignment projection and navigation                           |
| Released grades                                      | Becomuna GradesPanel                                                 | Map released-only values and feedback                                      |
| Daily attendance, correction                         | Becomuna daily-attendance                                            | Authorized represented person, partial window and supplied counts          |
| Issued transcript                                    | Becomuna academic-transcripts                                        | Typed snapshot detail, correction and separately authorized download       |
| Report cards, credentials                            | CAN OS record and release routes; separate Becomuna route candidates | Confirm current SDK projections and detail/download authorization          |
| Guardian excuses and secure attachments              | CAN OS guardian attendance                                           | Separate action/detail workflow; not implemented by these collection pages |

Stories use fictional rows and local interaction; no API or authorization logic added. Detail drawers demonstrate navigation only; they are not official document viewers. Source and visual acceptance remain pending. Added capture cases; CI must verify actual component screenshots and package budgets. No Becomuna changes.
