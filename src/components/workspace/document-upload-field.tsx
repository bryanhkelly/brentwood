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
import { DeferredContent } from "./deferred-feature-boundary";
import type { DocumentUploadFieldControls } from "./document-upload-field-content";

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

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: DocumentUploadFieldControls = {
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
};

const loadDocumentUploadField = () =>
  import("./document-upload-field-content").then((module) => ({ default: module.DocumentUploadField }));
/**
 * The common way to upload a document: the file, where its upload and malware check stand, the file already
 * stored, and optionally the document's details (type, title, issuer, number, issue and expiry dates, reminder
 * window and notes). Every document upload uses it; a plain attachment omits `details`. Transport, scanning and
 * persistence are the caller's.
 */
export function DocumentUploadField(props: DocumentUploadFieldProps) {
  return <DeferredContent load={loadDocumentUploadField} props={{ ...props, controls }} />;
}
