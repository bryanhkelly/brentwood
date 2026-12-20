import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";
import {
  DocumentUploadField,
  documentDetailFields,
  documentDetailLabel,
  type DocumentDetailField,
  type DocumentDetailsDraft,
  type DocumentTypeOption,
  type DocumentUploadProgress,
} from "./document-upload-field";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordFacts } from "./record-layout";
import { RecordList, RecordRow } from "./record-list";
import { Panel, StatusBadge } from "./workspace-panel";

/** A tracked document's standing by the owner's calendar date. */
export type TrackedDocumentStatus = "valid" | "expiring" | "expired";

/** A document someone or something keeps, with dates already formatted by the caller. */
export type TrackedDocument = {
  id: string;
  title: string;
  /** The document type's label, such as "Fire inspection" or "First aid certificate". */
  typeLabel: string;
  issuer?: string | undefined;
  referenceNumber?: string | undefined;
  issuedOn?: string | undefined;
  /** "No expiry" when the document does not expire. */
  expiresOn: string;
  status: TrackedDocumentStatus;
  /** A plain phrase such as "Expires in 10 days" or "Expired 3 days ago". */
  statusDetail: string;
  notes?: string | undefined;
  /** The name of the stored copy, when the document has one. */
  fileName?: string | undefined;
};

/** The form's typed details and the chosen file; the caller parses and validates them. */
export type TrackedDocumentDraft = DocumentDetailsDraft & { file: File | null };

export type DocumentRegisterProps = {
  /** The panel title, such as "Documents and compliance" or "Certifications". */
  title: string;
  description?: string | undefined;
  /** Names the list for assistive technology, such as "Site documents". */
  listLabel: string;
  state: QueryViewState;
  onRetry?: () => void;
  summary?: { valid: number; expiring: number; expired: number; missing: number } | undefined;
  documents: readonly TrackedDocument[];
  /** Advised document types with no current record, in the caller's order. */
  missing: readonly { key: string; label: string }[];
  /** Shown above the missing documents, such as why they are advised. */
  missingNote?: ReactNode;
  /** Shown when nothing is recorded. */
  emptyDescription?: string;
  /** Present for people who may record documents. */
  form?:
    | (AdministrationFormState<TrackedDocumentDraft> & {
        types: readonly DocumentTypeOption[];
        /** Where the chosen file's upload and malware check stand. */
        progress?: DocumentUploadProgress | undefined;
        /** The file stored with the document being updated. */
        currentFile?: { name: string; href?: string | undefined } | undefined;
        /** The title of the document being updated; absent while recording a new one. */
        editing?: string | undefined;
        onCancelEdit?: () => void;
      })
    | undefined;
  /** Shown with the form. */
  formDescription?: string | undefined;
  /** Native accept list for the attached copy, such as "application/pdf,image/*". */
  accept?: string | undefined;
  /** Guidance under the file input, such as the size limit. */
  fileDescription?: string | undefined;
  /** Opens a document's stored copy, such as through a short-lived signed link the caller fetches. */
  onOpenFile?: ((id: string) => void) | undefined;
  /** The document whose copy is being opened. */
  openingFileId?: string | undefined;
  /** Shown in place of the form when it is absent. */
  formUnavailable?: string | undefined;
  /** Starts updating a document in the form. */
  onEdit?: ((id: string) => void) | undefined;
  /** Starts recording an advised document that is missing. */
  onRecordMissing?: ((key: string) => void) | undefined;
  /** Archives a document that no longer applies. */
  onArchive?: ((id: string) => void) | undefined;
  /** The document whose archive is in progress. */
  archivingId?: string | undefined;
};

const statusTone = { valid: "success", expiring: "attention", expired: "danger" } as const;
const statusLabel = { valid: "Current", expiring: "Expiring soon", expired: "Expired" } as const;

/**
 * Documents with an issue date, an expiry date and a reminder window, such as a site's permits and insurance or
 * a person's certifications: a summary, the advised documents that are missing, the documents with their status,
 * and a form to record or update one. The caller computes status and owns the commands.
 */
