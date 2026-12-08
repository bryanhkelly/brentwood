import { Link } from "../ui/link";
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
import { CredentialArtwork, type AchievementKind, type AchievementMotif } from "./credential-card";
import { RecordMatrix, type MatrixAxisItem } from "./record-matrix";
import { SelectionCard } from "./selection-card";
import { EmptyState } from "./empty-state";
import { AttachmentCollection, type AttachmentItem, type AttachmentActions } from "./file-uploader";
import { useBrentwood } from "../ui/provider";

export type LearningActivityItem = {
  id: string;
  title: string;
  detail?: string;
  state: "available" | "in-progress" | "complete" | "locked";
  openAllowed: boolean;
  href?: string;
};
const activityLabels: Record<LearningActivityItem["state"], { tone: StatusTone }> = {
  available: { tone: "neutral" },
  "in-progress": { tone: "info" },
  complete: { tone: "success" },
  locked: { tone: "neutral" },
};
/** Ordered class activities supplied by the owner; no prerequisites inferred from sequence. */
export function LearningActivityList({
  items,
  selectedId,
  onOpen,
  label: labelProp,
}: {
  items: readonly LearningActivityItem[];
  selectedId?: string;
  onOpen?: (id: string) => void;
  label?: string;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.education.activities;
  return (
    <section aria-label={label} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {label}
        </Typography>
        {!items.length ? (
          <EmptyState title={strings.education.noActivities} />
        ) : (
          <ol className="divide-y divide-border border border-border">
            {items.map((item) => (
              <li key={item.id} className="p-3 min-w-0">
                <Stack gap="compact">
                  <Inline justify="between" align="start">
                    <Typography as="h3" variant="subheading">
                      {item.openAllowed && item.href && item.id !== selectedId ? (
                        <Link variant="entity" href={item.href}>
                          {item.title}
                        </Link>
                      ) : (
                        item.title
                      )}
                    </Typography>
                    <StatusBadge tone={activityLabels[item.state].tone}>
                      {strings.status.activity[item.state]}
                    </StatusBadge>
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
                      aria-label={strings.common.openItem(item.title)}
                      onClick={() => onOpen(item.id)}
                    >
                      {strings.records.open}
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
  const { strings } = useBrentwood();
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
          <p>{strings.education.scaleUnavailable}</p>
        </div>
      );
    const values = Array.from({ length: scale.max - scale.min + 1 }, (_, i) => String(scale.min + i));
    const current = typeof value === "string" ? value : "";
    const retained = !!current && !values.includes(current);
    return (
      <Field label={question.prompt} description={question.description} required={question.required} error={error}>
        <Select value={current} disabled={locked} onChange={(event) => onChange(event.target.value)}>
          <option value="">{strings.education.selectRating}</option>
          {retained && (
            <option value={current} disabled>
              {strings.education.previousResponse(current)}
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
  const { strings } = useBrentwood();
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
        {strings.status.score[record.state]}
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
  label: labelProp,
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
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.education.scores;
  return (
    <RecordMatrix
      label={label}
      caption={strings.education.scoresCaption}
      keyboardNavigation={keyboardNavigation}
      rowLabel={strings.education.learner}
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
  label: labelProp,
}: {
  learners: readonly MatrixAxisItem[];
  meetings: readonly MatrixAxisItem[];
  records: Readonly<Record<string, Readonly<Record<string, AttendanceRecord>>>>;
  options: readonly AttendanceOption[];
  onChange?: (learnerId: string, meetingId: string, value: string) => void;
  disabled?: boolean;
  label?: string;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.education.attendance;
  return (
    <RecordMatrix
      label={label}
      caption={strings.education.attendanceCaption}
      rowLabel={strings.education.learner}
      rows={learners}
      columns={meetings}
      renderCell={(learner, meeting) => {
        const record = records[learner.id]?.[meeting.id];
        return record?.editable && onChange ? (
          <Stack gap="compact">
            <Inline role="group" aria-label={learner.label + " — " + meeting.label}>
              {options.map((option) => (
                <Button
                  key={option.id}
                  type="button"
                  variant={record.value === option.id ? "selection-chip-selected" : "selection-chip"}
                  size="default"
                  aria-pressed={record.value === option.id}
                  disabled={disabled || option.disabled}
                  onClick={() => onChange(learner.id, meeting.id, option.id)}
                >
                  {option.label}
                </Button>
              ))}
            </Inline>
            {record.value && !options.some((option) => option.id === record.value) && (
              <Typography as="p" variant="caption" tone="muted">
                {strings.education.previouslyRecorded(record.displayLabel ?? record.value)}
              </Typography>
            )}
            {!record.value && (
              <Typography as="p" variant="caption" tone="muted">
                {strings.education.notRecorded}
              </Typography>
            )}
            {record.value && (
              <Inline>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  aria-label={strings.education.notRecorded + " — " + learner.label + " — " + meeting.label}
                  onClick={() => onChange(learner.id, meeting.id, "")}
                >
                  {strings.education.notRecorded}
                </Button>
              </Inline>
            )}
            {record.error && (
              <p role="alert" className="text-sm text-destructive">
                {record.error}
              </p>
            )}
          </Stack>
        ) : (
          <Typography as="p">
            {record?.displayLabel ??
              options.find((option) => option.id === record?.value)?.label ??
              (record?.value || strings.education.notRecorded)}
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
  kind?: AchievementKind;
  motif?: AchievementMotif;
  artworkSrc?: string;
  identifier?: string;
  detail?: string;
  attachments?: readonly AttachmentItem[];
};
const credentialLabels: Record<LearningCredential["state"], { tone: StatusTone }> = {
  pending: { tone: "neutral" },
  issued: { tone: "success" },
  revoked: { tone: "danger" },
  superseded: { tone: "neutral" },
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
  const { strings } = useBrentwood();
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        {credential.state !== "pending" && (
          <Inline justify="center">
            <CredentialArtwork
              kind={credential.kind}
              motif={credential.motif}
              imageSrc={credential.artworkSrc}
              size="hero"
            />
          </Inline>
        )}
        <Inline justify="between" align="start">
          <Typography as="h2" variant="subheading">
            {credential.title}
          </Typography>
          <StatusBadge tone={credentialLabels[credential.state].tone}>
            {strings.status.credential[credential.state]}
          </StatusBadge>
        </Inline>
        <RecordFacts
          items={[
            { label: strings.education.credential_recipient, value: credential.recipient },
            { label: strings.education.credential_issuer, value: credential.issuer },
            ...(credential.issuedLabel
              ? [{ label: strings.education.credential_issued, value: credential.issuedLabel }]
              : []),
            ...(credential.identifier
              ? [{ label: strings.education.credential_reference, value: credential.identifier }]
              : []),
          ]}
        />
        {credential.detail && <Typography as="p">{credential.detail}</Typography>}
        {!!credential.attachments?.length && (
          <AttachmentCollection
            label={strings.education.credentials}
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
