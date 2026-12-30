import { useId } from "react";
import type { DocumentRegisterProps } from "./document-register";
import type { DocumentDetailField } from "./document-upload-field";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type DocumentRegisterControls = {
  Stack: typeof import("../ui/layout").Stack;
  Panel: typeof import("./workspace-panel").Panel;
  QueryState: typeof import("./query-state").QueryState;
  RecordFacts: typeof import("./record-layout").RecordFacts;
  Notice: typeof import("./notice").Notice;
  RecordList: typeof import("./record-list").RecordList;
  RecordRow: typeof import("./record-list").RecordRow;
  Button: typeof import("../ui/button").Button;
  StatusBadge: typeof import("./workspace-panel").StatusBadge;
  Inline: typeof import("../ui/layout").Inline;
  EmptyState: typeof import("./empty-state").EmptyState;
  documentDetailFields: typeof import("./document-upload-field").documentDetailFields;
  AdministrationCommandForm: typeof import("./administration-command-form").AdministrationCommandForm;
  documentDetailLabel: typeof import("./document-upload-field").documentDetailLabel;
  DocumentUploadField: typeof import("./document-upload-field").DocumentUploadField;
};

const statusTone = { valid: "success", expiring: "attention", expired: "danger" } as const;

const statusLabel = { valid: "Current", expiring: "Expiring soon", expired: "Expired" } as const;

export function DocumentRegister({
  controls,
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
}: DocumentRegisterProps & { controls: DocumentRegisterControls }) {
  const {
    Stack,
    Panel,
    QueryState,
    RecordFacts,
    Notice,
    RecordList,
    RecordRow,
    Button,
    StatusBadge,
    Inline,
    EmptyState,
  } = controls;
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
          <TrackedDocumentForm controls={controls} state={form} accept={accept} fileDescription={fileDescription} />
        </Panel>
      ) : (
        <Notice tone="info">{formUnavailable}</Notice>
      )}
    </Stack>
  );
}

function TrackedDocumentForm({
  controls,
  state,
  accept,
  fileDescription,
}: {
  state: NonNullable<DocumentRegisterProps["form"]>;
  accept: string | undefined;
  fileDescription: string | undefined;
} & { controls: DocumentRegisterControls }) {
  const {
    documentDetailFields,
    Stack,
    AdministrationCommandForm,
    documentDetailLabel,
    DocumentUploadField,
    Inline,
    Button,
  } = controls;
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
