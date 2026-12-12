---
"@becomuna/brentwood": minor
---

Unify questionnaire participation, response interaction, authoring, and instructional checkpoints.

#### Added

- `QuestionResponseField` and `QuestionResponseSummary` provide the canonical controlled response and review contracts for text, rich text, choices, scales, dates, files, media, matrices, ranking, matching, ordering, blanks, and composite responses.
- `Questionnaire` separates experience type from single-page, section-based, one-question, and contextual delivery. Drafts, attempts, validation decisions, scoring, result release, and persistence remain application-owned.
- `QuestionnaireAuthoring` adds deferred three-region authoring, question-bank and preview slots, provenance, answer keys, evaluation criteria, and caller-owned conditional/assessment configuration.
- `InstructionalKnowledgeCheck` connects canonical questionnaires to instructional media using manually authored or externally supplied timecodes.

#### Removed

- `AssessmentOption`, `AssessmentQuestion`, `AssessmentResponse`, and `AssessmentResponseField` are removed without aliases. Migrate their response shapes to `QuestionDefinition` and `QuestionResponseValue`, and render with `QuestionResponseField` or `Questionnaire`.

#### Migration

- Replace `{ prompt, description, kind }` with `{ title, instructions, response }`.
- Map `single` to `single-choice`, `multiple` to `multiple-choice`, `text` to `long-text`, and `nps` to `rating` with its existing scale.
- Replace `onChange` with `onValueChange`; disabled, read-only, and invalid state belongs to the question and field contracts.
- Supply answer keys, explanations, feedback, scores, and results only when the application authorizes the participant to see them.
