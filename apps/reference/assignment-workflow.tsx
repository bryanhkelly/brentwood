import { useId, useState, type ReactNode } from "react";
import {
  ActionDialog,
  ActionFooter,
  Button,
  DashboardPanel,
  DisclosureSection,
  Field,
  FormattedTextField,
  Grid,
  Inline,
  Input,
  Modal,
  Notice,
  Panel,
  ProductIcon,
  RecordFacts,
  RecordLayout,
  RichContentViewer,
  RubricScoreFields,
  SaveStatus,
  Select,
  SettingsList,
  Stack,
  StatusBadge,
  Surface,
  Textarea,
  Typography,
  FieldError,
  useFormValidation,
  PageSection,
} from "@becomuna/brentwood";
import { DraftFeedback, type DraftAccess } from "./work-draft-feedback";
import {
  assignmentPastDue,
  assignmentRubric,
  assignmentStatus,
  assignmentSubmission,
  finalizeAssignmentGrade,
  maxResponseLength,
  publishAssignment,
  releaseAssignmentGrade,
  releasedGrade,
  requestAssignmentRevision,
  responseBlocks,
  responseText,
  restoreContent,
  rubricTotal,
  saveAssignmentDraft,
  submissionAttempt,
  submitAssignment,
  validPoints,
  type AssignmentRecord,
} from "./assignment-state";
import type { Persona } from "./persona";
import { communityMonthDayLabel, communityToday } from "./community-schedule";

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
  const check = useFormValidation([
    ...(title.trim() ? [] : [{ id: "assignment-title", label: "Assignment title", message: "Enter a title." }]),
    ...(instructions.trim()
      ? []
      : [{ id: "assignment-instructions", label: "Instructions", message: "Enter instructions for learners." }]),
    ...(max.trim() && Number(max) >= 0 && Number(max) <= 10000
      ? []
      : [{ id: "assignment-max", label: "Maximum points", message: "Enter a number from 0 to 10,000." }]),
  ]);
  return (
    <Panel title={record ? "Edit draft assignment" : "Create assignment"}>
      <Stack>
        <Field label="Assignment title" required error={check.error("assignment-title")}>
          <Input
            id="assignment-title"
            maxLength={200}
            value={title}
            onChange={(event) => drafts.write(draftKey, { title: event.target.value })}
          />
        </Field>
        <Field label="Instructions" required error={check.error("assignment-instructions")}>
          <Textarea
            id="assignment-instructions"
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
        <Field label="Maximum points" required error={check.error("assignment-max")}>
          <Input
            id="assignment-max"
            type="number"
            inputMode="numeric"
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
          onClick={() => {
            if (!check.check()) return;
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

/** Reference information that opens over the work without leaving it. */
export function AssignmentDialog({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <Stack>{children}</Stack>
    </Modal>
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
  const responseTitleId = useId();
  const [saved, setSaved] = useState<"automatically" | "on request">();
  const [reviewingRubric, setReviewingRubric] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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
  const responseDraft = drafts.values[responseKey];
  const response = responseDraft?.response ?? "";
  const responseContent = responseBlocks(response, restoreContent(responseDraft?.content, response));
  const responseWords = response.trim() ? response.trim().split(/\s+/).length : 0;
  const responseTooLong = response.length > maxResponseLength;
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
  const gradeCheck = useFormValidation([
    ...criteria
      .filter((criterion) => !criterionValues[criterion.id])
      .map((criterion) => ({ id: "grade-" + criterion.id, label: criterion.label, message: "Enter a score." })),
    ...(criteria.length || validPoints(points, record.max)
      ? []
      : [
          {
            id: "grade-points",
            label: "Points awarded",
            message: "Enter points from 0 to " + record.max + ".",
          },
        ]),
    ...(head && !reason.trim()
      ? [{ id: "grade-reason", label: "Revision reason", message: "Enter why the grade is being revised." }]
      : []),
  ]);
  const revisionCheck = useFormValidation(
    revisionReason.trim()
      ? []
      : [
          {
            id: "revision-request",
            label: "Revision request instructions",
            message: "Tell the learner what to change.",
          },
        ],
  );
  const responseCheck = useFormValidation(
    response.trim()
      ? []
      : [{ id: "response-error", label: "Response", message: "Write a response before submitting." }],
  );
  const feedbackTemplates = [
    "Strong use of supporting evidence.",
    "Explain how the evidence supports your conclusion.",
    "Compare the evidence with an independent source.",
  ];
  const canRespond =
    persona === "dashboard" && record.state === "published" && (!submission.response || !!submission.revisionRequest);
  const status = assignmentStatus(record, staff, learnerId);
  const today = communityToday();
  const dueLabel = record.dueDate ? communityMonthDayLabel(record.dueDate) : "";
  const missingLearners = learners.filter((learner) => assignmentPastDue(record, learner.id, today));
  const task = (
    <PageSection title="Task">
      <RichContentViewer blocks={[{ id: "instructions", kind: "paragraph", text: record.instructions }]} />
      {!!criteria.length && (
        <PageSection title="Criteria" gap="compact" headingLevel="h3">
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
        </PageSection>
      )}
    </PageSection>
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
        <PageSection title="Teacher feedback" gap="compact" headingLevel="h3">
          <RichContentViewer
            blocks={[{ id: "feedback", kind: "paragraph", text: result.feedback || "No feedback provided." }]}
          />
        </PageSection>
      </Stack>
    </Surface>
  );
  const history = !!submission.priorAttempts?.length && (
    <Surface tone="panel" padding="standard" role="region" aria-label="Previous attempts">
      <PageSection title="Previous attempts">
        <SettingsList>
          {submission.priorAttempts.map((prior, index) => (
            <Stack key={index} gap="compact">
              <Inline justify="between">
                <Typography as="h3" variant="subheading">
                  {"Attempt " + (index + 1)}
                </Typography>
                <StatusBadge>Superseded</StatusBadge>
              </Inline>
              <RichContentViewer blocks={responseBlocks(prior.response, prior.content)} />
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
      </PageSection>
    </Surface>
  );
  const submitted = (
    <>
      {submission.revisionRequest && <Notice tone="attention">Revision requested: {submission.revisionRequest}</Notice>}
      {submission.response && (
        <Stack gap="compact">
          {submission.revisionRequest && (
            <Typography as="h3" variant="subheading">
              Previous response
            </Typography>
          )}
          <RichContentViewer blocks={responseBlocks(submission.response, submission.content)} />
        </Stack>
      )}
      {!submission.response && !canRespond && <Notice>No submission has been recorded.</Notice>}
    </>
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
        {missingLearners.length > 0 && (
          <Notice tone="attention">
            {"Missing work due " +
              dueLabel +
              ": " +
              missingLearners.map((learner) => learner.label).join(", ") +
              (missingLearners.length === 1 ? " has" : " have") +
              " not submitted."}
          </Notice>
        )}
        <Surface tone="panel" padding="standard">
          <Stack gap="compact">
            <Inline justify="between" align="end">
              <Field label="Review learner">
                <Select value={learnerId} onChange={(event) => setSelectedLearner(event.target.value)}>
                  {learners.map((learner) => (
                    <option key={learner.id} value={learner.id}>
                      {learner.label +
                        " · " +
                        assignmentStatus(record, true, learner.id) +
                        (assignmentPastDue(record, learner.id, today) ? " · Missing" : "")}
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
              <Stack>
                <Inline justify="between" align="start">
                  <Typography as="h2" variant="section">
                    {learnerName + "'s response"}
                  </Typography>
                  <Typography variant="caption" tone="muted">
                    {"Attempt " + attempt}
                  </Typography>
                </Inline>
                {submitted}
              </Stack>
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
                      errors={{
                        ...Object.fromEntries(
                          criteria.flatMap((criterion) => {
                            const message = gradeCheck.error("grade-" + criterion.id);
                            return message ? [[criterion.id, message]] : [];
                          }),
                        ),
                        ...criterionErrors,
                      }}
                      total={total}
                      pointsPossible={record.max}
                      onChange={(id, value) => drafts.write(gradeKey, { [id]: value })}
                    />
                  ) : (
                    <Field label="Points awarded" required error={gradeCheck.error("grade-points")}>
                      <Input
                        id="grade-points"
                        inputMode="decimal"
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
                    <Field label="Revision reason" required error={gradeCheck.error("grade-reason")}>
                      <Input
                        id="grade-reason"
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
                      disabled={drafts.storageFailed}
                      onClick={() => {
                        if (!gradeCheck.check()) return;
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
                  <Field label="Revision request instructions" required error={revisionCheck.error("revision-request")}>
                    <Textarea
                      id="revision-request"
                      value={revisionReason}
                      maxLength={1000}
                      onChange={(event) => drafts.write(revisionKey, { reason: event.target.value })}
                    />
                  </Field>
                  <ActionFooter layout="inline">
                    <Button
                      variant="outline"
                      disabled={drafts.storageFailed}
                      onClick={() => {
                        if (!revisionCheck.check()) return;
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

  const overviewOpen = canRespond ? responseDraft?.overview !== "closed" : undefined;
  const writeResponse = (fields: Record<string, string>) => drafts.write(responseKey, fields);
  return (
    <Stack>
      <RecordLayout
        header={null}
        main={
          <>
            {canRespond && assignmentPastDue(record, learnerId, today) && (
              <Notice tone="attention">
                {"This assignment was due " +
                  dueLabel +
                  ". You can still submit it; your instructor will see it was late."}
              </Notice>
            )}
            {released}
            <DisclosureSection
              title="Assignment overview"
              icon="assignment"
              collapsedSummary={criteria.length ? "Assignment, task and success criteria" : "Assignment and task"}
              headingLevel="h2"
              open={overviewOpen}
              onOpenChange={canRespond ? (open) => writeResponse({ overview: open ? "open" : "closed" }) : undefined}
            >
              <Stack>
                {record.summary && (
                  <PageSection title="Assignment" gap="compact" headingLevel="h3">
                    <Typography as="p">{record.summary}</Typography>
                  </PageSection>
                )}
                <Stack gap="compact">
                  <Typography as="h3" variant="label" weight="strong">
                    Your task
                  </Typography>
                  {record.instructions
                    .split(/\n+/)
                    .filter((text) => text.trim())
                    .map((text, index) => (
                      <Typography key={index} as="p">
                        {text}
                      </Typography>
                    ))}
                </Stack>
                {!!criteria.length && (
                  <PageSection title="Success criteria" gap="compact" headingLevel="h3">
                    <Grid columns={2}>
                      {criteria.map((criterion) => (
                        <Stack key={criterion.id} gap="none">
                          <Inline gap="compact">
                            <ProductIcon name="check" size="compact" />
                            <Typography weight="strong">{criterion.label}</Typography>
                          </Inline>
                          <Typography as="p" tone="muted">
                            {criterion.description}
                          </Typography>
                        </Stack>
                      ))}
                    </Grid>
                  </PageSection>
                )}
              </Stack>
            </DisclosureSection>
            <DashboardPanel
              id={"response" + responseTitleId}
              title={
                canRespond ? (submission.revisionRequest ? "Your revision" : "Your response") : "Submitted response"
              }
              action={
                <Typography variant="caption" tone="muted">
                  {"Attempt " + (canRespond && submission.revisionRequest ? attempt + 1 : attempt)}
                </Typography>
              }
            >
              <Stack>
                {submitted}
                {canRespond && (
                  <Stack gap="compact">
                    <FormattedTextField
                      labelledBy={"response" + responseTitleId + "-title"}
                      placeholder="Write your response here"
                      required
                      invalid={responseTooLong || !!responseCheck.error("response-error")}
                      describedBy={responseCheck.error("response-error") ? "response-error" : undefined}
                      size={overviewOpen ? "standard" : "tall"}
                      blocks={responseContent}
                      onChange={(blocks) => {
                        writeResponse({ response: responseText(blocks), content: JSON.stringify(blocks) });
                        setSaved("automatically");
                      }}
                    />
                    <FieldError id="response-error">{responseCheck.error("response-error")}</FieldError>
                    {responseTooLong && (
                      <Notice tone="attention">
                        {"Shorten your response to " +
                          maxResponseLength.toLocaleString("en-US") +
                          " characters or fewer."}
                      </Notice>
                    )}
                    <Inline justify="between">
                      <Typography variant="caption" tone="muted">
                        Private working copy · Not submitted
                      </Typography>
                      <Typography variant="caption" tone="muted">
                        {responseWords + (responseWords === 1 ? " word" : " words")}
                      </Typography>
                    </Inline>
                  </Stack>
                )}
              </Stack>
            </DashboardPanel>
            {history}
          </>
        }
        railLabel="Assignment resources and rubric"
        rail={
          (sourceMaterials || !!criteria.length) && (
            <>
              {sourceMaterials}
              {!!criteria.length && (
                <DashboardPanel
                  title="Grading rubric"
                  icon={<ProductIcon name="points" />}
                  action={
                    <Typography variant="caption" tone="muted">
                      {record.max + " pts"}
                    </Typography>
                  }
                >
                  <Stack>
                    <SettingsList>
                      {criteria.map((criterion) => (
                        <Inline key={criterion.id} justify="between">
                          <Typography>{criterion.label}</Typography>
                          <Typography weight="strong">
                            {result?.rubricScores
                              ? result.rubricScores[criterion.id] + " / " + criterion.maxPoints
                              : criterion.maxPoints + " pts"}
                          </Typography>
                        </Inline>
                      ))}
                    </SettingsList>
                    <Inline>
                      <Button variant="outline" size="sm" onClick={() => setReviewingRubric(true)}>
                        View full rubric
                      </Button>
                    </Inline>
                  </Stack>
                </DashboardPanel>
              )}
            </>
          )
        }
      />
      {canRespond && (
        <ActionFooter
          layout="step"
          sticky
          leading={
            drafts.storageFailed ? (
              <DraftFeedback drafts={drafts} draftKey={responseKey} />
            ) : (
              !!response && (
                <SaveStatus
                  presentation="inline"
                  state={{ kind: "saved" }}
                  label={saved === "on request" ? "Draft saved" : "All changes saved"}
                  timeLabel={saved && "Saved just now"}
                />
              )
            )
          }
        >
          <Button
            variant="outline"
            onClick={() => {
              if (!responseCheck.check()) {
                document
                  .querySelector<HTMLElement>(
                    '[aria-labelledby="response' + responseTitleId + '-title"][contenteditable]',
                  )
                  ?.focus();
                return;
              }
              writeResponse({ response, content: JSON.stringify(responseContent) });
              setSaved("on request");
            }}
          >
            <ProductIcon name="save" />
            Save draft
          </Button>
          <Button
            disabled={responseTooLong || drafts.storageFailed}
            onClick={() => {
              if (responseCheck.check()) setSubmitting(true);
              else
                document
                  .querySelector<HTMLElement>(
                    '[aria-labelledby="response' + responseTitleId + '-title"][contenteditable]',
                  )
                  ?.focus();
            }}
          >
            {submission.revisionRequest ? "Submit revised assignment" : "Submit assignment"}
          </Button>
        </ActionFooter>
      )}
      <ActionDialog
        open={submitting}
        title="Review submission"
        description="Review your response and the grading criteria before submitting. You cannot edit your work after you submit it."
        confirmLabel="Submit"
        onClose={() => setSubmitting(false)}
        onConfirm={() => {
          setSubmitting(false);
          const next = submitAssignment(records, record.id, response, "alex", ["alex"], attempt, responseContent);
          if (next !== records) update(next, responseKey);
        }}
      />
      <AssignmentDialog
        title={"Grading rubric · " + record.max + " points"}
        open={reviewingRubric}
        onClose={() => setReviewingRubric(false)}
      >
        {criteria.map((criterion) => (
          <PageSection
            title={criterion.label + " · " + criterion.maxPoints + " points"}
            key={criterion.id}
            gap="compact"
            headingLevel="h3"
          >
            <Typography as="p">{criterion.description}</Typography>
          </PageSection>
        ))}
      </AssignmentDialog>
    </Stack>
  );
}
