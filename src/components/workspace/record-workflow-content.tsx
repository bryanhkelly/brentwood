import { useId } from "react";
import type { EvidenceRecordItem, RecordComparisonField, RecordVersionItem, WorkflowDecision } from "./record-workflow";
import type { AttachmentActions } from "./file-uploader";
import type { StatusTone } from "./workspace-panel";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type RecordWorkflowControls = {
  useBrentwood: typeof import("../ui/full-context").useBrentwood;
  RecordList: typeof import("./record-list").RecordList;
  RecordRow: typeof import("./record-list").RecordRow;
  StatusBadge: typeof import("./workspace-panel").StatusBadge;
  RecordCommand: typeof import("./record-command").RecordCommand;
  Typography: typeof import("../ui/typography").Typography;
  RecordFacts: typeof import("./record-layout").RecordFacts;
  useFormValidation: typeof import("./form").useFormValidation;
  Stack: typeof import("../ui/layout").Stack;
  SelectionCard: typeof import("./selection-card").SelectionCard;
  Field: typeof import("../ui/field").Field;
  Textarea: typeof import("../ui/textarea").Textarea;
  Button: typeof import("../ui/button").Button;
  AttachmentCollection: typeof import("./file-uploader").AttachmentCollection;
};

export type RecordVersionHistoryContentProps = {
  items: readonly RecordVersionItem[];
  onView?: (id: string) => void;
  label?: string;
  disabled?: boolean;
};
export type RecordChangeComparisonContentProps = {
  fields: readonly RecordComparisonField[];
  beforeLabel?: string;
  afterLabel?: string;
  label?: string;
};
export type WorkflowDecisionFieldsContentProps = {
  decisions: readonly WorkflowDecision[];
  selectedId: string;
  onSelect: (id: string) => void;
  reason: string;
  onReasonChange: (value: string) => void;
  onReview: () => void;
  disabled?: boolean;
  error?: string;
};
export type EvidenceRecordCollectionContentProps = {
  items: readonly EvidenceRecordItem[];
  onReview?: (id: string) => void;
  attachmentActions?: AttachmentActions;
  disabled?: boolean;
  label?: string;
};

const versionLabels: Record<RecordVersionItem["state"], { tone: StatusTone }> = {
  draft: { tone: "neutral" },
  current: { tone: "success" },
  superseded: { tone: "neutral" },
  withdrawn: { tone: "neutral" },
};

export function RecordVersionHistory({
  controls,
  items,
  onView,
  label: labelProp,
  disabled = false,
}: RecordVersionHistoryContentProps & { controls: RecordWorkflowControls }) {
  const { useBrentwood, RecordList, RecordRow, StatusBadge, RecordCommand, Typography } = controls;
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

export function RecordChangeComparison({
  controls,
  fields,
  beforeLabel: beforeLabelProp,
  afterLabel: afterLabelProp,
  label: labelProp,
}: RecordChangeComparisonContentProps & { controls: RecordWorkflowControls }) {
  const { useBrentwood, RecordList, RecordRow, StatusBadge, RecordFacts } = controls;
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

export function WorkflowDecisionFields({
  controls,
  decisions,
  selectedId,
  onSelect,
  reason,
  onReasonChange,
  onReview,
  disabled = false,
  error,
}: WorkflowDecisionFieldsContentProps & { controls: RecordWorkflowControls }) {
  const { useBrentwood, useFormValidation, Stack, SelectionCard, Field, Textarea, Button } = controls;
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

const evidenceLabels: Record<EvidenceRecordItem["state"], { tone: StatusTone }> = {
  provided: { tone: "neutral" },
  verified: { tone: "success" },
  rejected: { tone: "danger" },
  unavailable: { tone: "attention" },
};

export function EvidenceRecordCollection({
  controls,
  items,
  onReview,
  attachmentActions,
  disabled = false,
  label: labelProp,
}: EvidenceRecordCollectionContentProps & { controls: RecordWorkflowControls }) {
  const { useBrentwood, RecordList, RecordRow, StatusBadge, RecordCommand, Typography, AttachmentCollection } =
    controls;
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
