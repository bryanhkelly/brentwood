import { type ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";
import {
  DocumentUploadField,
  documentDetailFields,
  documentDetailLabel,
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
import { DeferredContent } from "./deferred-feature-boundary";
import type { DocumentRegisterControls } from "./document-register-content";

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

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: DocumentRegisterControls = {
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
  documentDetailFields,
  AdministrationCommandForm,
  documentDetailLabel,
  DocumentUploadField,
};

const loadDocumentRegister = () =>
  import("./document-register-content").then((module) => ({ default: module.DocumentRegister }));
/**
 * Documents with an issue date, an expiry date and a reminder window, such as a site's permits and insurance or
 * a person's certifications: a summary, the advised documents that are missing, the documents with their status,
 * and a form to record or update one. The caller computes status and owns the commands.
 */
export function DocumentRegister(props: DocumentRegisterProps) {
  return <DeferredContent load={loadDocumentRegister} props={{ ...props, controls }} />;
}
