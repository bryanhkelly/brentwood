import { useState } from "react";
import {
  Button,
  Field,
  Inline,
  Notice,
  Panel,
  Questionnaire,
  Stack,
  StatusBadge,
  Textarea,
  Typography,
  useFormValidation,
} from "@becomuna/brentwood";
import {
  applicableQuestions,
  qualificationComplete,
  qualificationDefinition,
  qualificationReady,
  reviewQualification,
  saveQualification,
  submitQualification,
  type QualificationAnswer,
  type QualificationDraft,
} from "../../src/reference/fixtures/launch-qualification-state";

export function LaunchQualification({
  delivery,
  saved,
  update,
}: {
  delivery: string;
  saved?: QualificationDraft;
  update: (next: QualificationDraft) => void;
}) {
  const [answers, setAnswers] = useState<QualificationDraft["answers"]>(
    saved?.delivery === delivery ? saved.answers : {},
  );
  const [notes, setNotes] = useState(saved?.delivery === delivery ? saved.notes : "");
  const [reviewNote, setReviewNote] = useState("");
  const [review, setReview] = useState(false);
  const reviewCheck = useFormValidation(
    reviewNote.trim()
      ? []
      : [{ id: "qualification-review-note", label: "Qualification review note", message: "Enter a review note." }],
  );
  const questions = applicableQuestions(delivery);
  const next = saveQualification(saved, delivery, answers, notes);
  const dirty = next !== saved;
  const answered = questions.filter((question) => !!answers[question.id]).length;
  const gaps = questions.filter((question) => answers[question.id] === "no" || answers[question.id] === "unknown");
  if (!["physical", "digital", "both"].includes(delivery)) {
    return (
      <Panel title="Site readiness questionnaire">
        <Notice>Save the intended delivery model before starting this assessment.</Notice>
      </Panel>
    );
  }
  return (
    <Panel
      title="Site readiness questionnaire"
      description="Self-reported planning evidence with a separate reviewer decision. This is not a legal or safety certification."
    >
      <Stack gap="relaxed">
        <Inline justify="between">
          <Typography as="p">
            {answered} of {questions.length} applicable questions answered · definition v
            {qualificationDefinition.version}
          </Typography>
          <StatusBadge tone={dirty ? "attention" : saved?.review?.decision === "ready" ? "success" : "neutral"}>
            {dirty
              ? "Unsaved changes"
              : saved?.review?.decision === "ready"
                ? "Review ready"
                : saved?.review
                  ? "Follow-up required"
                  : saved?.submitted
                    ? "Awaiting review"
                    : "Draft"}
          </StatusBadge>
        </Inline>
        <Questionnaire
          title="Readiness responses"
          experience="facility-questionnaire"
          delivery="sections"
          sections={[
            ...qualificationDefinition.groups
              .filter((group) => !(group.physical && delivery === "digital"))
              .map((group) => ({
                id: group.title,
                title: group.title,
                questionIds: [...group.questions.map((question) => question.id)],
              })),
            {
              id: "observations",
              title: "Observations and follow-up",
              questionIds: ["qualification-notes"],
            },
          ]}
          questions={[
            ...questions.map((question) => ({
              id: question.id,
              title: question.label,
              response: {
                kind: "single-choice" as const,
                options: [
                  { id: "yes", label: "Reported ready" },
                  { id: "no", label: "Gap identified" },
                  { id: "unknown", label: "Not yet assessed" },
                ],
              },
            })),
            {
              id: "qualification-notes",
              title: "Qualification observations and follow-up",
              response: { kind: "long-text" as const, rows: 4, maxLength: 2000 },
            },
          ]}
          responses={{ ...answers, "qualification-notes": notes }}
          onResponseChange={(id, value) => {
            const text = typeof value === "string" ? value : "";
            if (id === "qualification-notes") {
              setNotes(text);
              return;
            }
            setAnswers((previous) => {
              const nextAnswers = { ...previous };
              if (text) nextAnswers[id] = text as QualificationAnswer;
              else delete nextAnswers[id];
              return nextAnswers;
            });
          }}
          review={review}
          onReviewChange={setReview}
          submitted={!dirty && !!saved?.submitted}
          showProgress
          dirty={dirty}
          saveState={dirty ? { kind: "ready" } : { kind: "saved" }}
          saveDraftLabel="Save qualification draft"
          onSaveDraft={() => next && update(next)}
          reviewLabel="Review qualification assessment"
          submitLabel="Submit qualification assessment"
          onSubmit={() => {
            if (!dirty && saved && !saved.submitted && qualificationComplete(saved)) update(submitQualification(saved));
          }}
          completion={<Notice tone="success">Qualification assessment submitted for a separate review.</Notice>}
          actions={
            gaps.length > 0 ? (
              <Notice>
                {gaps.length} identified gaps or unassessed requirements. Document follow-up before review.
              </Notice>
            ) : undefined
          }
        />
        {!dirty && saved?.submitted && (
          <Panel
            title="Qualification review"
            description="Record a separate recommendation for the submitted revision. No real authorization is granted."
          >
            <Stack>
              {saved.review ? (
                <Typography as="p">{saved.review.note}</Typography>
              ) : (
                <>
                  <Field
                    label="Qualification review note"
                    required
                    error={reviewCheck.error("qualification-review-note")}
                  >
                    <Textarea
                      id="qualification-review-note"
                      rows={3}
                      maxLength={1000}
                      value={reviewNote}
                      onChange={(event) => setReviewNote(event.target.value)}
                    />
                  </Field>
                  <Inline>
                    <Button
                      disabled={!qualificationReady(saved)}
                      onClick={() => reviewCheck.check() && update(reviewQualification(saved, "ready", reviewNote))}
                    >
                      Record readiness recommendation
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => reviewCheck.check() && update(reviewQualification(saved, "follow-up", reviewNote))}
                    >
                      Request qualification follow-up
                    </Button>
                  </Inline>
                </>
              )}
            </Stack>
          </Panel>
        )}
      </Stack>
    </Panel>
  );
}
