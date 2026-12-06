import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { Checkbox } from "../ui/choice";
import { Stack, Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { DirectoryTable, type DirectoryColumn } from "./directory-table";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { WorkspaceNotice } from "./notice";
import { EmptyState } from "./empty-state";

export type SavedCollectionView = { id: string; label: string; description?: string; editable?: boolean };
/** View definitions and the active view are caller-owned. Does not persist filters. */
export function SavedViewPicker({
  views,
  value,
  onChange,
  onSave,
  onEdit,
  disabled = false,
}: {
  views: readonly SavedCollectionView[];
  value: string;
  onChange: (id: string) => void;
  onSave?: () => void;
  onEdit?: (id: string) => void;
  disabled?: boolean;
}) {
  const selected = views.find((view) => view.id === value);
  return (
    <Stack gap="compact">
      <Field label="Saved view" description={selected?.description}>
        <Select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
          <option value="">Current view</option>
          {views.map((view) => (
            <option key={view.id} value={view.id}>
              {view.label}
            </option>
          ))}
        </Select>
      </Field>
      <Inline>
        {onSave && (
          <Button variant="outline" disabled={disabled} onClick={onSave}>
            Save current view
          </Button>
        )}
        {onEdit && selected?.editable && (
          <Button variant="outline" disabled={disabled} onClick={() => onEdit(selected.id)}>
            Edit saved view
          </Button>
        )}
      </Inline>
    </Stack>
  );
}
export type CollectionColumnOption = { id: string; label: string; required?: boolean; disabled?: boolean };
/** Visibility and order are controlled independently of actual table rendering. */
export function ColumnConfiguration({
  columns,
  visible,
  onChange,
  disabled = false,
}: {
  columns: readonly CollectionColumnOption[];
  visible: readonly string[];
  onChange: (ids: readonly string[]) => void;
  disabled?: boolean;
}) {
  const selected = columns.filter((column) => visible.includes(column.id));
  function move(id: string, offset: number) {
    const index = visible.indexOf(id),
      next = index + offset;
    if (disabled || index < 0 || next < 0 || next >= visible.length) return;
    const ordered = [...visible];
    ordered.splice(index, 1);
    ordered.splice(next, 0, id);
    onChange(ordered);
  }
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3">
      <legend className="font-semibold">Columns</legend>
      <Stack gap="compact">
        {columns.map((column) => (
          <label key={column.id} className="flex min-h-11 items-center gap-2 text-sm">
            <Checkbox
              checked={visible.includes(column.id)}
              disabled={disabled || column.required || column.disabled}
              onChange={(event) =>
                onChange(event.target.checked ? [...visible, column.id] : visible.filter((id) => id !== column.id))
              }
            />
            <span>
              {column.label}
              {column.required ? " (required)" : column.disabled ? " (unavailable)" : ""}
            </span>
          </label>
        ))}
      </Stack>
      <Typography as="h3" variant="subheading">
        Visible column order
      </Typography>
      <ol className="divide-y divide-border border border-border">
        {visible.map((id, index) => {
          const column = selected.find((item) => item.id === id);
          if (!column) return null;
          return (
            <li key={id} className="min-w-0 p-2">
              <Inline justify="between">
                <span className="min-w-0 [overflow-wrap:anywhere]">{column.label}</span>
                <Inline>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={"Move up " + column.label}
                    disabled={disabled || index === 0}
                    onClick={() => move(id, -1)}
                  >
                    Move up
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={"Move down " + column.label}
                    disabled={disabled || index === visible.length - 1}
                    onClick={() => move(id, 1)}
                  >
                    Move down
                  </Button>
                </Inline>
              </Inline>
            </li>
          );
        })}
      </ol>
    </fieldset>
  );
}
export type CollectionOperationItem = {
  id: string;
  label: string;
  state: "pending" | "succeeded" | "failed" | "skipped";
  detail?: string;
  retryAllowed?: boolean;
};
const resultLabels: Record<CollectionOperationItem["state"], { label: string; tone: StatusTone }> = {
  pending: { label: "Pending", tone: "neutral" },
  succeeded: { label: "Succeeded", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  skipped: { label: "Skipped", tone: "neutral" },
};
/** Counts only reported rows. The caller supplies authoritative totals if the window is partial. */
export function CollectionOperationResults({
  label = "Operation results",
  items,
  totalLabel,
  onRetry,
  disabled = false,
  pagination,
}: {
  label?: string;
  items: readonly CollectionOperationItem[];
  totalLabel?: string;
  onRetry?: (ids: readonly string[]) => void;
  disabled?: boolean;
  pagination?: ReactNode;
}) {
  const retryable = items.filter((item) => item.state === "failed" && item.retryAllowed).map((item) => item.id);
  const count = (state: CollectionOperationItem["state"]) => items.filter((item) => item.state === state).length;
  const columns: DirectoryColumn<CollectionOperationItem>[] = [
    { id: "record", title: "Record", render: (item) => item.label },
    {
      id: "state",
      title: "Result",
      render: (item) => (
        <StatusBadge tone={resultLabels[item.state].tone}>{resultLabels[item.state].label}</StatusBadge>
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
        {totalLabel && (
          <Typography as="p" variant="caption" tone="muted">
            {totalLabel}
          </Typography>
        )}
        <Typography as="p" role="status" variant="body">
          Displayed results: {count("succeeded")} succeeded, {count("failed")} failed, {count("pending")} pending,{" "}
          {count("skipped")} skipped.
        </Typography>
        {count("failed") > 0 && (
          <WorkspaceNotice tone="attention" announcement="off">
            Some records failed. Review the reported details before retrying.
          </WorkspaceNotice>
        )}
        {onRetry && retryable.length > 0 && (
          <Button variant="outline" className="self-start" disabled={disabled} onClick={() => onRetry(retryable)}>
            Retry eligible failures ({retryable.length})
          </Button>
        )}
        <DirectoryTable
          label={label + " table"}
          caption="Reported record outcomes"
          rows={items}
          columns={columns}
          rowKey={(item) => item.id}
          pagination={pagination}
          empty={<EmptyState title="No results reported" />}
        />
      </Stack>
    </section>
  );
}
export type ImportMappingField = { id: string; label: string; required?: boolean; error?: string };
export type ImportSourceColumn = { id: string; label: string };
/** Mapping choices are supplied from parsed source metadata; no file parsing or import execution. */
export function ImportColumnMapping({
  fields,
  sourceColumns,
  mapping,
  onChange,
  disabled = false,
}: {
  fields: readonly ImportMappingField[];
  sourceColumns: readonly ImportSourceColumn[];
  mapping: Readonly<Record<string, string>>;
  onChange: (mapping: Record<string, string>) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3">
      <legend className="font-semibold">Map source columns</legend>
      {!fields.length && (
        <Typography as="p" tone="muted">
          No target fields supplied.
        </Typography>
      )}
      {fields.map((field) => (
        <Field key={field.id} label={field.label} required={field.required} error={field.error}>
          <Select
            value={mapping[field.id] ?? ""}
            disabled={disabled}
            onChange={(event) => onChange({ ...mapping, [field.id]: event.target.value })}
          >
            <option value="">Not mapped</option>
            {sourceColumns.map((column) => (
              <option key={column.id} value={column.id}>
                {column.label}
              </option>
            ))}
          </Select>
        </Field>
      ))}
    </fieldset>
  );
}
export type ExportFormat = { id: string; label: string; disabled?: boolean };
export type CollectionExportDraft = {
  format: string;
  scope: "selected" | "filtered" | "all";
  columns: readonly string[];
};
/** Explicit export scope, format and columns. No local export or permission inference. */
export function CollectionExportFields({
  value,
  onChange,
  formats,
  columns,
  allowedScopes,
  scopeDetails = {},
  disabled = false,
  error,
}: {
  value: CollectionExportDraft;
  onChange: (value: CollectionExportDraft) => void;
  formats: readonly ExportFormat[];
  columns: readonly CollectionColumnOption[];
  allowedScopes: readonly CollectionExportDraft["scope"][];
  scopeDetails?: Partial<Record<CollectionExportDraft["scope"], string>>;
  disabled?: boolean;
  error?: string;
}) {
  const labels = { selected: "Selected records", filtered: "Filtered records", all: "All authorized records" };
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3">
      <legend className="font-semibold">Export configuration</legend>
      <Field label="Export format">
        <Select value={value.format} onChange={(event) => onChange({ ...value, format: event.target.value })}>
          <option value="">Choose format</option>
          {formats.map((format) => (
            <option key={format.id} value={format.id} disabled={format.disabled}>
              {format.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Export scope" error={error}>
        <Select
          value={value.scope}
          onChange={(event) => onChange({ ...value, scope: event.target.value as CollectionExportDraft["scope"] })}
        >
          {(["selected", "filtered", "all"] as const).map((scope) => (
            <option key={scope} value={scope} disabled={!allowedScopes.includes(scope)}>
              {labels[scope]}
            </option>
          ))}
        </Select>
      </Field>
      {scopeDetails[value.scope] && (
        <Typography as="p" variant="caption" tone="muted">
          {scopeDetails[value.scope]}
        </Typography>
      )}
      <ColumnConfiguration
        columns={columns}
        visible={value.columns}
        onChange={(ids) => onChange({ ...value, columns: ids })}
        disabled={disabled}
      />
    </fieldset>
  );
}
