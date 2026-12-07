import { Button, Field, Input, Notice, Panel, RecordFacts, Stack, Textarea, Typography } from "@becomuna/brentwood";
import { DraftFeedback, type DraftAccess } from "./work-draft-feedback";
import {
  assignmentStatus,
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
}: {
  record: AssignmentRecord;
  records: AssignmentRecord[];
  persona: Persona;
  update: (records: AssignmentRecord[], clearDraft?: string) => void;
  drafts: DraftAccess;
}) {
  const responseKey = "dashboard:assignment-response:" + record.id + ":" + record.revision;
  const response = drafts.values[responseKey]?.response ?? "";
  const head = record.grades.at(-1);
  const result = releasedGrade(record);
  const gradeKey = "teaching:assignment-grade:" + record.id + ":" + (head?.revision ?? 0);
  const gradeFields = drafts.values[gradeKey] ?? {};
  const points = gradeFields.points ?? head?.points ?? "";
  const feedback = gradeFields.feedback ?? head?.feedback ?? "";
  const reason = gradeFields.reason ?? "";
  const staff = persona === "teaching";
  return (
    <Stack gap="relaxed">
      <Panel title={record.title} description="AI & Digital Skills">
        <Stack>
          <RecordFacts
            items={[
              { label: "Status", value: assignmentStatus(record, staff) },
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
              <Notice>Publication assigns the saved revision to Alex Morgan in this fictional workflow.</Notice>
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
      {record.state === "published" && (
        <Panel title="Alex Morgan · Submission">
          <Stack>
            {record.response ? (
              <Typography>{record.response}</Typography>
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
      {staff && record.response && (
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
                const next = finalizeAssignmentGrade(records, record.id, head?.revision ?? 0, points, feedback, reason);
                if (next !== records) update(next, gradeKey);
              }}
            >
              Finalize grade
            </Button>
            {head && !head.released && (
              <Button onClick={() => update(releaseAssignmentGrade(records, record.id, head.revision))}>
                Release grade
              </Button>
            )}
            {head && (
              <RecordFacts
                items={record.grades.map((grade) => ({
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
