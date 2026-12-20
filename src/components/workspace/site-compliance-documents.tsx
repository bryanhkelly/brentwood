import { useId } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordFacts } from "./record-layout";
import { RecordList, RecordRow } from "./record-list";
import { Panel, StatusBadge } from "./workspace-panel";

/** A document's standing by the site's calendar date. */
export type SiteComplianceStatus = "valid" | "expiring" | "expired";

/** A document the site keeps, with dates already formatted by the caller. */
export type SiteComplianceDocument = {
  id: string;
  title: string;
  /** The document type's label, such as "Fire inspection". */
  typeLabel: string;
  issuer?: string | undefined;
  referenceNumber?: string | undefined;
  issuedOn?: string | undefined;
  /** "No expiry" when the document does not expire. */
  expiresOn: string;
  status: SiteComplianceStatus;
  /** A plain phrase such as "Expires in 10 days" or "Expired 3 days ago". */
  statusDetail: string;
  notes?: string | undefined;
};

/** The form's typed text; the caller parses and validates it. Dates are YYYY-MM-DD. */
export type SiteComplianceDocumentDraft = {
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

export type SiteComplianceDocumentsProps = {
  state: QueryViewState;
  onRetry?: () => void;
  summary?: { valid: number; expiring: number; expired: number; missing: number } | undefined;
  documents: readonly SiteComplianceDocument[];
  /** Advised document types with no current record, in catalogue order. */
  missing: readonly { key: string; label: string }[];
  /** Present for people who may record documents. */
  form?:
    | (AdministrationFormState<SiteComplianceDocumentDraft> & {
        types: readonly { value: string; label: string; group: string }[];
        /** The title of the document being updated; absent while recording a new one. */
        editing?: string | undefined;
        onCancelEdit?: () => void;
      })
    | undefined;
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

const groupLabels: Record<string, string> = {
  building: "Building and safety",
  insurance: "Insurance and legal",
  minors: "Programs with minors",
  health: "Food and health",
  other: "Other",
};

/**
 * The permits, inspections, insurance and policies a site keeps, with expiry dates and reminders. Site
 * managers are reminded when a document enters its reminder window and again when it expires.
 */
export function SiteComplianceDocuments({
  state,
  onRetry,
  summary,
  documents,
  missing,
  form,
  onEdit,
  onRecordMissing,
  onArchive,
  archivingId,
}: SiteComplianceDocumentsProps) {
  return (
    <Stack>
      <Panel
        title="Documents and compliance"
        description="Certificates, inspections, insurance and policies the site keeps. You are reminded before each one expires."
      >
        <QueryState state={state} onRetry={onRetry}>
          <Stack>
            {summary ? (
              <RecordFacts
                label="Document summary"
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
                    <strong>Advised for this site.</strong> Sites like this one usually keep these. Requirements vary by
                    city, state and program, so check with your local authorities.
                  </span>
                  <RecordList label="Advised documents not yet recorded">
                    {missing.map((item) => (
                      <RecordRow
                        key={item.key}
                        title={item.label}
                        actions={
                          onRecordMissing && form ? (
                            <Button variant="secondary" size="sm" onClick={() => onRecordMissing(item.key)}>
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
              <RecordList label="Site documents">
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
                      onEdit || onArchive ? (
                        <Inline>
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
              <EmptyState
                title="No documents recorded"
                description="Record the site's certificate of occupancy, inspections and insurance to track their expiry."
                kind="records"
              />
            )}
          </Stack>
        </QueryState>
      </Panel>
      {form ? (
        <Panel
          title={form.editing ? `Update ${form.editing}` : "Record a document"}
          description="Attaching a scanned copy comes in a later release; record the details and dates now."
        >
          <ComplianceDocumentForm state={form} />
        </Panel>
      ) : (
        <Notice tone="info">Recording documents requires permission to manage this site.</Notice>
      )}
    </Stack>
  );
}

function ComplianceDocumentForm({ state }: { state: NonNullable<SiteComplianceDocumentsProps["form"]> }) {
  const id = useId();
  const pending = state.command.kind === "pending";
  const { draft, onDraftChange } = state;
  const set = (change: Partial<SiteComplianceDocumentDraft>) => onDraftChange({ ...draft, ...change });
  const groups = [...new Set(state.types.map((type) => type.group))];
  return (
    <Stack>
      <AdministrationCommandForm
        label="Site document"
        state={state}
        submitLabel={state.editing ? "Save document" : "Record document"}
        fields={[
          { key: "documentType", label: "Document type", id: id + "type" },
          { key: "title", label: "Title", id: id + "title" },
          { key: "issuer", label: "Issued by", id: id + "issuer" },
          { key: "referenceNumber", label: "Number", id: id + "reference" },
          { key: "issuedOn", label: "Issued on", id: id + "issued" },
          { key: "expiresOn", label: "Expires on", id: id + "expires" },
          { key: "remindDays", label: "Remind days before expiry", id: id + "remind" },
          { key: "notes", label: "Notes", id: id + "notes" },
        ]}
      >
        {(error) => (
          <>
            <Field label="Document type" required error={error("documentType")}>
              <Select
                id={id + "type"}
                required
                disabled={pending}
                value={draft.documentType}
                onChange={(event) => {
                  const type = state.types.find((item) => item.value === event.target.value);
                  const untouched = !draft.title || state.types.some((item) => item.label === draft.title);
                  set({
                    documentType: event.target.value,
                    ...(type && untouched && type.value !== "other" ? { title: type.label } : {}),
                  });
                }}
              >
                <option value="">Select a type</option>
                {groups.map((group) => (
                  <optgroup key={group} label={groupLabels[group] ?? group}>
                    {state.types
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
            <Field label="Title" required error={error("title")}>
              <Input
                id={id + "title"}
                required
                maxLength={120}
                disabled={pending}
                value={draft.title}
                onChange={(event) => set({ title: event.target.value })}
              />
            </Field>
            <Field label="Issued by" error={error("issuer")}>
              <Input
                id={id + "issuer"}
                maxLength={200}
                disabled={pending}
                value={draft.issuer}
                onChange={(event) => set({ issuer: event.target.value })}
              />
            </Field>
            <Field label="Number" error={error("referenceNumber")}>
              <Input
                id={id + "reference"}
                maxLength={120}
                disabled={pending}
                value={draft.referenceNumber}
                onChange={(event) => set({ referenceNumber: event.target.value })}
              />
            </Field>
            <Field label="Issued on" error={error("issuedOn")}>
              <Input
                id={id + "issued"}
                type="date"
                disabled={pending}
                value={draft.issuedOn}
                onChange={(event) => set({ issuedOn: event.target.value })}
              />
            </Field>
            <Field label="Expires on" description="Leave empty if it does not expire." error={error("expiresOn")}>
              <Input
                id={id + "expires"}
                type="date"
                disabled={pending}
                value={draft.expiresOn}
                onChange={(event) => set({ expiresOn: event.target.value })}
              />
            </Field>
            <Field label="Remind days before expiry" error={error("remindDays")}>
              <Input
                id={id + "remind"}
                type="number"
                min={0}
                max={365}
                disabled={pending}
                value={draft.remindDays}
                onChange={(event) => set({ remindDays: event.target.value })}
              />
            </Field>
            <Field label="Notes" error={error("notes")}>
              <Textarea
                id={id + "notes"}
                maxLength={2000}
                disabled={pending}
                value={draft.notes}
                onChange={(event) => set({ notes: event.target.value })}
              />
            </Field>
          </>
        )}
      </AdministrationCommandForm>
      {state.editing && state.onCancelEdit ? (
        <Inline>
          <Button variant="ghost" onClick={state.onCancelEdit} disabled={pending}>
            Cancel update
          </Button>
        </Inline>
      ) : null}
    </Stack>
  );
}
