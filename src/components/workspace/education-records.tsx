import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { RecordFacts } from "./record-layout";
import { RecordMatrix, type MatrixAxisItem } from "./record-matrix";
import { SelectionCard } from "./selection-card";
import { EmptyState } from "./empty-state";
import { AttachmentCollection, type AttachmentItem, type AttachmentActions } from "./file-uploader";

export type LearningActivityItem = {
  id: string;
  title: string;
  detail?: string;
  state: "available" | "in-progress" | "complete" | "locked";
  openAllowed: boolean;
};
const activityLabels: Record<LearningActivityItem["state"], { label: string; tone: StatusTone }> = {
  available: { label: "Available", tone: "neutral" },
  "in-progress": { label: "In progress", tone: "info" },
  complete: { label: "Complete", tone: "success" },
  locked: { label: "Locked", tone: "neutral" },
};
/** Ordered class activities supplied by the owner; no prerequisites inferred from sequence. */
export function LearningActivityList({
  items,
  selectedId,
  onOpen,
  label = "Class activities",
}: {
  items: readonly LearningActivityItem[];
  selectedId?: string;
  onOpen?: (id: string) => void;
  label?: string;
}) {
  return (
    <section aria-label={label} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {label}
        </Typography>
        {!items.length ? (
          <EmptyState title="No activities supplied" />
        ) : (
          <ol className="divide-y divide-border border border-border">
            {items.map((item) => (
              <li key={item.id} className="p-3 min-w-0">
                <Stack gap="compact">
                  <Inline justify="between" align="start">
                    <Typography as="h3" variant="subheading">
                      {item.title}
                    </Typography>
                    <StatusBadge tone={activityLabels[item.state].tone}>{activityLabels[item.state].label}</StatusBadge>
                  </Inline>
                  {item.detail && (
                    <Typography as="p" variant="caption" tone="muted">
                      {item.detail}
                    </Typography>
                  )}
                  {item.openAllowed && onOpen && (
                    <Button
                      variant={selectedId === item.id ? "outline-selected" : "outline"}
                      aria-current={selectedId === item.id ? "step" : undefined}
                      size="sm"
                      className="self-start"
                      aria-label={"Open " + item.title}
                      onClick={() => onOpen(item.id)}
                    >
                      Open
                    </Button>
                  )}
                </Stack>
              </li>
            ))}
          </ol>
        )}
      </Stack>
    </section>
  );
}
export type AssessmentOption = { id: string; label: string; disabled?: boolean };
export type AssessmentQuestion = {
  id: string;
  prompt: string;
  description?: string;
  required?: boolean;
  kind: "single" | "multiple" | "text" | "rating" | "likert" | "nps";
  options?: readonly AssessmentOption[];
  scale?: { min: number; max: number; labels?: Readonly<Record<number, string>> };
};
export type AssessmentResponse = string | readonly string[];
/** Controlled question response. No scoring, correct-answer disclosure or attempt submission. */
export function AssessmentResponseField({
  question,
  value,
  onChange,
  disabled = false,
  readOnly = false,
  error,
}: {
  question: AssessmentQuestion;
  value: AssessmentResponse;
  onChange: (value: AssessmentResponse) => void;
  disabled?: boolean;
  readOnly?: boolean;
  error?: string;
}) {
  const id = useId(),
    locked = disabled || readOnly;
  if (question.kind === "text")
    return (
      <Field label={question.prompt} description={question.description} required={question.required} error={error}>
        <Textarea
          value={typeof value === "string" ? value : ""}
          disabled={disabled}
          readOnly={readOnly}
          onChange={(event) => onChange(event.target.value)}
        />
      </Field>
    );
  if (question.kind === "rating" || question.kind === "likert" || question.kind === "nps") {
    const scale = question.scale;
    if (
      !scale ||
      !Number.isSafeInteger(scale.min) ||
      !Number.isSafeInteger(scale.max) ||
      scale.max < scale.min ||
      scale.max - scale.min > 20
    )
      return (
        <div role="status" className="border border-border p-3">
          <p>{question.prompt}</p>
          <p>Rating scale unavailable.</p>
        </div>
      );
    const values = Array.from({ length: scale.max - scale.min + 1 }, (_, i) => String(scale.min + i));
    const current = typeof value === "string" ? value : "";
    const retained = !!current && !values.includes(current);
    return (
      <Field label={question.prompt} description={question.description} required={question.required} error={error}>
        <Select value={current} disabled={locked} onChange={(event) => onChange(event.target.value)}>
          <option value="">Select a rating</option>
          {retained && (
            <option value={current} disabled>
              {current} (previous response)
            </option>
          )}
          {values.map((n) => (
            <option key={n} value={n}>
              {n}
              {scale.labels?.[Number(n)] ? " — " + scale.labels[Number(n)] : ""}
            </option>
          ))}
        </Select>
      </Field>
    );
  }
  const selected = typeof value === "string" ? (value ? [value] : []) : value;
  return (
    <fieldset
      disabled={locked}
      aria-describedby={question.description || error ? id : undefined}
      className="min-w-0 space-y-2"
    >
      <legend className="font-semibold">
        {question.prompt}
        {question.required ? " (required)" : ""}
      </legend>
      {(question.description || error) && (
        <div id={id}>
          <Typography as="p" variant="caption" tone="muted">
            {question.description}
          </Typography>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
      )}
      <Stack gap="compact">
        {question.options?.map((option) => (
          <SelectionCard
            key={option.id}
            name={id}
            kind={question.kind === "single" ? "radio" : "checkbox"}
            value={option.id}
            title={option.label}
            checked={selected.includes(option.id)}
            disabled={locked || option.disabled}
            compact
            onChange={(checked) => {
              if (locked || option.disabled) return;
              if (question.kind === "single") {
                if (checked) onChange(option.id);
              } else
                onChange(
                  checked ? [...new Set([...selected, option.id])] : selected.filter((item) => item !== option.id),
                );
            }}
          />
        ))}
      </Stack>
    </fieldset>
  );
}
export type ScoreRecordState = "not-recorded" | "draft" | "recorded" | "released" | "excused";
export type ScoreRecord = {
  value: string;
  state: ScoreRecordState;
  displayLabel?: string;
  error?: string;
  editable?: boolean;
};
const scoreLabels: Record<ScoreRecordState, string> = {
  "not-recorded": "Not recorded",
  draft: "Draft",
  recorded: "Recorded",
  released: "Released",
  excused: "Excused",
};
/** A score is distinct from credit, release, completion, and attendance. Zero remains a value. */
export function ScoreRecordField({
  label,
  record,
  onChange,
  max,
  disabled = false,
  compact = false,
}: {
  label: string;
  record: ScoreRecord;
  onChange?: (value: string) => void;
  max?: number;
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <Stack gap="compact">
      {record.editable && onChange ? (
        <Field label={label} visuallyHiddenLabel={compact} error={record.error}>
          <Input
            type="number"
            step="any"
            min={0}
            max={max}
            value={record.value}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
          />
        </Field>
      ) : (
        <div>
          {!compact && (
            <Typography as="p" variant="caption" tone="muted">
              {label}
            </Typography>
          )}
          <Typography as="p" className="tabular-nums">
            {record.displayLabel ?? (record.value === "" ? "—" : record.value)}
          </Typography>
        </div>
      )}
      <Typography as="p" variant="caption" tone="muted">
        {scoreLabels[record.state]}
      </Typography>
    </Stack>
  );
}
export type ClassScoreColumn = MatrixAxisItem & { max?: number };
/** Composes RecordMatrix; no grade calculation, credit policy or release authority. */
export function ClassScoreMatrix({
  learners,
  activities,
  records,
  onChange,
  disabled = false,
  label = "Class scores",
  keyboardNavigation = false,
}: {
  learners: readonly MatrixAxisItem[];
  activities: readonly ClassScoreColumn[];
  records: Readonly<Record<string, Readonly<Record<string, ScoreRecord>>>>;
  onChange?: (learnerId: string, activityId: string, value: string) => void;
  disabled?: boolean;
  label?: string;
  keyboardNavigation?: boolean;
}) {
  return (
    <RecordMatrix
      label={label}
      caption="Reported scores and release states"
      keyboardNavigation={keyboardNavigation}
      rowLabel="Learner"
      rows={learners}
      columns={activities}
      renderCell={(learner, activity) => (
        <ScoreRecordField
          label={learner.label + " — " + activity.label}
          record={records[learner.id]?.[activity.id] ?? { value: "", state: "not-recorded" }}
          max={activities.find((item) => item.id === activity.id)?.max}
          compact
          disabled={disabled}
          onChange={onChange ? (value) => onChange(learner.id, activity.id, value) : undefined}
        />
      )}
    />
  );
}
export type AttendanceOption = { id: string; label: string; disabled?: boolean };
export type AttendanceRecord = { value: string; displayLabel?: string; editable?: boolean; error?: string };
/** Native class attendance entry; attendance codes and correction eligibility are supplied by the owner. */
export function ClassAttendanceMatrix({
  learners,
  meetings,
  records,
  options,
  onChange,
  disabled = false,
  label = "Class attendance",
}: {
  learners: readonly MatrixAxisItem[];
  meetings: readonly MatrixAxisItem[];
  records: Readonly<Record<string, Readonly<Record<string, AttendanceRecord>>>>;
  options: readonly AttendanceOption[];
  onChange?: (learnerId: string, meetingId: string, value: string) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <RecordMatrix
      label={label}
      caption="Reported attendance by class meeting"
      rowLabel="Learner"
      rows={learners}
      columns={meetings}
      renderCell={(learner, meeting) => {
        const record = records[learner.id]?.[meeting.id];
        return record?.editable && onChange ? (
          <Field label={learner.label + " — " + meeting.label} visuallyHiddenLabel error={record.error}>
            <Select
              value={record.value}
              disabled={disabled}
              onChange={(event) => onChange(learner.id, meeting.id, event.target.value)}
            >
              <option value="">Not recorded</option>
              {record.value && !options.some((option) => option.id === record.value) && (
                <option value={record.value} disabled>
                  {record.displayLabel ?? record.value} (previously recorded)
                </option>
              )}
              {options.map((option) => (
                <option key={option.id} value={option.id} disabled={option.disabled}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
        ) : (
          <Typography as="p">
            {record?.displayLabel ??
              options.find((option) => option.id === record?.value)?.label ??
              (record?.value || "Not recorded")}
          </Typography>
        );
      }}
    />
  );
}
export type LearningCredential = {
  title: string;
  recipient: string;
  issuer: string;
  state: "pending" | "issued" | "revoked" | "superseded";
  issuedLabel?: string;
  identifier?: string;
  detail?: string;
  attachments?: readonly AttachmentItem[];
};
const credentialLabels: Record<LearningCredential["state"], { label: string; tone: StatusTone }> = {
  pending: { label: "Pending", tone: "neutral" },
  issued: { label: "Issued", tone: "success" },
  revoked: { label: "Revoked", tone: "danger" },
  superseded: { label: "Superseded", tone: "neutral" },
};
/** Displays an authoritative credential record. Does not generate a certificate or verify authenticity. */
export function LearningCredentialCard({
  credential,
  attachmentActions,
  action,
}: {
  credential: LearningCredential;
  attachmentActions?: AttachmentActions;
  action?: ReactNode;
}) {
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Inline justify="between" align="start">
          <Typography as="h2" variant="subheading">
            {credential.title}
          </Typography>
          <StatusBadge tone={credentialLabels[credential.state].tone}>
            {credentialLabels[credential.state].label}
          </StatusBadge>
        </Inline>
        <RecordFacts
          items={[
            { label: "Recipient", value: credential.recipient },
            { label: "Issuer", value: credential.issuer },
            ...(credential.issuedLabel ? [{ label: "Issued", value: credential.issuedLabel }] : []),
            ...(credential.identifier ? [{ label: "Credential reference", value: credential.identifier }] : []),
          ]}
        />
        {credential.detail && <Typography as="p">{credential.detail}</Typography>}
        {!!credential.attachments?.length && (
          <AttachmentCollection
            label="Credential documents"
            items={credential.attachments}
            actions={attachmentActions}
            readOnly
          />
        )}
        {action}
      </Stack>
    </Surface>
  );
}
