import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { RecordFacts } from "./record-layout";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { AttachmentCollection, type AttachmentItem, type AttachmentActions } from "./file-uploader";
import { EmptyState } from "./empty-state";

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
const versionLabels: Record<RecordVersionItem["state"], { label: string; tone: StatusTone }> = {
  draft: { label: "Draft", tone: "neutral" },
  current: { label: "Current", tone: "success" },
  superseded: { label: "Superseded", tone: "neutral" },
  withdrawn: { label: "Withdrawn", tone: "neutral" },
};
/** Historical identity and relationships are supplied by the authoritative reader, not inferred. */
export function RecordVersionHistory({
  items,
  onView,
  label = "Record versions",
  disabled = false,
}: {
  items: readonly RecordVersionItem[];
  onView?: (id: string) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <section aria-label={label} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {label}
        </Typography>
        {!items.length ? (
          <EmptyState title="No recorded versions" />
        ) : (
          <ol className="divide-y divide-border border border-border">
            {items.map((item) => (
              <li key={item.id} className="p-3 min-w-0">
                <Stack gap="compact">
                  <Inline justify="between" align="start">
                    <Typography as="h3" variant="subheading">
                      {item.label}
                    </Typography>
                    <StatusBadge tone={versionLabels[item.state].tone}>{versionLabels[item.state].label}</StatusBadge>
                  </Inline>
                  <Typography as="p" variant="caption" tone="muted">
                    {[item.dateLabel, item.authorLabel].filter(Boolean).join(" · ")}
                  </Typography>
                  {item.supersedesLabel && (
                    <Typography as="p" variant="caption">
                      Supersedes: {item.supersedesLabel}
                    </Typography>
                  )}
                  {item.reason && (
                    <Typography as="p" className="[overflow-wrap:anywhere]">
                      {item.reason}
                    </Typography>
                  )}
                  {item.viewAllowed && onView && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="self-start"
                      disabled={disabled}
                      aria-label={"View " + item.label}
                      onClick={() => onView(item.id)}
                    >
                      View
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
  beforeLabel = "Previous",
  afterLabel = "Proposed",
  label = "Record changes",
}: {
  fields: readonly RecordComparisonField[];
  beforeLabel?: string;
  afterLabel?: string;
  label?: string;
}) {
  return (
    <section aria-label={label} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {label}
        </Typography>
        {!fields.length ? (
          <EmptyState title="No changes supplied" />
        ) : (
          <ul className="divide-y divide-border border border-border">
            {fields.map((field) => (
              <li key={field.id} className="p-3 min-w-0">
                <Stack gap="compact">
                  <Inline justify="between">
                    <Typography as="h3" variant="subheading">
                      {field.label}
                    </Typography>
                    <StatusBadge tone={field.change === "unchanged" ? "neutral" : "info"}>
                      {field.change === "unchanged"
                        ? "Unchanged"
                        : field.change === "changed"
                          ? "Changed"
                          : field.change === "added"
                            ? "Added"
                            : "Removed"}
                    </StatusBadge>
                  </Inline>
                  <RecordFacts
                    columns={2}
                    items={[
                      { label: beforeLabel, value: field.before },
                      { label: afterLabel, value: field.after },
                    ]}
                  />
                </Stack>
              </li>
            ))}
          </ul>
        )}
      </Stack>
    </section>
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
  const selected = decisions.find((item) => item.id === selectedId);
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3">
      <legend className="font-semibold">Review decision</legend>
      <Stack gap="compact">
        {decisions.map((item) => (
          <div key={item.id} className="min-w-0 border border-border p-3">
            <Stack gap="compact">
              <Button
                variant={selectedId === item.id ? "outline-selected" : "outline"}
                disabled={disabled || !item.allowed}
                aria-pressed={selectedId === item.id}
                className="self-start"
                onClick={() => onSelect(item.id)}
              >
                {item.label}
              </Button>
              {item.description && (
                <Typography as="p" variant="caption">
                  {item.description}
                </Typography>
              )}
              {!item.allowed && (
                <Typography as="p" variant="caption" tone="muted">
                  {item.disabledReason ?? "Not available"}
                </Typography>
              )}
            </Stack>
          </div>
        ))}
      </Stack>
      {selected && (
        <Field label="Decision reason" required={selected.requiresReason} error={error}>
          <Textarea value={reason} rows={4} onChange={(event) => onReasonChange(event.target.value)} />
        </Field>
      )}
      <Button
        variant={selected?.destructive ? "destructive" : "default"}
        disabled={disabled || !selected?.allowed || Boolean(selected.requiresReason && !reason.trim())}
        onClick={onReview}
      >
        Review decision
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
const evidenceLabels: Record<EvidenceRecordItem["state"], { label: string; tone: StatusTone }> = {
  provided: { label: "Provided", tone: "neutral" },
  verified: { label: "Verified", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
  unavailable: { label: "Unavailable", tone: "attention" },
};
/** Source evidence and verification outcomes are displayed exactly as supplied. */
export function EvidenceRecordCollection({
  items,
  onReview,
  attachmentActions,
  disabled = false,
  label = "Evidence",
}: {
  items: readonly EvidenceRecordItem[];
  onReview?: (id: string) => void;
  attachmentActions?: AttachmentActions;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <section aria-label={label} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {label}
        </Typography>
        {!items.length ? (
          <EmptyState title="No evidence supplied" />
        ) : (
          items.map((item) => (
            <Surface key={item.id} tone="panel" padding="standard">
              <Stack gap="compact">
                <Inline justify="between" align="start">
                  <Typography as="h3" variant="subheading">
                    {item.title}
                  </Typography>
                  <StatusBadge tone={evidenceLabels[item.state].tone}>{evidenceLabels[item.state].label}</StatusBadge>
                </Inline>
                <Typography as="p" variant="caption" tone="muted">
                  {[item.sourceLabel, item.dateLabel].filter(Boolean).join(" · ")}
                </Typography>
                {item.description && (
                  <Typography as="p" className="[overflow-wrap:anywhere]">
                    {item.description}
                  </Typography>
                )}
                {!!item.attachments?.length && (
                  <AttachmentCollection
                    label={"Evidence files for " + item.title}
                    items={item.attachments}
                    actions={attachmentActions}
                    readOnly
                    disabled={disabled}
                  />
                )}
                {item.reviewAllowed && onReview && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="self-start"
                    disabled={disabled}
                    aria-label={"Review " + item.title}
                    onClick={() => onReview(item.id)}
                  >
                    Review
                  </Button>
                )}
              </Stack>
            </Surface>
          ))
        )}
      </Stack>
    </section>
  );
}
