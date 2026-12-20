import { useId } from "react";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { ProgressBar } from "../ui/progress";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { FileSelectionField } from "./file-selection-field";
import { StatusBadge } from "./workspace-panel";

/** The details a document can carry besides its file. Dates are YYYY-MM-DD as typed. */
export type DocumentDetailsDraft = {
  documentType: string;
  title: string;
  issuer: string;
  referenceNumber: string;
  issuedOn: string;
  expiresOn: string;
  /** Days before expiry to remind, as typed. */
  remindDays: string;
  notes: string;
};

export type DocumentDetailField = keyof DocumentDetailsDraft;

/** Every detail, in the order the field shows them. */
export const documentDetailFields: readonly DocumentDetailField[] = [
  "documentType",
  "title",
  "issuer",
  "referenceNumber",
  "issuedOn",
  "expiresOn",
  "remindDays",
  "notes",
];

/** A document type the field offers. `group` is the label of the group it is listed under. */
export type DocumentTypeOption = { value: string; label: string; group: string };

/**
 * Where an upload stands, reported by the caller: hashing the file, sending it, the malware scan, done, or
 * failed. The field never uploads by itself.
 */
export type DocumentUploadProgress =
  | { kind: "idle" }
  | { kind: "preparing" }
  | { kind: "uploading"; progress?: number | undefined }
  | { kind: "scanning" }
  | { kind: "complete" }
  | { kind: "failed"; detail: string };

const detailLabels: Record<DocumentDetailField, string> = {
  documentType: "Document type",
  title: "Title",
  issuer: "Issued by",
  referenceNumber: "Number",
  issuedOn: "Issued on",
  expiresOn: "Expires on",
  remindDays: "Remind days before expiry",
  notes: "Notes",
};

/** The label each detail is shown with, for a caller's validation summary. */
export function documentDetailLabel(field: DocumentDetailField): string {
  return detailLabels[field];
}

export type DocumentUploadFieldProps = {
  /** The file input's label, such as "Certificate copy" or "Attachment". */
  label: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  /** Native accept list, such as "application/pdf,image/*". */
  accept?: string | undefined;
  /** Guidance under the file input, such as the size limit. */
  fileDescription?: string | undefined;
  fileRequired?: boolean | undefined;
  fileError?: string | undefined;
  /** The file already stored with the document, kept unless a new one is chosen. */
  currentFile?: { name: string; href?: string | undefined } | undefined;
  progress?: DocumentUploadProgress | undefined;
  disabled?: boolean | undefined;
  /**
   * The document's details: which of them to show, the typed values and the messages for them. Absent for a
   * plain file upload. An expiry date with a reminder window makes the document trackable.
   */
  details?:
    | {
        fields: readonly DocumentDetailField[];
        draft: DocumentDetailsDraft;
        onChange: (draft: DocumentDetailsDraft) => void;
        errors?: Partial<Record<DocumentDetailField, string | undefined>> | undefined;
        /** Required when `documentType` is shown. */
        types?: readonly DocumentTypeOption[] | undefined;
        /** Details that must be filled. `documentType` and `title` are required whenever shown. */
        required?: readonly DocumentDetailField[] | undefined;
        /** Pre-built ids for a caller's validation summary to link to; generated otherwise. */
        ids?: Partial<Record<DocumentDetailField, string>> | undefined;
      }
    | undefined;
};

const progressLabel = {
  preparing: "Preparing the file",
  uploading: "Uploading",
  scanning: "Checking the file for malware",
  complete: "Uploaded and checked",
} as const;

/**
 * The common way to upload a document: the file, where its upload and malware check stand, the file already
 * stored, and optionally the document's details (type, title, issuer, number, issue and expiry dates, reminder
 * window and notes). Every document upload uses it; a plain attachment omits `details`. Transport, scanning and
 * persistence are the caller's.
 */
export function DocumentUploadField({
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
}: DocumentUploadFieldProps) {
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
