import type {
  CollectionColumnOption,
  CollectionExportDraft,
  CollectionOperationItem,
  ExportFormat,
  ImportMappingField,
  ImportSourceColumn,
} from "./collection-operations";
import type { ReactNode } from "react";
import type { DirectoryColumn } from "./directory-table";
import type { StatusTone } from "./workspace-panel";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type CollectionOperationsControls = {
  useBrentwood: typeof import("../ui/full-context").useBrentwood;
  Stack: typeof import("../ui/layout").Stack;
  Checkbox: typeof import("../ui/choice").Checkbox;
  Typography: typeof import("../ui/typography").Typography;
  Inline: typeof import("../ui/layout").Inline;
  RecordCommand: typeof import("./record-command").RecordCommand;
  StatusBadge: typeof import("./workspace-panel").StatusBadge;
  Notice: typeof import("./notice").Notice;
  Button: typeof import("../ui/button").Button;
  DirectoryTable: typeof import("./directory-table").DirectoryTable;
  EmptyState: typeof import("./empty-state").EmptyState;
  Field: typeof import("../ui/field").Field;
  Select: typeof import("../ui/select").Select;
};

export type ColumnConfigurationContentProps = {
  columns: readonly CollectionColumnOption[];
  visible: readonly string[];
  onChange: (ids: readonly string[]) => void;
  disabled?: boolean;
};
export type CollectionOperationResultsContentProps = {
  label?: string;
  items: readonly CollectionOperationItem[];
  totalLabel?: string;
  onRetry?: (ids: readonly string[]) => void;
  disabled?: boolean;
  pagination?: ReactNode;
};
export type ImportColumnMappingContentProps = {
  fields: readonly ImportMappingField[];
  sourceColumns: readonly ImportSourceColumn[];
  mapping: Readonly<Record<string, string>>;
  onChange: (mapping: Record<string, string>) => void;
  disabled?: boolean;
};
export type CollectionExportFieldsContentProps = {
  value: CollectionExportDraft;
  onChange: (value: CollectionExportDraft) => void;
  formats: readonly ExportFormat[];
  columns: readonly CollectionColumnOption[];
  allowedScopes: readonly CollectionExportDraft["scope"][];
  scopeDetails?: Partial<Record<CollectionExportDraft["scope"], string>>;
  disabled?: boolean;
  error?: string;
};

