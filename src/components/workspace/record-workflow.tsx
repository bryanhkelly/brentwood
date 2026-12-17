import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { RecordFacts } from "./record-layout";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { AttachmentCollection, type AttachmentItem, type AttachmentActions } from "./file-uploader";
import { SelectionCard } from "./selection-card";
import { useBrentwood } from "../ui/full-context";
import { RecordList, RecordRow } from "./record-list";
import { RecordCommand } from "./record-command";
import { useFormValidation } from "./form";

export type RecordVersionItem = {
  id: string;
  label: string;
  state: "draft" | "current" | "superseded" | "withdrawn";
  dateLabel: string;
  authorLabel?: string;
  supersedesLabel?: string;
  reason?: string;
  viewAllowed?: boolean;
};
const versionLabels: Record<RecordVersionItem["state"], { tone: StatusTone }> = {
  draft: { tone: "neutral" },
  current: { tone: "success" },
  superseded: { tone: "neutral" },
  withdrawn: { tone: "neutral" },
};
/** Historical identity and relationships are supplied by the authoritative reader, not inferred. */
export function RecordVersionHistory({
  items,
  onView,
  label: labelProp,
  disabled = false,
}: {
  items: readonly RecordVersionItem[];
  onView?: (id: string) => void;
  label?: string;
  disabled?: boolean;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.workflow.versions;
  return (
    <RecordList ordered label={label} headingLevel="h2" empty={strings.workflow.noVersions}>
      {items.map((item) => (
        <RecordRow
          key={item.id}
          title={item.label}
          headingLevel="h3"
          detail={[
            item.dateLabel,
            item.authorLabel,
            item.supersedesLabel && strings.workflow.supersedes(item.supersedesLabel),
          ]
            .filter(Boolean)
            .join(" · ")}
          status={<StatusBadge tone={versionLabels[item.state].tone}>{strings.status.version[item.state]}</StatusBadge>}
          actions={
            item.viewAllowed &&
            onView && (
              <RecordCommand
                label={strings.common.view}
                disabled={disabled}
                name={strings.common.viewItem(item.label)}
                onClick={() => onView(item.id)}
              />
            )
          }
        >
          {item.reason && <Typography as="p">{item.reason}</Typography>}
        </RecordRow>
      ))}
    </RecordList>
  );
}
export type RecordComparisonField = {
  id: string;
  label: string;
  before: ReactNode;
  after: ReactNode;
  change: "unchanged" | "changed" | "added" | "removed";
};
/** Explicitly supplied field changes; does not compare React nodes or calculate business deltas. */
export function RecordChangeComparison({
  fields,
  beforeLabel: beforeLabelProp,
  afterLabel: afterLabelProp,
  label: labelProp,
}: {
  fields: readonly RecordComparisonField[];
  beforeLabel?: string;
  afterLabel?: string;
  label?: string;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.workflow.changes;
  const afterLabel = afterLabelProp ?? strings.workflow.after;
  const beforeLabel = beforeLabelProp ?? strings.workflow.before;
  return (
    <RecordList label={label} headingLevel="h2" empty={strings.workflow.noChanges}>
      {fields.map((field) => (
        <RecordRow
          key={field.id}
          title={field.label}
          headingLevel="h3"
          status={
            <StatusBadge tone={field.change === "unchanged" ? "neutral" : "info"}>
              {strings.records[`change_${field.change}`]}
            </StatusBadge>
          }
        >
          <RecordFacts
            columns={2}
            items={[
              { label: beforeLabel, value: field.before },
              { label: afterLabel, value: field.after },
            ]}
          />
        </RecordRow>
      ))}
    </RecordList>
  );
}
export type WorkflowDecision = {
  id: string;
  label: string;
  description?: string;
  allowed: boolean;
  disabledReason?: string;
  requiresReason?: boolean;
  destructive?: boolean;
};
/** Controlled transition request, not an approval engine. Confirmation and resulting status are owner-owned. */
export function WorkflowDecisionFields({
  decisions,
  selectedId,
  onSelect,
  reason,
  onReasonChange,
  onReview,
  disabled = false,
  error,
}: {
  decisions: readonly WorkflowDecision[];
  selectedId: string;
  onSelect: (id: string) => void;
  reason: string;
  onReasonChange: (value: string) => void;
  onReview: () => void;
  disabled?: boolean;
  error?: string;
}) {
  const { strings } = useBrentwood();
  const selected = decisions.find((item) => item.id === selectedId);
  const group = useId();
  const reasonId = group + "reason";
  const reasonCheck = useFormValidation(
    selected?.requiresReason && !reason.trim()
      ? [
          {
            id: reasonId,
            label: strings.workflow.decisionReason,
            message: strings.workflow.decisionReason + " " + strings.forms.required,
          },
        ]
      : [],
  );
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-[var(--space-standard)]">
      <legend data-type="subheading" className="v7-type">
        {strings.workflow.reviewDecision}
      </legend>
      <Stack gap="compact">
        {decisions.map((item) => (
          <SelectionCard
            key={item.id}
            kind="radio"
            name={group}
            value={item.id}
            title={item.label}
            detail={
              [item.description, !item.allowed ? (item.disabledReason ?? strings.records.notAvailable) : undefined]
                .filter(Boolean)
                .join(" · ") || undefined
            }
            checked={selectedId === item.id}
            disabled={disabled || !item.allowed}
            compact
            onChange={(checked) => {
              if (checked && !disabled && item.allowed) onSelect(item.id);
            }}
          />
        ))}
      </Stack>
      {selected && (
        <Field
          label={strings.workflow.decisionReason}
          required={selected.requiresReason}
          error={error ?? reasonCheck.error(reasonId)}
        >
          <Textarea id={reasonId} value={reason} rows={4} onChange={(event) => onReasonChange(event.target.value)} />
        </Field>
      )}
      <Button
        variant={selected?.destructive ? "destructive" : "default"}
        disabled={disabled || !selected?.allowed}
        onClick={() => reasonCheck.check() && onReview()}
      >
        {strings.workflow.reviewDecision}
      </Button>
    </fieldset>
  );
}
export type EvidenceRecordItem = {
  id: string;
  title: string;
  description?: string;
  sourceLabel?: string;
  dateLabel?: string;
  state: "provided" | "verified" | "rejected" | "unavailable";
  attachments?: readonly AttachmentItem[];
  reviewAllowed?: boolean;
};
const evidenceLabels: Record<EvidenceRecordItem["state"], { tone: StatusTone }> = {
  provided: { tone: "neutral" },
  verified: { tone: "success" },
  rejected: { tone: "danger" },
  unavailable: { tone: "attention" },
};
/** Source evidence and verification outcomes are displayed exactly as supplied. */
export function EvidenceRecordCollection({
  items,
  onReview,
  attachmentActions,
  disabled = false,
  label: labelProp,
}: {
  items: readonly EvidenceRecordItem[];
  onReview?: (id: string) => void;
  attachmentActions?: AttachmentActions;
  disabled?: boolean;
  label?: string;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.workflow.evidence;
  return (
    <RecordList label={label} headingLevel="h2" empty={strings.workflow.noEvidence}>
      {items.map((item) => (
        <RecordRow
          key={item.id}
          title={item.title}
          headingLevel="h3"
          detail={[item.sourceLabel, item.dateLabel].filter(Boolean).join(" · ")}
          status={
            <StatusBadge tone={evidenceLabels[item.state].tone}>{strings.status.evidence[item.state]}</StatusBadge>
          }
          actions={
            item.reviewAllowed && onReview ? (
              <RecordCommand
                label={strings.common.review}
                disabled={disabled}
                name={strings.common.reviewItem(item.title)}
                onClick={() => onReview(item.id)}
              />
            ) : undefined
          }
        >
          {item.description && <Typography as="p">{item.description}</Typography>}
          {!!item.attachments?.length && (
            <AttachmentCollection
              label={strings.workflow.evidenceFiles(item.title)}
              items={item.attachments}
              actions={attachmentActions}
              readOnly
              disabled={disabled}
            />
          )}
        </RecordRow>
      ))}
    </RecordList>
  );
}
