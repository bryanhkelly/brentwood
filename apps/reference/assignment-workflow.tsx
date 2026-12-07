import { useState } from "react";
import { Button, Field, Input, Notice, Panel, RecordFacts, Stack, Textarea, Typography } from "@becomuna/brentwood";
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
}: {
  records: AssignmentRecord[];
  record?: AssignmentRecord;
  onSave: (records: AssignmentRecord[]) => void;
}) {
  const [title, setTitle] = useState(record?.title ?? "");
  const [instructions, setInstructions] = useState(record?.instructions ?? "");
  const [dueDate, setDueDate] = useState(record?.dueDate ?? "");
  const [max, setMax] = useState(String(record?.max ?? 20));
  const valid = !!title.trim() && !!instructions.trim() && !!max.trim() && Number(max) >= 0 && Number(max) <= 10000;
  return (
    <Panel title={record ? "Edit draft assignment" : "Create assignment"}>
      <Stack>
        <Field label="Assignment title" required>
          <Input maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field label="Instructions" required>
          <Textarea maxLength={12000} value={instructions} onChange={(event) => setInstructions(event.target.value)} />
        </Field>
        <Field label="Due date">
          <Input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        </Field>
        <Field label="Maximum points" required>
          <Input type="number" min={0} max={10000} value={max} onChange={(event) => setMax(event.target.value)} />
        </Field>
        <Button
          disabled={!valid}
          onClick={() => {
            const next = saveAssignmentDraft(
              records,
              { title, instructions, dueDate, max: Number(max) },
              record?.id,
              record?.revision,
            );
            if (next !== records) onSave(next);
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
}: {
  record: AssignmentRecord;
  records: AssignmentRecord[];
  persona: Persona;
  update: (records: AssignmentRecord[]) => void;
}) {
  const [response, setResponse] = useState("");
  const head = record.grades.at(-1);
  const result = releasedGrade(record);
  const [points, setPoints] = useState(head?.points ?? "");
  const [feedback, setFeedback] = useState(head?.feedback ?? "");
  const [reason, setReason] = useState("");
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
        <AssignmentAuthor key={record.revision} record={record} records={records} onSave={update} />
      )}
      {record.state === "published" && (
        <Panel title="Alex Morgan · Submission">
          <Stack>
            {record.response ? (
              <Typography>{record.response}</Typography>
            ) : persona === "dashboard" ? (
              <>
                <Field label="Your response" required>
                  <Textarea maxLength={12000} value={response} onChange={(event) => setResponse(event.target.value)} />
                </Field>
                <Button
                  disabled={!response.trim()}
                  onClick={() => update(submitAssignment(records, record.id, response))}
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
                onChange={(event) => setPoints(event.target.value)}
              />
            </Field>
            <Field label="Feedback">
              <Textarea maxLength={4000} value={feedback} onChange={(event) => setFeedback(event.target.value)} />
            </Field>
            {head && (
              <Field label="Revision reason" required>
                <Input maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} />
              </Field>
            )}
            <Button
              disabled={!validPoints(points, record.max) || (!!head && !reason.trim())}
              onClick={() => {
                update(finalizeAssignmentGrade(records, record.id, head?.revision ?? 0, points, feedback, reason));
                setReason("");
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
