import { useState, type ReactNode } from "react";
import {
  ActionFooter,
  Button,
  Field,
  Grid,
  Inline,
  Input,
  Notice,
  Panel,
  RecordFacts,
  RecordLayout,
  RubricScoreFields,
  Select,
  Stack,
  Textarea,
  Typography,
} from "@becomuna/brentwood";
import { DraftFeedback, type DraftAccess } from "./work-draft-feedback";
import {
  assignmentRubric,
  assignmentStatus,
  assignmentSubmission,
  finalizeAssignmentGrade,
  publishAssignment,
  releaseAssignmentGrade,
  releasedGrade,
  requestAssignmentRevision,
  rubricTotal,
  saveAssignmentDraft,
  submissionAttempt,
  submitAssignment,
  validPoints,
  type AssignmentRecord,
} from "./assignment-state";
import type { Persona } from "./persona";

export function AssignmentAuthor({
  records,
  record,
  onSave,
  drafts,
}: {
  records: AssignmentRecord[];
  record?: AssignmentRecord;
  onSave: (records: AssignmentRecord[], clearDraft?: string) => void;
  drafts: DraftAccess;
}) {
  const draftKey = "teaching:assignment-author:" + (record ? record.id + ":" + record.revision : "new");
  const fields = drafts.values[draftKey] ?? {};
  const title = fields.title ?? record?.title ?? "";
  const instructions = fields.instructions ?? record?.instructions ?? "";
  const dueDate = fields.dueDate ?? record?.dueDate ?? "";
  const max = fields.max ?? String(record?.max ?? 20);
  const rubric = fields.rubric ?? record?.rubric ?? "points";
  const valid = !!title.trim() && !!instructions.trim() && !!max.trim() && Number(max) >= 0 && Number(max) <= 10000;
  return (
    <Panel title={record ? "Edit draft assignment" : "Create assignment"}>
      <Stack>
        <Field label="Assignment title" required>
          <Input
            maxLength={200}
            value={title}
            onChange={(event) => drafts.write(draftKey, { title: event.target.value })}
          />
        </Field>
        <Field label="Instructions" required>
          <Textarea
            maxLength={12000}
            value={instructions}
            onChange={(event) => drafts.write(draftKey, { instructions: event.target.value })}
          />
        </Field>
        <Field label="Due date">
          <Input
            type="date"
            value={dueDate}
            onChange={(event) => drafts.write(draftKey, { dueDate: event.target.value })}
          />
        </Field>
        <Field label="Maximum points" required>
          <Input
            type="number"
            min={0}
            max={10000}
            value={max}
            onChange={(event) => drafts.write(draftKey, { max: event.target.value })}
          />
        </Field>
        <Field label="Evaluation method">
          <Select value={rubric} onChange={(event) => drafts.write(draftKey, { rubric: event.target.value })}>
            <option value="points">Points only</option>
            <option value="evidence-v1">Evidence and reasoning rubric · v1</option>
          </Select>
        </Field>
        {rubric === "evidence-v1" && <Notice>Evidence 60%, reasoning 40%. Publication pins this rubric.</Notice>}
        <DraftFeedback drafts={drafts} draftKey={draftKey} />
        <Button
          disabled={!valid}
          onClick={() => {
            const next = saveAssignmentDraft(
              records,
              {
                title,
                instructions,
                dueDate,
                max: Number(max),
                ...(rubric === "evidence-v1" ? { rubric: "evidence-v1" } : {}),
              },
              record?.id,
              record?.revision,
            );
            if (next !== records) onSave(next, draftKey);
          }}
        >
          Save assignment draft
        </Button>
      </Stack>
    </Panel>
  );
}