export function DocumentRegister({
  title,
  description,
  listLabel,
  state,
  onRetry,
  summary,
  documents,
  missing,
  missingNote,
  emptyDescription = "Documents appear here once they are recorded.",
  form,
  formDescription,
  accept,
  fileDescription,
  onOpenFile,
  openingFileId,
  formUnavailable = "Recording documents requires permission to manage them.",
  onEdit,
  onRecordMissing,
  onArchive,
  archivingId,
}: DocumentRegisterProps) {
  return (
    <Stack>
      <Panel title={title} description={description}>
        <QueryState state={state} onRetry={onRetry}>
          <Stack>
            {summary ? (
              <RecordFacts
                label={`${title} summary`}
                columns={2}
                items={[
                  { id: "valid", label: "Current", value: String(summary.valid) },
                  { id: "expiring", label: "Expiring soon", value: String(summary.expiring) },
                  { id: "expired", label: "Expired", value: String(summary.expired) },
                  { id: "missing", label: "Advised and missing", value: String(summary.missing) },
                ]}
              />
            ) : null}
            {missing.length ? (
              <Notice tone="attention">
                <Stack>
                  <span>
                    <strong>Advised and not yet recorded.</strong> {missingNote}
                  </span>
                  <RecordList label="Advised documents not yet recorded">
                    {missing.map((item) => (
                      <RecordRow
                        key={item.key}
                        title={item.label}
                        actions={
                          onRecordMissing && form ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              aria-label={`Record ${item.label}`}
                              onClick={() => onRecordMissing(item.key)}
                            >
                              Record
                            </Button>
                          ) : undefined
                        }
                      />
                    ))}
                  </RecordList>
                </Stack>
              </Notice>
            ) : null}
            {documents.length ? (
              <RecordList label={listLabel}>
                {documents.map((document) => (
                  <RecordRow
                    key={document.id}
                    title={document.title}
                    context={document.typeLabel}
                    detail={[
                      document.issuer,
                      document.referenceNumber ? `No. ${document.referenceNumber}` : undefined,
                      document.issuedOn ? `Issued ${document.issuedOn}` : undefined,
                      `Expires: ${document.expiresOn}`,
                      document.fileName ? `Copy: ${document.fileName}` : undefined,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                    status={
                      <StatusBadge tone={statusTone[document.status]}>
                        {statusLabel[document.status]}
                        {document.status === "valid" ? "" : ` · ${document.statusDetail}`}
                      </StatusBadge>
                    }
                    actions={
                      onEdit || onArchive || (onOpenFile && document.fileName) ? (
                        <Inline>
                          {onOpenFile && document.fileName ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`View copy of ${document.title}`}
                              loading={openingFileId === document.id}
                              onClick={() => onOpenFile(document.id)}
                            >
                              View copy
                            </Button>
                          ) : null}
                          {onEdit ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              aria-label={`Update ${document.title}`}
                              onClick={() => onEdit(document.id)}
                            >
                              Update
                            </Button>
                          ) : null}
                          {onArchive ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Archive ${document.title}`}
                              loading={archivingId === document.id}
                              onClick={() => onArchive(document.id)}
                            >
                              Archive
                            </Button>
                          ) : null}
                        </Inline>
                      ) : undefined
                    }
                  />
                ))}
              </RecordList>
            ) : (
              <EmptyState title="No documents recorded" description={emptyDescription} kind="records" />
            )}
          </Stack>
        </QueryState>
      </Panel>
      {form ? (
        <Panel title={form.editing ? `Update ${form.editing}` : "Record a document"} description={formDescription}>
          <TrackedDocumentForm state={form} accept={accept} fileDescription={fileDescription} />
        </Panel>
      ) : (
        <Notice tone="info">{formUnavailable}</Notice>
      )}
    </Stack>
  );
}

function TrackedDocumentForm({
  state,
  accept,
  fileDescription,
}: {
  state: NonNullable<DocumentRegisterProps["form"]>;
  accept: string | undefined;
  fileDescription: string | undefined;
}) {
  const id = useId();
  const { draft, onDraftChange } = state;
  const { file, ...details } = draft;
  const ids = Object.fromEntries(documentDetailFields.map((field) => [field, id + field])) as Record<
    DocumentDetailField,
    string
  >;
  return (
    <Stack>
      <AdministrationCommandForm
        label="Document"
        state={state}
        submitLabel={state.editing ? "Save document" : "Record document"}
        fields={[
          ...documentDetailFields.map((field) => ({ key: field, label: documentDetailLabel(field), id: ids[field] })),
          { key: "file", label: "Copy of the document", id: id + "file" },
        ]}
      >
        {(error) => (
          <DocumentUploadField
            label="Copy of the document"
            file={file}
            onFileChange={(next) => onDraftChange({ ...draft, file: next })}
            accept={accept}
            fileDescription={fileDescription}
            fileError={error("file")}
            currentFile={state.currentFile}
            progress={state.progress}
            disabled={state.command.kind === "pending"}
            details={{
              fields: documentDetailFields,
              draft: details,
              onChange: (next) => onDraftChange({ ...next, file }),
              errors: Object.fromEntries(documentDetailFields.map((field) => [field, error(field)])),
              types: state.types,
              required: ["remindDays"],
              ids,
            }}
          />
        )}
      </AdministrationCommandForm>
      {state.editing && state.onCancelEdit ? (
        <Inline>
          <Button variant="ghost" onClick={state.onCancelEdit} disabled={state.command.kind === "pending"}>
            Cancel update
          </Button>
        </Inline>
      ) : null}
    </Stack>
  );
}
