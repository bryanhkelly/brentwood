# Instructional Class workspace and official records

CAN OS teacher.gradebook, staff.attendance, canonical.assessment-reviews and the native Class route remain functional references. Becomuna main staff-class-workspace-page, attendance-page and assessment-scoring-page supply current SDK integration contracts. Reused ClassAdministrationPage for the native Class header, roster and schedule; reused existing attendance and score matrices. No parallel Class model.

| View                              | Current API / projection                                       | Remaining integration                                          |
| --------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------- |
| Roster, schedule, curriculum      | Class roster, schedule, curriculum                             | Map authorized names and Class context                         |
| Assignments and submission review | Class assignments and submissions                              | Exact revision selection and review commands                   |
| Gradebook                         | Class gradebook                                                | Owner-controlled edit, release and correction states           |
| Session attendance                | Session participant attendance                                 | Owner-controlled records, options, evidence and persistence    |
| Official daily attendance         | Daily attendance read and command                              | Display name projection, presence evidence and correction form |
| Scoring                           | Scoring assignment responses, response scores, attempt results | Exact revision, authorized key, score/finalize commands        |

The facilitator story omits scoring and submission tabs; the caller, not a visual role, supplies permissions. Storybook local commands demonstrate interactions only. Official daily attendance correction opens a workflow; it does not persist or fabricate evidence. Independent assessment publication review, facilitator delivery and classroom display remain distinct. Visual and package acceptance pending.
