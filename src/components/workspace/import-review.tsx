import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/choice";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { Stack, Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { DirectoryTable, type DirectoryColumn } from "./directory-table";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { QueryState } from "./query-state";
import { WorkspaceNotice } from "./notice";
import { EmptyState } from "./empty-state";
export type ImportPreviewRow = {
  id: string;
  label: string;
  sourceLabel?: string;
  state: "valid" | "duplicate" | "rejected" | "unreviewed";
  detail?: ReactNode;
};
const previewLabels: Record<ImportPreviewRow["state"], { label: string; tone: StatusTone }> = {
  valid: { label: "Valid", tone: "success" },
  duplicate: { label: "Duplicate", tone: "attention" },
  rejected: { label: "Rejected", tone: "danger" },
  unreviewed: { label: "Not reviewed", tone: "neutral" },
};
/** Validated input preview, never an import execution result. Caller owns parsing,
 * validation, scope, exact input revision and eligibility to execute. */
export function ImportPreview({
  rows,
  label = "Import preview",
  summary,
  confirmed,
  onConfirmedChange,
  onReview,
  canReview = false,
  pending = false,
  loading,
  error,
  onRetry,
  pagination,
}: {
  rows: readonly ImportPreviewRow[];
  label?: string;
  summary?: string;
  confirmed: boolean;
  onConfirmedChange: (value: boolean) => void;
  onReview: () => void;
  canReview?: boolean;
  pending?: boolean;
  loading?: string;
  error?: string;
  onRetry?: () => void;
  pagination?: ReactNode;
}) {
  const locked = pending || !!loading || !!error;
  const columns: DirectoryColumn<ImportPreviewRow>[] = [
    {
      id: "source",
      title: "Source record",
      render: (item) => (
        <div>
          {item.label}
          {item.sourceLabel && <p className="text-xs text-muted-foreground">{item.sourceLabel}</p>}
        </div>
      ),
    },
    {
      id: "state",
      title: "Validation",
      render: (item) => (
        <StatusBadge tone={previewLabels[item.state].tone}>{previewLabels[item.state].label}</StatusBadge>
      ),
    },
    { id: "detail", title: "Details", render: (item) => item.detail ?? "—" },
  ];
  return (
    <section aria-label={label} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {label}
        </Typography>
        <QueryState loading={loading} error={error} onRetry={onRetry}>
          {summary && (
            <Typography as="p" variant="caption">
              {summary}
            </Typography>
          )}
          <p role="status" className="text-sm">
            Displayed rows:{" "}
            {(["valid", "duplicate", "rejected", "unreviewed"] as const)
              .map(
                (state) =>
                  rows.filter((row) => row.state === state).length + " " + previewLabels[state].label.toLowerCase(),
              )
              .join(", ")}
            .
          </p>
          <DirectoryTable<ImportPreviewRow>
            label={label + " records"}
            caption="Reported validation, not completed imports"
            rows={rows}
            columns={columns}
            rowKey={(row) => row.id}
            pagination={pagination}
            empty={<EmptyState title="No validation results" />}
          />
          <label className="flex items-start gap-2 text-sm">
            <Checkbox
              checked={confirmed}
              disabled={locked || !canReview}
              onChange={(e) => onConfirmedChange(e.target.checked)}
            />
            I reviewed the validation results for this import.
          </label>
          <Button disabled={locked || !canReview || !confirmed} className="self-start" onClick={onReview}>
            Review import action
          </Button>
        </QueryState>
      </Stack>
    </section>
  );
}
export type ReconciliationCandidate = { id: string; label: string; detail?: string; disabled?: boolean };
export type IdentityReconciliationRecord = {
  id: string;
  sourceLabel: string;
  sourceReference?: string;
  state: "unmatched" | "ambiguous" | "matched" | "approved" | "unavailable";
  candidates: readonly ReconciliationCandidate[];
};
const reconciliationLabels: Record<IdentityReconciliationRecord["state"], string> = {
  unmatched: "Unmatched",
  ambiguous: "Ambiguous",
  matched: "Candidate identified",
  approved: "Mapping approved",
  unavailable: "Unavailable",
};
/** Explicit external-to-existing-identity review. Never suggests or auto-approves a match. */
export function IdentityReconciliationPanel({
  record,
  selectedId,
  onSelect,
  confirmed,
  onConfirmedChange,
  onApprove,
  canApprove = false,
  pending = false,
  error,
}: {
  record: IdentityReconciliationRecord;
  selectedId: string;
  onSelect: (id: string) => void;
  confirmed: boolean;
  onConfirmedChange: (value: boolean) => void;
  onApprove: () => void;
  canApprove?: boolean;
  pending?: boolean;
  error?: string;
}) {
  const id = useId(),
    selected = record.candidates.find((item) => item.id === selectedId && !item.disabled);
  const locked = pending || !canApprove || record.state === "unavailable" || record.state === "approved";
  return (
    <section aria-labelledby={id} className="min-w-0 border border-border bg-card p-3">
      <Stack>
        <Typography id={id} as="h2" variant="subheading">
          Identity reconciliation
        </Typography>
        <Inline justify="between">
          <Typography as="p" className="font-semibold">
            {record.sourceLabel}
          </Typography>
          <StatusBadge>{reconciliationLabels[record.state]}</StatusBadge>
        </Inline>
        {record.sourceReference && (
          <Typography as="p" variant="caption">
            {record.sourceReference}
          </Typography>
        )}
        {record.state === "unavailable" ? (
          <WorkspaceNotice tone="attention">Identity source unavailable. Review cannot proceed.</WorkspaceNotice>
        ) : (
          <>
            <Field label="Existing identity">
              <Select
                value={selectedId}
                disabled={locked}
                onChange={(e) => {
                  onConfirmedChange(false);
                  onSelect(e.target.value);
                }}
              >
                <option value="">Choose an existing identity</option>
                {selectedId && !record.candidates.some((item) => item.id === selectedId) && (
                  <option value={selectedId} disabled>
                    Previous identity unavailable
                  </option>
                )}
                {record.candidates.map((item) => (
                  <option key={item.id} value={item.id} disabled={item.disabled}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </Field>
            {selected?.detail && (
              <Typography as="p" variant="caption">
                {selected.detail}
              </Typography>
            )}
            {record.state !== "approved" && (
              <>
                <label className="flex gap-2 text-sm">
                  <Checkbox
                    checked={confirmed}
                    disabled={locked || !selected}
                    onChange={(e) => onConfirmedChange(e.target.checked)}
                  />
                  I confirm the selected identity matches this source record.
                </label>
                <Button
                  disabled={locked || !selected || !confirmed}
                  className="self-start"
                  loading={pending}
                  loadingLabel="Submitting…"
                  onClick={onApprove}
                >
                  Approve mapping
                </Button>
              </>
            )}
          </>
        )}
        {error && <WorkspaceNotice tone="danger">{error}</WorkspaceNotice>}
        <Typography as="p" variant="caption" tone="muted">
          Identity mapping does not create enrollment, access or other relationships.
        </Typography>
      </Stack>
    </section>
  );
}
