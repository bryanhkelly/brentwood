import type { ReactNode } from "react";
import type { MatrixAxisItem } from "./record-matrix";
import type { AttachmentActions, AttachmentItem, FileUploadConstraints } from "./file-uploader";
import type { FormattedContentBlock } from "./rich-content-model";

/** The participant's purpose is independent of response interaction and delivery. */
export type QuestionnaireExperience =
  | "quiz"
  | "examination"
  | "assessment"
  | "survey"
  | "evaluation"
  | "facility-questionnaire"
  | "application"
  | "registration"
  | "intake"
  | "knowledge-check"
  | "instructional-question"
  | "self-assessment"
  | "instructor-evaluation"
  | "institutional-assessment";

export type QuestionnaireDelivery = "single-page" | "sections" | "one-question" | "contextual";
export type QuestionOption = {
  id: string;
  label: string;
  description?: string;
  media?: ReactNode;
  disabled?: boolean;
};
export type QuestionScale = {
  min: number;
  max: number;
  labels?: Readonly<Record<number, string>>;
};
export type QuestionBlank = { id: string; label: string };

export type QuestionResponse =
  | { kind: "short-text"; maxLength?: number; placeholder?: string; autoComplete?: string }
  | { kind: "long-text"; maxLength?: number; placeholder?: string; rows?: number }
  | { kind: "rich-text"; placeholder?: string; size?: "standard" | "tall" }
  | { kind: "single-choice" | "multiple-choice" | "image-choice"; options: readonly QuestionOption[] }
  | { kind: "true-false"; trueLabel: string; falseLabel: string }
  | { kind: "numeric"; min?: number; max?: number; step?: number; unit?: string }
  | { kind: "rating" | "likert"; scale: QuestionScale }
  | { kind: "date" | "time" | "date-time"; min?: string; max?: string }
  | {
      kind: "file" | "media-response";
      multiple?: boolean;
      constraints?: FileUploadConstraints;
      actions?: AttachmentActions;
    }
  | {
      kind: "matrix";
      rows: readonly MatrixAxisItem[];
      columns: readonly QuestionOption[];
      multiple?: boolean;
    }
  | { kind: "ranking" | "ordering"; options: readonly QuestionOption[] }
  | { kind: "matching"; prompts: readonly MatrixAxisItem[]; options: readonly QuestionOption[] }
  | { kind: "fill-blank"; parts: readonly (string | QuestionBlank)[] }
  | {
      kind: "composite";
      fields: readonly {
        id: string;
        label: string;
        description?: string;
        required?: boolean;
        response: QuestionResponse;
      }[];
    };

export type QuestionResponseKind = QuestionResponse["kind"];
export type QuestionMatrixValue = Readonly<Record<string, string | readonly string[]>>;
export interface QuestionRecordValue {
  readonly [id: string]: QuestionResponseValue;
}
export type QuestionResponseValue =
  | string
  | readonly string[]
  | readonly FormattedContentBlock[]
  | readonly AttachmentItem[]
  | QuestionMatrixValue
  | QuestionRecordValue;

/** Authorized instructional provenance. Generation and approval remain application-owned. */
export type QuestionProvenance = {
  origin: "manual" | "external";
  learningObjectives?: readonly string[];
  sourceReferences?: readonly { id: string; label: string; href?: string }[];
  difficulty?: string;
  reviewStatus?: string;
  approvalStatus?: string;
};

/** One canonical question for participation, preview and authorized evaluation. */
export type QuestionDefinition = {
  id: string;
  title: string;
  number?: string;
  instructions?: string;
  context?: ReactNode;
  media?: ReactNode;
  resources?: ReactNode;
  help?: { title: string; content: ReactNode };
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  points?: number;
  /** Supplied only when the application authorizes this participant to see it. */
  feedback?: ReactNode;
  explanation?: ReactNode;
  reviewStatus?: string;
  response: QuestionResponse;
  /** Authoring/evaluation data; never rendered by the participant response field. */
  answerKey?: string;
  evaluationCriteria?: string;
  provenance?: QuestionProvenance;
};

export type QuestionnaireSection = {
  id: string;
  title: string;
  description?: string;
  questionIds: readonly string[];
};

export type QuestionnaireAssessment = {
  instructions?: ReactNode;
  /** Attempts, duration, passing requirements, availability, accommodations and review policy. */
  facts: readonly { label: string; value: ReactNode }[];
  timeRemainingLabel?: string;
  presentation: "formative" | "summative";
};

export type QuestionnaireWindowState =
  | { kind: "ready" }
  | { kind: "loading"; label: string }
  | { kind: "empty"; title: string; description?: string }
  | { kind: "restricted" | "error"; message: string };

export function emptyQuestionResponse(response: QuestionResponse): QuestionResponseValue {
  switch (response.kind) {
    case "multiple-choice":
    case "ranking":
    case "ordering":
    case "rich-text":
    case "file":
    case "media-response":
      return [];
    case "matrix":
    case "matching":
    case "fill-blank":
    case "composite":
      return {};
    default:
      return "";
  }
}

export function questionResponseEmpty(response: QuestionResponse, value: QuestionResponseValue | undefined): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return !value.trim();
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value !== "object") return true;
  const record = value as QuestionRecordValue;
  if (response.kind === "composite") {
    return response.fields.every((field) => questionResponseEmpty(field.response, record[field.id]));
  }
  return Object.values(record).every((entry) => {
    if (entry === undefined || entry === null) return true;
    if (typeof entry === "string") return !entry.trim();
    if (Array.isArray(entry)) return entry.length === 0;
    if (typeof entry === "object") {
      return Object.values(entry).every((nested) =>
        typeof nested === "string" ? !nested.trim() : Array.isArray(nested) ? nested.length === 0 : nested == null,
      );
    }
    return true;
  });
}