export function AssignmentDetail({
  record,
  records,
  persona,
  update,
  drafts,
  learners,
  initialLearner,
  sourceMaterials,
}: {
  record: AssignmentRecord;
  records: AssignmentRecord[];
  persona: Persona;
  update: (records: AssignmentRecord[], clearDraft?: string) => void;
  drafts: DraftAccess;
  learners: readonly { id: string; label: string }[];
  initialLearner?: string;
  sourceMaterials?: ReactNode;
}) {
  const staff = persona === "teaching";
  const [selectedLearner, setSelectedLearner] = useState(
    initialLearner && learners.some((learner) => learner.id === initialLearner) ? initialLearner : "alex",
  );
  const learnerId = staff ? selectedLearner : "alex";
  const learnerName = learners.find((learner) => learner.id === learnerId)?.label ?? "Alex Morgan";
  const learnerIds = learners.map((learner) => learner.id);
  const learnerIndex = learnerIds.indexOf(learnerId);
  const submission = assignmentSubmission(record, learnerId);
  const attempt = submissionAttempt(submission);
  const responseKey =
    "dashboard:assignment-response:" +
    record.id +
    ":" +
    record.revision +
    (submission.revisionRequest ? ":attempt-" + (attempt + 1) : "");
  const response = drafts.values[responseKey]?.response ?? "";
  const head = submission.grades.at(-1);
  const result = releasedGrade(record, learnerId);
  const gradeKey =
    "teaching:assignment-grade:" +
    record.id +
    ":" +
    (learnerId === "alex" ? "" : learnerId + ":") +
    (attempt === 1 ? "" : "attempt-" + attempt + ":") +
    (head?.revision ?? 0);
  const gradeFields = drafts.values[gradeKey] ?? {};
  const criteria = assignmentRubric(record);
  const criterionValues = Object.fromEntries(
    criteria.map((criterion) => [criterion.id, gradeFields[criterion.id] ?? head?.rubricScores?.[criterion.id] ?? ""]),
  );
  const total = rubricTotal(record, criterionValues);
  const points = criteria.length ? (total === null ? "" : String(total)) : (gradeFields.points ?? head?.points ?? "");
  const criterionErrors = Object.fromEntries(
    criteria
      .filter(
        (criterion) =>
          criterionValues[criterion.id] && !validPoints(criterionValues[criterion.id]!, criterion.maxPoints),
      )
      .map((criterion) => [criterion.id, "Enter a valid score within the criterion maximum."]),
  );
  const feedback = gradeFields.feedback ?? head?.feedback ?? "";
  const reason = gradeFields.reason ?? "";
  const revisionKey = "teaching:assignment-revision:" + record.id + ":" + learnerId + ":" + attempt;
  const revisionReason = drafts.values[revisionKey]?.reason ?? "";
  const feedbackTemplates = [
    "Strong use of supporting evidence.",
    "Explain how the evidence supports your conclusion.",
    "Compare the evidence with an independent source.",
  ];
  return (
    <Stack gap="relaxed">
      <RecordLayout
        header={null}
        main={
          <Panel title="Assignment instructions">
            <Stack>
              <Typography>{record.instructions}</Typography>
              <RecordFacts
                items={[
                  { label: "Status", value: assignmentStatus(record, staff, learnerId) },
                  { label: "Maximum points", value: String(record.max) },
                  ...(record.rubric ? [{ label: "Rubric", value: "Evidence and reasoning · v1" }] : []),
                  {
                    label: "Due date",
                    value: record.dueDate ? record.dueDate + " · 5:00 PM Pacific" : "No deadline recorded",
                  },
                  ...(staff ? [{ label: "Revision", value: String(record.revision) }] : []),
                ]}
              />
              {staff && record.state === "draft" && (
                <>
                  <Notice>Publication makes the saved revision available to enrolled learners in this class.</Notice>
                  <Button onClick={() => update(publishAssignment(records, record.id, record.revision))}>
                    Publish assignment
                  </Button>
                </>
              )}
            </Stack>
          </Panel>
        }
        railLabel="Assignment resources and rubric"
        rail={
          sourceMaterials || criteria.length ? (
            <Stack>
              {sourceMaterials}
              {!!criteria.length && (
                <Panel title="Rubric">
                  <Stack>
                    {criteria.map((criterion) => (
                      <Stack key={criterion.id} gap="compact">
                        <Inline justify="between" align="start">
                          <Typography weight="strong">{criterion.label}</Typography>
                          <Typography>{criterion.maxPoints} points</Typography>
                        </Inline>
                        <Typography as="p" variant="caption" tone="muted">
                          {criterion.description}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Panel>
              )}
            </Stack>
          ) : undefined
        }
      />
      {staff && record.state === "draft" && (
        <AssignmentAuthor key={record.revision} record={record} records={records} onSave={update} drafts={drafts} />
      )}
      {staff && record.state === "published" && (
        <Panel title="Review submissions">
          <Stack>
            <RecordFacts
              items={[
                { label: "Enrolled learners", value: String(learners.length) },
                {
                  label: "Submitted",
                  value: String(learners.filter((learner) => assignmentSubmission(record, learner.id).response).length),
                },
                {
                  label: "Released results",
                  value: String(learners.filter((learner) => releasedGrade(record, learner.id)).length),
                },
              ]}
            />
            <Field label="Review learner">
              <Select value={learnerId} onChange={(event) => setSelectedLearner(event.target.value)}>
                {learners.map((learner) => (
                  <option key={learner.id} value={learner.id}>
                    {learner.label + " · " + assignmentStatus(record, true, learner.id)}
                  </option>
                ))}
              </Select>
            </Field>
            <Inline justify="between">
              <Button
                variant="outline"
                disabled={learnerIndex <= 0}
                onClick={() => setSelectedLearner(learnerIds[learnerIndex - 1]!)}
              >
                Previous learner
              </Button>
              <Typography as="p" tone="muted">
                {learnerIndex + 1} of {learners.length}
              </Typography>
              <Button
                variant="outline"
                disabled={learnerIndex >= learners.length - 1}
                onClick={() => setSelectedLearner(learnerIds[learnerIndex + 1]!)}
              >
                Next learner
              </Button>
            </Inline>
          </Stack>
        </Panel>
      )}
      <Grid columns={staff && submission.response && !submission.revisionRequest ? 2 : 1} gap="relaxed">
        {record.state === "published" && (
          <Panel title={learnerName + " · Submission"} description={"Attempt " + attempt}>
            <Stack>
              {submission.response ? (
                <Typography>{submission.response}</Typography>
              ) : persona !== "dashboard" ? (
                <Notice>No submission has been recorded.</Notice>
              ) : null}
              {submission.revisionRequest && (
                <Notice tone="attention">Revision requested: {submission.revisionRequest}</Notice>
              )}
              {persona === "dashboard" && (!submission.response || submission.revisionRequest) && (
                <>
                  <Field label="Your response" required>
                    <Textarea
                      maxLength={12000}
                      value={response}
                      onChange={(event) => drafts.write(responseKey, { response: event.target.value })}
                    />
                  </Field>
                  <DraftFeedback drafts={drafts} draftKey={responseKey} />
                  <ActionFooter layout="inline">
                    <Button
                      disabled={!response.trim() || drafts.storageFailed}
                      onClick={() => {
                        const next = submitAssignment(records, record.id, response, "alex", ["alex"], attempt);
                        if (next !== records) update(next, responseKey);
                      }}
                    >
                      {submission.revisionRequest ? "Submit revised assignment" : "Submit assignment"}
                    </Button>
                  </ActionFooter>
                </>
              )}
            </Stack>
          </Panel>
        )}
        {staff && submission.response && !submission.revisionRequest && (
          <Panel
            title="Grade submission"
            description="Finalizing a grade does not release it to the learner or guardian."
          >
            <Stack>
              {criteria.length ? (
                <RubricScoreFields
                  criteria={criteria}
                  values={criterionValues}
                  errors={criterionErrors}
                  total={total}
                  pointsPossible={record.max}
                  onChange={(id, value) => drafts.write(gradeKey, { [id]: value })}
                />
              ) : (
                <Field label="Points awarded" required>
                  <Input
                    type="number"
                    min={0}
                    max={record.max}
                    value={points}
                    onChange={(event) => drafts.write(gradeKey, { points: event.target.value })}
                  />
                </Field>
              )}
              <Field label="Feedback">
                <Textarea
                  maxLength={4000}
                  value={feedback}
                  onChange={(event) => drafts.write(gradeKey, { feedback: event.target.value })}
                />
              </Field>
              <Field label="Reusable feedback">
                <Select
                  value=""
                  onChange={(event) => {
                    if (event.target.value)
                      drafts.write(gradeKey, { feedback: [feedback, event.target.value].filter(Boolean).join("\n") });
                  }}
                >
                  <option value="">Insert a feedback comment</option>
                  {feedbackTemplates.map((comment) => (
                    <option key={comment} value={comment}>
                      {comment}
                    </option>
                  ))}
                </Select>
              </Field>
              {head && (
                <Field label="Revision reason" required>
                  <Input
                    maxLength={1000}
                    value={reason}
                    onChange={(event) => drafts.write(gradeKey, { reason: event.target.value })}
                  />
                </Field>
              )}
              <DraftFeedback drafts={drafts} draftKey={gradeKey} />
              <Button
                disabled={!validPoints(points, record.max) || (!!head && !reason.trim()) || drafts.storageFailed}
                onClick={() => {
                  const next = finalizeAssignmentGrade(
                    records,
                    record.id,
                    head?.revision ?? 0,
                    points,
                    feedback,
                    reason,
                    learnerId,
                    learnerIds,
                    attempt,
                    criteria.length ? criterionValues : undefined,
                  );
                  if (next !== records) update(next, gradeKey);
                }}
              >
                Finalize grade
              </Button>
              {head && !head.released && (
                <Button
                  onClick={() =>
                    update(releaseAssignmentGrade(records, record.id, head.revision, learnerId, learnerIds, attempt))
                  }
                >
                  Release grade
                </Button>
              )}
              {head && (
                <RecordFacts
                  items={submission.grades.map((grade) => ({
                    label: "Grade revision " + grade.revision,
                    value:
                      grade.points +
                      " / " +
                      record.max +
                      (grade.released ? " · Released" : " · Finalized") +
                      (grade.reason ? " · " + grade.reason : ""),
                  }))}
                />
              )}
            </Stack>
          </Panel>
        )}
      </Grid>
      {staff && head?.released && !submission.revisionRequest && attempt < 20 && (
        <Panel
          title="Request another attempt"
          description="The last released result remains visible until a new grade is released."
        >
          <Stack>
            <Field label="Revision request instructions" required>
              <Textarea
                value={revisionReason}
                maxLength={1000}
                onChange={(event) => drafts.write(revisionKey, { reason: event.target.value })}
              />
            </Field>
            <Button
              variant="outline"
              disabled={!revisionReason.trim() || drafts.storageFailed}
              onClick={() => {
                const next = requestAssignmentRevision(
                  records,
                  record.id,
                  attempt,
                  head.revision,
                  revisionReason,
                  learnerId,
                  learnerIds,
                );
                if (next !== records) update(next, revisionKey);
              }}
            >
              Request revision
            </Button>
          </Stack>
        </Panel>
      )}
      {!!submission.priorAttempts?.length && (
        <Panel title="Previous attempts">
          <Stack>
            {submission.priorAttempts.map((prior, index) => (
              <Panel key={index} title={"Attempt " + (index + 1)}>
                <Stack>
                  <Typography>{prior.response}</Typography>
                  <Typography tone="muted">{prior.revisionRequest}</Typography>
                  <RecordFacts
                    items={prior.grades
                      .filter((grade) => staff || grade.released)
                      .map((grade) => ({
                        label: "Grade revision " + grade.revision,
                        value: grade.points + " / " + record.max + (grade.released ? " · Released" : " · Finalized"),
                      }))}
                  />
                </Stack>
              </Panel>
            ))}
          </Stack>
        </Panel>
      )}
      {result && (
        <Panel title="Released result">
          <Stack>
            <RecordFacts items={[{ label: "Score", value: result.points + " / " + record.max }]} />
            <Typography>{result.feedback || "No feedback provided."}</Typography>
            {result.rubricScores && (
              <RecordFacts
                items={criteria.map((criterion) => ({
                  label: criterion.label,
                  value: result.rubricScores![criterion.id] + " / " + criterion.maxPoints,
                }))}
              />
            )}
          </Stack>
        </Panel>
      )}
    </Stack>
  );
}
