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
import { Notice } from "./notice";
import { EmptyState } from "./empty-state";
import { useBrentwood } from "../ui/provider";
export type ImportPreviewRow = {
  id: string;
  label: string;
  sourceLabel?: string;
  state: "valid" | "duplicate" | "rejected" | "unreviewed";
  detail?: ReactNode;
};
const previewTones: Record<ImportPreviewRow["state"], StatusTone> = {
  valid: "success",
  duplicate: "attention",
  rejected: "danger",
  unreviewed: "neutral",
};
/** Validated input preview, never an import execution result. Caller owns parsing,
 * validation, scope, exact input revision and eligibility to execute. */
export function ImportPreview({
  rows,
  label: labelProp,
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
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.imports.preview;
  const locked = pending || !!loading || !!error;
  const columns: DirectoryColumn<ImportPreviewRow>[] = [
    {
      id: "source",
      title: strings.imports.columnSource,
      render: (item) => (
        <div>
          {item.label}
          {item.sourceLabel && <p className="text-xs text-muted-foreground">{item.sourceLabel}</p>}
        </div>
      ),
    },
    {
      id: "state",
      title: strings.imports.columnValidation,
      render: (item) => (
        <StatusBadge tone={previewTones[item.state]}>{strings.imports.rowState[item.state]}</StatusBadge>
      ),
    },
    { id: "detail", title: strings.common.details, render: (item) => item.detail ?? "—" },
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
            {strings.imports.displayedRows({
              valid: rows.filter((row) => row.state === "valid").length,
              duplicate: rows.filter((row) => row.state === "duplicate").length,
              rejected: rows.filter((row) => row.state === "rejected").length,
              unreviewed: rows.filter((row) => row.state === "unreviewed").length,
            })}
          </p>
          <DirectoryTable<ImportPreviewRow>
            label={strings.imports.records(label)}
            caption={strings.imports.validationCaption}
            rows={rows}
            columns={columns}
            rowKey={(row) => row.id}
            pagination={pagination}
            empty={<EmptyState title={strings.imports.noValidation} />}
          />
          <label data-type="body" className="v7-type flex items-start gap-[var(--space-compact)]">
            <Checkbox
              checked={confirmed}
              disabled={locked || !canReview}
              onChange={(e) => onConfirmedChange(e.target.checked)}
            />
            {strings.imports.confirmReviewed}
          </label>
          <Button disabled={locked || !canReview || !confirmed} className="self-start" onClick={onReview}>
            {strings.imports.reviewAction}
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
  const { strings } = useBrentwood();
  const id = useId(),
    selected = record.candidates.find((item) => item.id === selectedId && !item.disabled);
  const locked = pending || !canApprove || record.state === "unavailable" || record.state === "approved";
  return (
    <section aria-labelledby={id} className="min-w-0 border border-border bg-card p-3">
      <Stack>
        <Typography id={id} as="h2" variant="subheading">
          {strings.imports.identityReconciliation}
        </Typography>
        <Inline justify="between">
          <Typography as="p" weight="strong">
            {record.sourceLabel}
          </Typography>
          <StatusBadge>{strings.status.reconciliation[record.state]}</StatusBadge>
        </Inline>
        {record.sourceReference && (
          <Typography as="p" variant="caption">
            {record.sourceReference}
          </Typography>
        )}
        {record.state === "unavailable" ? (
          <Notice tone="attention">{strings.imports.identitySourceUnavailable}</Notice>
        ) : (
          <>
            <Field label={strings.imports.existingIdentity}>
              <Select
                value={selectedId}
                disabled={locked}
                onChange={(e) => {
                  onConfirmedChange(false);
                  onSelect(e.target.value);
                }}
              >
                <option value="">{strings.imports.chooseIdentity}</option>
                {selectedId && !record.candidates.some((item) => item.id === selectedId) && (
                  <option value={selectedId} disabled>
                    {strings.imports.previousIdentityUnavailable}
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
                <label data-type="body" className="v7-type flex gap-[var(--space-compact)]">
                  <Checkbox
                    checked={confirmed}
                    disabled={locked || !selected}
                    onChange={(e) => onConfirmedChange(e.target.checked)}
                  />
                  {strings.imports.confirmIdentity}
                </label>
                <Button
                  disabled={locked || !selected || !confirmed}
                  className="self-start"
                  loading={pending}
                  loadingLabel={strings.common.submitting}
                  onClick={onApprove}
                >
                  {strings.imports.approveMapping}
                </Button>
              </>
            )}
          </>
        )}
        {error && <Notice tone="danger">{error}</Notice>}
        <Typography as="p" variant="caption" tone="muted">
          {strings.imports.mappingBoundary}
        </Typography>
      </Stack>
    </section>
  );
}
