import { useState, type ReactNode } from "react";
import {
  ActionFooter,
  Button,
  DisclosureSection,
  Field,
  Grid,
  Inline,
  Input,
  Notice,
  Panel,
  RecordFacts,
  RecordLayout,
  RichContentViewer,
  RubricScoreFields,
  Select,
  SettingsList,
  Stack,
  StatusBadge,
  Surface,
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
  help,
}: {
  record: AssignmentRecord;
  records: AssignmentRecord[];
  persona: Persona;
  update: (records: AssignmentRecord[], clearDraft?: string) => void;
  drafts: DraftAccess;
  learners: readonly { id: string; label: string }[];
  initialLearner?: string;
  sourceMaterials?: ReactNode;
  help?: ReactNode;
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
  const canRespond =
    persona === "dashboard" && record.state === "published" && (!submission.response || !!submission.revisionRequest);
  const status = assignmentStatus(record, staff, learnerId);
  const task = (
    <Stack>
      <Typography as="h2" variant="section">
        Task
      </Typography>
      <RichContentViewer blocks={[{ id: "instructions", kind: "paragraph", text: record.instructions }]} />
      {!!criteria.length && (
        <Stack gap="compact">
          <Typography as="h3" variant="subheading">
            Criteria
          </Typography>
          <RichContentViewer
            blocks={[
              {
                id: "criteria",
                kind: "bulletList",
                text: criteria
                  .map(
                    (criterion) => criterion.label + " (" + criterion.maxPoints + " points): " + criterion.description,
                  )
                  .join("\n"),
              },
            ]}
          />
        </Stack>
      )}
    </Stack>
  );
  const released = result && (
    <Surface tone="panel" padding="standard" role="region" aria-label="Released result">
      <Stack>
        <Inline justify="between" align="start">
          <Stack gap="compact">
            <Typography as="h2" variant="subheading">
              Released result
            </Typography>
            <Typography as="p" variant="metric">
              {result.points + " / " + record.max}
            </Typography>
          </Stack>
          <StatusBadge tone="success">Released</StatusBadge>
        </Inline>
        {result.rubricScores && (
          <RecordFacts
            items={criteria.map((criterion) => ({
              label: criterion.label,
              value: result.rubricScores![criterion.id] + " / " + criterion.maxPoints,
            }))}
          />
        )}
        <Stack gap="compact">
          <Typography as="h3" variant="subheading">
            Teacher feedback
          </Typography>
          <RichContentViewer
            blocks={[{ id: "feedback", kind: "paragraph", text: result.feedback || "No feedback provided." }]}
          />
        </Stack>
      </Stack>
    </Surface>
  );
  const history = !!submission.priorAttempts?.length && (
    <Surface tone="panel" padding="standard" role="region" aria-label="Previous attempts">
      <Stack>
        <Typography as="h2" variant="section">
          Previous attempts
        </Typography>
        <SettingsList>
          {submission.priorAttempts.map((prior, index) => (
            <Stack key={index} gap="compact">
              <Inline justify="between">
                <Typography as="h3" variant="subheading">
                  {"Attempt " + (index + 1)}
                </Typography>
                <StatusBadge>Superseded</StatusBadge>
              </Inline>
              <RichContentViewer blocks={[{ id: "response", kind: "paragraph", text: prior.response }]} />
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
          ))}
        </SettingsList>
      </Stack>
    </Surface>
  );
  const submissionContent = (
    <Stack>
      <Inline justify="between" align="start">
        <Typography as="h2" variant="section">
          {canRespond
            ? submission.revisionRequest
              ? "Your revision"
              : "Your work"
            : staff
              ? learnerName + "'s response"
              : "Submitted response"}
        </Typography>
        <Typography variant="caption" tone="muted">
          {"Attempt " + (canRespond && submission.revisionRequest ? attempt + 1 : attempt)}
        </Typography>
      </Inline>
      {submission.revisionRequest && <Notice tone="attention">Revision requested: {submission.revisionRequest}</Notice>}
      {submission.response && (
        <Stack gap="compact">
          {submission.revisionRequest && (
            <Typography as="h3" variant="subheading">
              Previous response
            </Typography>
          )}
          <RichContentViewer blocks={[{ id: "response", kind: "paragraph", text: submission.response }]} />
        </Stack>
      )}
      {!submission.response && !canRespond && <Notice>No submission has been recorded.</Notice>}
      {canRespond && (
        <Stack gap="compact">
          <Field label="Your response" required>
            <Textarea
              rows={12}
              maxLength={12000}
              placeholder="Write your response here..."
              value={response}
              onChange={(event) => drafts.write(responseKey, { response: event.target.value })}
            />
          </Field>
          <Inline justify="end">
            <Typography variant="caption" tone="muted">
              {response.trim() ? response.trim().split(/\s+/).length : 0} words
            </Typography>
          </Inline>
        </Stack>
      )}
    </Stack>
  );
  const details = (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Typography as="h2" variant="subheading">
          Assignment details
        </Typography>
        <RecordFacts
          columns={1}
          density="compact"
          items={[
            { label: "Maximum points", value: String(record.max) },
            { label: "Due date", value: record.dueDate ? record.dueDate + " · 5:00 PM Pacific" : "No due date" },
            ...(staff ? [{ label: "Revision", value: String(record.revision) }] : []),
          ]}
        />
      </Stack>
    </Surface>
  );
  const rubric = !!criteria.length && (
    <Surface tone="panel" padding="standard" role="region" aria-label="Rubric">
      <Stack>
        <Typography as="h2" variant="subheading">
          Rubric
        </Typography>
        <SettingsList>
          {criteria.map((criterion) => (
            <Stack key={criterion.id} gap="compact">
              <Inline justify="between" align="start">
                <Typography weight="strong">{criterion.label}</Typography>
                <Typography>
                  {result?.rubricScores
                    ? result.rubricScores[criterion.id] + " / " + criterion.maxPoints
                    : criterion.maxPoints + " points"}
                </Typography>
              </Inline>
              <Typography as="p" variant="caption" tone="muted">
                {criterion.description}
              </Typography>
            </Stack>
          ))}
        </SettingsList>
      </Stack>
    </Surface>
  );

  if (staff && record.state === "draft") {
    return (
      <Stack>
        <Notice>Publication makes the saved revision available to enrolled learners in this class.</Notice>
        <AssignmentAuthor key={record.revision} record={record} records={records} onSave={update} drafts={drafts} />
        <ActionFooter layout="inline">
          <Button onClick={() => update(publishAssignment(records, record.id, record.revision))}>
            Publish assignment
          </Button>
        </ActionFooter>
      </Stack>
    );
  }

  if (staff) {
    return (
      <Stack>
        <Surface tone="panel" padding="standard">
          <Stack gap="compact">
            <Inline justify="between" align="end">
              <Field label="Review learner">
                <Select value={learnerId} onChange={(event) => setSelectedLearner(event.target.value)}>
                  {learners.map((learner) => (
                    <option key={learner.id} value={learner.id}>
                      {learner.label + " · " + assignmentStatus(record, true, learner.id)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Inline>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={learnerIndex <= 0}
                  onClick={() => setSelectedLearner(learnerIds[learnerIndex - 1]!)}
                >
                  Previous learner
                </Button>
                <Typography variant="caption" tone="muted">
                  {learnerIndex + 1} of {learners.length}
                </Typography>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={learnerIndex >= learners.length - 1}
                  onClick={() => setSelectedLearner(learnerIds[learnerIndex + 1]!)}
                >
                  Next learner
                </Button>
              </Inline>
              <StatusBadge tone={status === "Released" ? "success" : "info"}>{status}</StatusBadge>
            </Inline>
            <RecordFacts
              variant="inline"
              density="compact"
              items={[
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
          </Stack>
        </Surface>
        <Grid columns={2} align="start">
          <Stack>
            <Surface tone="panel" padding="standard">
              {submissionContent}
            </Surface>
            {history}
            <DisclosureSection title="Assignment instructions" headingLevel="h2">
              {task}
            </DisclosureSection>
            {sourceMaterials}
          </Stack>
          <Stack>
            {submission.response && !submission.revisionRequest ? (
              <Surface tone="panel" padding="standard" role="region" aria-label="Grade submission">
                <Stack>
                  <Inline justify="between" align="start">
                    <Typography as="h2" variant="section">
                      Rubric and feedback
                    </Typography>
                    <Typography variant="subheading">{points ? points + " / " + record.max : "Not scored"}</Typography>
                  </Inline>
                  <Typography as="p" variant="caption" tone="muted">
                    Finalize the evaluation before releasing it to the learner.
                  </Typography>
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
                          drafts.write(gradeKey, {
                            feedback: [feedback, event.target.value].filter(Boolean).join("\n"),
                          });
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
                  <ActionFooter layout="inline">
                    <Button
                      variant={head && !head.released ? "outline" : "default"}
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
                          update(
                            releaseAssignmentGrade(records, record.id, head.revision, learnerId, learnerIds, attempt),
                          )
                        }
                      >
                        Release grade
                      </Button>
                    )}
                  </ActionFooter>
                  {head && (
                    <DisclosureSection title="Grade history" headingLevel="h3">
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
                    </DisclosureSection>
                  )}
                </Stack>
              </Surface>
            ) : (
              <Notice>
                {submission.revisionRequest
                  ? "Waiting for the revised submission."
                  : "Waiting for the learner to submit."}
              </Notice>
            )}
            {released}
            {head?.released && !submission.revisionRequest && attempt < 20 && (
              <Surface tone="panel" padding="standard" role="region" aria-label="Request another attempt">
                <Stack>
                  <Typography as="h2" variant="subheading">
                    Request another attempt
                  </Typography>
                  <Typography as="p" variant="caption" tone="muted">
                    The last released result remains visible until a new grade is released.
                  </Typography>
                  <Field label="Revision request instructions" required>
                    <Textarea
                      value={revisionReason}
                      maxLength={1000}
                      onChange={(event) => drafts.write(revisionKey, { reason: event.target.value })}
                    />
                  </Field>
                  <ActionFooter layout="inline">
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
                  </ActionFooter>
                </Stack>
              </Surface>
            )}
          </Stack>
        </Grid>
      </Stack>
    );
  }

  return (
    <Stack>
      <RecordLayout
        header={null}
        main={
          <Stack>
            {released}
            <Surface tone="panel" padding="standard">
              <Stack gap="relaxed">
                {result || submission.response ? (
                  <DisclosureSection title="Assignment instructions" headingLevel="h2" defaultOpen={canRespond}>
                    {task}
                  </DisclosureSection>
                ) : (
                  task
                )}
                {submissionContent}
              </Stack>
            </Surface>
            {history}
          </Stack>
        }
        railLabel="Assignment resources and rubric"
        rail={
          <Stack>
            {details}
            {rubric}
            {sourceMaterials}
            {help}
          </Stack>
        }
      />
      {canRespond && (
        <ActionFooter layout="step" leading={<DraftFeedback drafts={drafts} draftKey={responseKey} />}>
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
      )}
    </Stack>
  );
}
