import { useId } from "react";
import type { DocumentDetailField, DocumentDetailsDraft, DocumentUploadFieldProps } from "./document-upload-field";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type DocumentUploadFieldControls = {
  Field: typeof import("../ui/field").Field;
  detailLabels: Record<DocumentDetailField, string>;
  Input: typeof import("../ui/input").Input;
  Stack: typeof import("../ui/layout").Stack;
  Grid: typeof import("../ui/layout").Grid;
  Select: typeof import("../ui/select").Select;
  Textarea: typeof import("../ui/textarea").Textarea;
  Inline: typeof import("../ui/layout").Inline;
  Typography: typeof import("../ui/typography").Typography;
  Link: typeof import("../ui/link").Link;
  FileSelectionField: typeof import("./file-selection-field").FileSelectionField;
  StatusBadge: typeof import("./workspace-panel").StatusBadge;
  ProgressBar: typeof import("../ui/progress").ProgressBar;
};

const progressLabel = {
  preparing: "Preparing the file",
  uploading: "Uploading",
  scanning: "Checking the file for malware",
  complete: "Uploaded and checked",
} as const;

export function DocumentUploadField({
  controls,
  label,
  file,
  onFileChange,
  accept,
  fileDescription,
  fileRequired = false,
  fileError,
  currentFile,
  progress = { kind: "idle" },
  disabled = false,
  details,
}: DocumentUploadFieldProps & { controls: DocumentUploadFieldControls }) {
  const {
    Field,
    detailLabels,
    Input,
    Stack,
    Grid,
    Select,
    Textarea,
    Inline,
    Typography,
    Link,
    FileSelectionField,
    StatusBadge,
    ProgressBar,
  } = controls;
  const id = useId();
  const busy = ["preparing", "uploading", "scanning"].includes(progress.kind);
  const off = disabled || busy;
  const shown = (field: DocumentDetailField) => details?.fields.includes(field) ?? false;
  const fieldId = (field: DocumentDetailField) => details?.ids?.[field] ?? id + field;
  const required = (field: DocumentDetailField) =>
    field === "documentType" || field === "title" || (details?.required?.includes(field) ?? false);
  const set = (change: Partial<DocumentDetailsDraft>) => details?.onChange({ ...details.draft, ...change });
  const groups = [...new Set((details?.types ?? []).map((type) => type.group))];
  const text = (field: "title" | "issuer" | "referenceNumber", maxLength: number) =>
    shown(field) && details ? (
      <Field label={detailLabels[field]} required={required(field)} error={details.errors?.[field]}>
        <Input
          id={fieldId(field)}
          required={required(field)}
          maxLength={maxLength}
          disabled={off}
          value={details.draft[field]}
          onChange={(event) => set({ [field]: event.target.value })}
        />
      </Field>
    ) : null;
  const date = (field: "issuedOn" | "expiresOn", description?: string) =>
    shown(field) && details ? (
      <Field
        label={detailLabels[field]}
        required={required(field)}
        error={details.errors?.[field]}
        description={description}
      >
        <Input
          id={fieldId(field)}
          type="date"
          required={required(field)}
          disabled={off}
          value={details.draft[field]}
          onChange={(event) => set({ [field]: event.target.value })}
        />
      </Field>
    ) : null;
  return (
    <Stack>
      {details ? (
        <Grid columns={2}>
          {shown("documentType") ? (
            <Field label={detailLabels.documentType} required error={details.errors?.documentType}>
              <Select
                id={fieldId("documentType")}
                required
                disabled={off}
                value={details.draft.documentType}
                onChange={(event) => {
                  const type = details.types?.find((item) => item.value === event.target.value);
                  const untouched =
                    !details.draft.title || (details.types ?? []).some((item) => item.label === details.draft.title);
                  set({
                    documentType: event.target.value,
                    ...(type && untouched && type.value !== "other" ? { title: type.label } : {}),
                  });
                }}
              >
                <option value="">Select a type</option>
                {groups.map((group) => (
                  <optgroup key={group} label={group}>
                    {(details.types ?? [])
                      .filter((type) => type.group === group)
                      .map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </Select>
            </Field>
          ) : null}
          {text("title", 120)}
          {text("issuer", 200)}
          {text("referenceNumber", 120)}
          {date("issuedOn")}
          {date("expiresOn", shown("remindDays") ? "Leave empty if it does not expire." : undefined)}
          {shown("remindDays") ? (
            <Field label={detailLabels.remindDays} required error={details.errors?.remindDays}>
              <Input
                id={fieldId("remindDays")}
                type="number"
                min={0}
                max={365}
                disabled={off}
                value={details.draft.remindDays}
                onChange={(event) => set({ remindDays: event.target.value })}
              />
            </Field>
          ) : null}
        </Grid>
      ) : null}
      {shown("notes") && details ? (
        <Field label={detailLabels.notes} error={details.errors?.notes}>
          <Textarea
            id={fieldId("notes")}
            maxLength={2000}
            disabled={off}
            value={details.draft.notes}
            onChange={(event) => set({ notes: event.target.value })}
          />
        </Field>
      ) : null}
      {currentFile && !file ? (
        <Inline>
          <Typography as="p" variant="caption" className="[overflow-wrap:anywhere]">
            Stored file: {currentFile.href ? <Link href={currentFile.href}>{currentFile.name}</Link> : currentFile.name}
          </Typography>
        </Inline>
      ) : null}
      <FileSelectionField
        label={label}
        accept={accept}
        file={file}
        onChange={onFileChange}
        disabled={off}
        required={fileRequired}
        description={fileDescription}
        error={fileError}
      />
      {progress.kind === "failed" ? (
        <StatusBadge tone="danger">{progress.detail}</StatusBadge>
      ) : progress.kind !== "idle" ? (
        <Stack gap="compact">
          <Inline>
            <StatusBadge tone={progress.kind === "complete" ? "success" : "info"}>
              {progressLabel[progress.kind]}
            </StatusBadge>
          </Inline>
          {progress.kind === "uploading" && progress.progress !== undefined ? (
            <ProgressBar value={progress.progress} label={progressLabel.uploading} />
          ) : null}
        </Stack>
      ) : null}
    </Stack>
  );
}
