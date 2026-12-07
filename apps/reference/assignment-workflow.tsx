import { useState } from "react";
import {
  Button,
  Field,
  Inline,
  Input,
  Notice,
  Panel,
  RecordFacts,
  Select,
  Stack,
  Textarea,
  Typography,
} from "@becomuna/brentwood";
import { DraftFeedback, type DraftAccess } from "./work-draft-feedback";
import {
  assignmentStatus,
  assignmentSubmission,
  finalizeAssignmentGrade,
  publishAssignment,
  releaseAssignmentGrade,
  releasedGrade,
  saveAssignmentDraft,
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
        <DraftFeedback drafts={drafts} draftKey={draftKey} />
        <Button
          disabled={!valid}
          onClick={() => {
            const next = saveAssignmentDraft(
              records,
              { title, instructions, dueDate, max: Number(max) },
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
}: {
  record: AssignmentRecord;
  records: AssignmentRecord[];
  persona: Persona;
  update: (records: AssignmentRecord[], clearDraft?: string) => void;
  drafts: DraftAccess;
  learners: readonly { id: string; label: string }[];
  initialLearner?: string;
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
  const responseKey = "dashboard:assignment-response:" + record.id + ":" + record.revision;
  const response = drafts.values[responseKey]?.response ?? "";
  const head = submission.grades.at(-1);
  const result = releasedGrade(record, learnerId);
  const gradeKey =
    "teaching:assignment-grade:" +
    record.id +
    ":" +
    (learnerId === "alex" ? "" : learnerId + ":") +
    (head?.revision ?? 0);
  const gradeFields = drafts.values[gradeKey] ?? {};
  const points = gradeFields.points ?? head?.points ?? "";
  const feedback = gradeFields.feedback ?? head?.feedback ?? "";
  const reason = gradeFields.reason ?? "";
  return (
    <Stack gap="relaxed">
      <Panel title={record.title} description="AI & Digital Skills">
        <Stack>
          <RecordFacts
            items={[
              { label: "Status", value: assignmentStatus(record, staff, learnerId) },
              { label: "Maximum points", value: String(record.max) },
              {
                label: "Due date",
                value: record.dueDate ? record.dueDate + " · 5:00 PM Pacific" : "No deadline recorded",
              },
              ...(staff ? [{ label: "Revision", value: String(record.revision) }] : []),
            ]}
          />
          <Typography>{record.instructions}</Typography>
          {staff && record.state === "draft" && (
            <>
              <Notice>
                Publication makes the saved revision available to enrolled learners in this fictional Class.
              </Notice>
              <Button onClick={() => update(publishAssignment(records, record.id, record.revision))}>
                Publish assignment
              </Button>
            </>
          )}
        </Stack>
      </Panel>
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
      {record.state === "published" && (
        <Panel title={learnerName + " · Submission"}>
          <Stack>
            {submission.response ? (
              <Typography>{submission.response}</Typography>
            ) : persona === "dashboard" ? (
              <>
                <Field label="Your response" required>
                  <Textarea
                    maxLength={12000}
                    value={response}
                    onChange={(event) => drafts.write(responseKey, { response: event.target.value })}
                  />
                </Field>
                <DraftFeedback drafts={drafts} draftKey={responseKey} />
                <Button
                  disabled={!response.trim() || drafts.storageFailed}
                  onClick={() => {
                    const next = submitAssignment(records, record.id, response);
                    if (next !== records) update(next, responseKey);
                  }}
                >
                  Submit assignment
                </Button>
              </>
            ) : (
              <Notice>No submission has been recorded.</Notice>
            )}
          </Stack>
        </Panel>
      )}
      {staff && submission.response && (
        <Panel
          title="Grade submission"
          description="Finalizing a grade does not release it to the learner or guardian."
        >
          <Stack>
            <Field label="Points awarded" required>
              <Input
                type="number"
                min={0}
                max={record.max}
                value={points}
                onChange={(event) => drafts.write(gradeKey, { points: event.target.value })}
              />
            </Field>
            <Field label="Feedback">
              <Textarea
                maxLength={4000}
                value={feedback}
                onChange={(event) => drafts.write(gradeKey, { feedback: event.target.value })}
              />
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
                );
                if (next !== records) update(next, gradeKey);
              }}
            >
              Finalize grade
            </Button>
            {head && !head.released && (
              <Button
                onClick={() => update(releaseAssignmentGrade(records, record.id, head.revision, learnerId, learnerIds))}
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
      {result && (
        <Panel title="Released result">
          <Stack>
            <RecordFacts items={[{ label: "Score", value: result.points + " / " + record.max }]} />
            <Typography>{result.feedback || "No feedback provided."}</Typography>
          </Stack>
        </Panel>
      )}
    </Stack>
  );
}
