import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { Checkbox } from "../ui/choice";
import { Stack, Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { DirectoryTable } from "./directory-table";
import { StatusBadge } from "./workspace-panel";
import { Notice } from "./notice";
import { EmptyState } from "./empty-state";
import { useBrentwood } from "../ui/full-context";
import { RecordCommand } from "./record-command";
import { DeferredContent } from "./deferred-feature-boundary";
import type {
  CollectionOperationsControls,
  ColumnConfigurationContentProps,
  CollectionOperationResultsContentProps,
  ImportColumnMappingContentProps,
  CollectionExportFieldsContentProps,
} from "./collection-operations-content";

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
  const { strings } = useBrentwood();
  const selected = views.find((view) => view.id === value);
  return (
    <Stack gap="compact">
      <Field label={strings.collection.savedView} description={selected?.description}>
        <Select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
          <option value="">{strings.collection.currentView}</option>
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
            {strings.collection.saveView}
          </Button>
        )}
        {onEdit && selected?.editable && (
          <Button variant="outline" disabled={disabled} onClick={() => onEdit(selected.id)}>
            {strings.collection.editView}
          </Button>
        )}
      </Inline>
    </Stack>
  );
}
export type CollectionColumnOption = { id: string; label: string; required?: boolean; disabled?: boolean };

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: CollectionOperationsControls = {
  useBrentwood,
  Stack,
  Checkbox,
  Typography,
  Inline,
  RecordCommand,
  StatusBadge,
  Notice,
  Button,
  DirectoryTable,
  EmptyState,
  Field,
  Select,
};

const loadColumnConfiguration = () =>
  import("./collection-operations-content").then((module) => ({ default: module.ColumnConfiguration }));
/** Visibility and order are controlled independently of actual table rendering. */
export function ColumnConfiguration(props: ColumnConfigurationContentProps) {
  return <DeferredContent load={loadColumnConfiguration} props={{ ...props, controls }} />;
}
export type CollectionOperationItem = {
  id: string;
  label: string;
  state: "pending" | "succeeded" | "failed" | "skipped";
  detail?: string;
  retryAllowed?: boolean;
};

const loadCollectionOperationResults = () =>
  import("./collection-operations-content").then((module) => ({ default: module.CollectionOperationResults }));
/** Counts only reported rows. The caller supplies authoritative totals if the window is partial. */
export function CollectionOperationResults(props: CollectionOperationResultsContentProps) {
  return <DeferredContent load={loadCollectionOperationResults} props={{ ...props, controls }} />;
}
export type ImportMappingField = { id: string; label: string; required?: boolean; error?: string };
export type ImportSourceColumn = { id: string; label: string };

const loadImportColumnMapping = () =>
  import("./collection-operations-content").then((module) => ({ default: module.ImportColumnMapping }));
/** Mapping choices are supplied from parsed source metadata; no file parsing or import execution. */
export function ImportColumnMapping(props: ImportColumnMappingContentProps) {
  return <DeferredContent load={loadImportColumnMapping} props={{ ...props, controls }} />;
}
export type ExportFormat = { id: string; label: string; disabled?: boolean };
export type CollectionExportDraft = {
  format: string;
  scope: "selected" | "filtered" | "all";
  columns: readonly string[];
};

const loadCollectionExportFields = () =>
  import("./collection-operations-content").then((module) => ({ default: module.CollectionExportFields }));
/** Explicit export scope, format and columns. No local export or permission inference. */
export function CollectionExportFields(props: CollectionExportFieldsContentProps) {
  return <DeferredContent load={loadCollectionExportFields} props={{ ...props, controls }} />;
}