export function ColumnConfiguration({
  controls,
  columns,
  visible,
  onChange,
  disabled = false,
}: ColumnConfigurationContentProps & { controls: CollectionOperationsControls }) {
  const { useBrentwood, Stack, Checkbox, Typography, Inline, RecordCommand } = controls;
  const { strings } = useBrentwood();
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
    <fieldset disabled={disabled} className="min-w-0 space-y-[var(--space-standard)]">
      <legend data-type="subheading" className="v7-type">
        {strings.collection.columns}
      </legend>
      <Stack gap="compact">
        {columns.map((column) => (
          <label
            key={column.id}
            data-type="body"
            className="v7-type flex min-h-11 items-center gap-[var(--space-compact)]"
          >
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
        {strings.collection.columnOrder}
      </Typography>
      <ol className="divide-y divide-border border border-border">
        {visible.map((id, index) => {
          const column = selected.find((item) => item.id === id);
          if (!column) return null;
          return (
            <li key={id} className="min-w-0 p-[var(--space-compact)]">
              <Inline justify="between">
                <span className="min-w-0 [overflow-wrap:anywhere]">{column.label}</span>
                <Inline>
                  <RecordCommand
                    label={strings.common.moveUp}
                    name={strings.common.moveItemUp(column.label)}
                    disabled={disabled || index === 0}
                    onClick={() => move(id, -1)}
                  />
                  <RecordCommand
                    label={strings.common.moveDown}
                    name={strings.common.moveItemDown(column.label)}
                    disabled={disabled || index === visible.length - 1}
                    onClick={() => move(id, 1)}
                  />
                </Inline>
              </Inline>
            </li>
          );
        })}
      </ol>
    </fieldset>
  );
}

const resultLabels: Record<CollectionOperationItem["state"], { tone: StatusTone }> = {
  pending: { tone: "neutral" },
  succeeded: { tone: "success" },
  failed: { tone: "danger" },
  skipped: { tone: "neutral" },
};

export function CollectionOperationResults({
  controls,
  label: labelProp,
  items,
  totalLabel,
  onRetry,
  disabled = false,
  pagination,
}: CollectionOperationResultsContentProps & { controls: CollectionOperationsControls }) {
  const { useBrentwood, StatusBadge, Stack, Typography, Notice, Button, DirectoryTable, EmptyState } = controls;
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.collection.operationResults;
  const retryable = items.filter((item) => item.state === "failed" && item.retryAllowed).map((item) => item.id);
  const count = (state: CollectionOperationItem["state"]) => items.filter((item) => item.state === state).length;
  const columns: DirectoryColumn<CollectionOperationItem>[] = [
    { id: "record", title: strings.collection.columnRecord, render: (item) => item.label },
    {
      id: "state",
      title: strings.collection.columnResult,
      render: (item) => (
        <StatusBadge tone={resultLabels[item.state].tone}>{strings.status.result[item.state]}</StatusBadge>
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
        {totalLabel && (
          <Typography as="p" variant="caption" tone="muted">
            {totalLabel}
          </Typography>
        )}
        <Typography as="p" role="status" variant="body">
          {strings.collection.resultCounts({
            succeeded: count("succeeded"),
            failed: count("failed"),
            pending: count("pending"),
            skipped: count("skipped"),
          })}
        </Typography>
        {count("failed") > 0 && (
          <Notice tone="attention" announcement="off">
            {strings.collection.someFailed}
          </Notice>
        )}
        {onRetry && retryable.length > 0 && (
          <Button variant="outline" className="self-start" disabled={disabled} onClick={() => onRetry(retryable)}>
            {strings.collection.retryFailures(retryable.length)}
          </Button>
        )}
        <DirectoryTable
          label={label + " table"}
          caption={strings.collection.outcomes}
          rows={items}
          columns={columns}
          rowKey={(item) => item.id}
          pagination={pagination}
          empty={<EmptyState kind="matches" title={strings.collection.noResults} />}
        />
      </Stack>
    </section>
  );
}

export function ImportColumnMapping({
  controls,
  fields,
  sourceColumns,
  mapping,
  onChange,
  disabled = false,
}: ImportColumnMappingContentProps & { controls: CollectionOperationsControls }) {
  const { useBrentwood, Typography, Field, Select } = controls;
  const { strings } = useBrentwood();
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-[var(--space-standard)]">
      <legend data-type="subheading" className="v7-type">
        {strings.collection.mapColumns}
      </legend>
      {!fields.length && (
        <Typography as="p" tone="muted">
          {strings.collection.noTargetFields}
        </Typography>
      )}
      {fields.map((field) => (
        <Field key={field.id} label={field.label} required={field.required} error={field.error}>
          <Select
            value={mapping[field.id] ?? ""}
            disabled={disabled}
            onChange={(event) => onChange({ ...mapping, [field.id]: event.target.value })}
          >
            <option value="">{strings.collection.notMapped}</option>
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

export function CollectionExportFields({
  controls,
  value,
  onChange,
  formats,
  columns,
  allowedScopes,
  scopeDetails = {},
  disabled = false,
  error,
}: CollectionExportFieldsContentProps & { controls: CollectionOperationsControls }) {
  const { useBrentwood, Field, Select, Typography } = controls;
  const { strings } = useBrentwood();
  const labels = {
    selected: strings.collection.scopeSelected,
    filtered: strings.collection.scopeFiltered,
    all: strings.collection.scopeAll,
  };
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-[var(--space-standard)]">
      <legend data-type="subheading" className="v7-type">
        {strings.collection.exportConfiguration}
      </legend>
      <Field label={strings.collection.exportFormat}>
        <Select value={value.format} onChange={(event) => onChange({ ...value, format: event.target.value })}>
          <option value="">{strings.collection.chooseFormat}</option>
          {formats.map((format) => (
            <option key={format.id} value={format.id} disabled={format.disabled}>
              {format.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={strings.collection.exportScope} error={error}>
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
        controls={controls}
        columns={columns}
        visible={value.columns}
        onChange={(ids) => onChange({ ...value, columns: ids })}
        disabled={disabled}
      />
    </fieldset>
  );
}
