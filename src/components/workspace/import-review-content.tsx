import { useId } from "react";
import type { IdentityReconciliationRecord, ImportPreviewRow } from "./import-review";
import type { ReactNode } from "react";
import type { DirectoryColumn } from "./directory-table";
import type { StatusTone } from "./workspace-panel";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type ImportReviewControls = {
  useBrentwood: typeof import("../ui/full-context").useBrentwood;
  StatusBadge: typeof import("./workspace-panel").StatusBadge;
  Stack: typeof import("../ui/layout").Stack;
  Typography: typeof import("../ui/typography").Typography;
  QueryState: typeof import("./query-state").QueryState;
  pageQueryProps: typeof import("./window-state").pageQueryProps;
  DirectoryTable: typeof import("./directory-table").DirectoryTable;
  EmptyState: typeof import("./empty-state").EmptyState;
  CheckboxField: typeof import("./checkbox-field").CheckboxField;
  Button: typeof import("../ui/button").Button;
  Inline: typeof import("../ui/layout").Inline;
  Notice: typeof import("./notice").Notice;
  Field: typeof import("../ui/field").Field;
  Select: typeof import("../ui/select").Select;
};

export type ImportPreviewContentProps = {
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
};
export type IdentityReconciliationPanelContentProps = {
  record: IdentityReconciliationRecord;
  selectedId: string;
  onSelect: (id: string) => void;
  confirmed: boolean;
  onConfirmedChange: (value: boolean) => void;
  onApprove: () => void;
  canApprove?: boolean;
  pending?: boolean;
  error?: string;
};

const previewTones: Record<ImportPreviewRow["state"], StatusTone> = {
  valid: "success",
  duplicate: "attention",
  rejected: "danger",
  unreviewed: "neutral",
};

export function ImportPreview({
  controls,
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
}: ImportPreviewContentProps & { controls: ImportReviewControls }) {
  const {
    useBrentwood,
    StatusBadge,
    Stack,
    Typography,
    QueryState,
    pageQueryProps,
    DirectoryTable,
    EmptyState,
    CheckboxField,
    Button,
  } = controls;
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
        <QueryState {...pageQueryProps(loading, error, loading, "table", onRetry)}>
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
          <CheckboxField
            checked={confirmed}
            disabled={locked || !canReview}
            onChange={(e) => onConfirmedChange(e.target.checked)}
            label={strings.imports.confirmReviewed}
          />
          <Button disabled={locked || !canReview || !confirmed} className="self-start" onClick={onReview}>
            {strings.imports.reviewAction}
          </Button>
        </QueryState>
      </Stack>
    </section>
  );
}

export function IdentityReconciliationPanel({
  controls,
  record,
  selectedId,
  onSelect,
  confirmed,
  onConfirmedChange,
  onApprove,
  canApprove = false,
  pending = false,
  error,
}: IdentityReconciliationPanelContentProps & { controls: ImportReviewControls }) {
  const { useBrentwood, Stack, Typography, Inline, StatusBadge, Notice, Field, Select, CheckboxField, Button } =
    controls;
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
                <CheckboxField
                  checked={confirmed}
                  disabled={locked || !selected}
                  onChange={(e) => onConfirmedChange(e.target.checked)}
                  label={strings.imports.confirmIdentity}
                />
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
