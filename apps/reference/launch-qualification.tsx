import { useState } from "react";
import {
  Button,
  Field,
  Grid,
  Inline,
  Notice,
  Panel,
  Select,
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
        {qualificationDefinition.groups
          .filter((group) => !(group.physical && delivery === "digital"))
          .map((group) => (
            <Panel key={group.title} title={group.title}>
              <Grid columns={2}>
                {group.questions.map((question) => (
                  <Field key={question.id} label={question.label}>
                    <Select
                      value={answers[question.id] ?? ""}
                      onChange={(event) => {
                        const value = event.target.value;
                        setAnswers((previous) => {
                          const nextAnswers = { ...previous };
                          if (value) nextAnswers[question.id] = value as QualificationAnswer;
                          else delete nextAnswers[question.id];
                          return nextAnswers;
                        });
                      }}
                    >
                      <option value="">Select an answer</option>
                      <option value="yes">Reported ready</option>
                      <option value="no">Gap identified</option>
                      <option value="unknown">Not yet assessed</option>
                    </Select>
                  </Field>
                ))}
              </Grid>
            </Panel>
          ))}
        {gaps.length > 0 && (
          <Notice>{gaps.length} identified gaps or unassessed requirements. Document follow-up before review.</Notice>
        )}
        <Field label="Qualification observations and follow-up">
          <Textarea rows={4} maxLength={2000} value={notes} onChange={(event) => setNotes(event.target.value)} />
        </Field>
        <Inline>
          <Button disabled={!dirty || !next} onClick={() => next && update(next)}>
            Save qualification draft
          </Button>
          <Button
            variant="outline"
            disabled={dirty || !saved || saved.submitted || !qualificationComplete(saved)}
            onClick={() => saved && update(submitQualification(saved))}
          >
            Submit qualification assessment
          </Button>
        </Inline>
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
