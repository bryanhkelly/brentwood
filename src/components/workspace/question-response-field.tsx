import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Checkbox, Radio } from "../ui/choice";
import { Field, FieldError } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Label } from "../ui/label";
import { NumberField } from "../ui/number-field";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { useScopedBrentwood } from "../ui/core-context";
import { formsStrings, questionnaireStrings } from "../ui/pattern-strings";
import { HelpPopover } from "../ui/tooltip";
import { DeferredContent } from "./deferred-feature-boundary";
import { FileUploader, type AttachmentItem } from "./file-uploader";
import { FormattedTextField } from "./formatted-text-field";
import { RecordFacts } from "./record-layout";
import { RecordMatrix } from "./record-matrix";
import type { StructuredResponseControls } from "./question-response-field-content";
import type { FormattedContentBlock } from "./rich-content-model";
import { SelectionCard } from "./selection-card";
import { StatusBadge } from "./workspace-panel";
import type {
  QuestionDefinition,
  QuestionOption,
  QuestionRecordValue,
  QuestionResponseValue,
} from "./questionnaire-model";

const scopedStrings = { forms: formsStrings, questionnaire: questionnaireStrings };

const loadStructuredResponse = () => import("./question-response-field-content");

function asRecord(value: QuestionResponseValue): QuestionRecordValue {
  return typeof value === "object" && !Array.isArray(value) ? (value as QuestionRecordValue) : {};
}

function ChoiceGroup({
  question,
  options,
  multiple,
  value,
  onValueChange,
  locked,
  error,
  titleId,
  descriptionId,
}: {
  question: QuestionDefinition;
  options: readonly QuestionOption[];
  multiple: boolean;
  value: QuestionResponseValue;
  onValueChange: (value: QuestionResponseValue) => void;
  locked: boolean;
  error?: string;
  titleId: string;
  descriptionId: string;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const selected = Array.isArray(value) ? value.map(String) : typeof value === "string" && value ? [value] : [];
  return (
    <fieldset
      id={"question-" + question.id}
      disabled={locked}
      aria-describedby={question.instructions || error ? descriptionId : undefined}
      aria-invalid={error ? true : undefined}
      className="min-w-0 space-y-[var(--space-compact)]"
    >
      <legend>
        <Typography id={titleId} variant="subheading">
          {question.number ? question.number + ". " : ""}
          {question.title}
          {question.required ? " " + strings.forms.required : ""}
        </Typography>
      </legend>
      {(question.instructions || error) && (
        <div id={descriptionId}>
          {question.instructions && (
            <Typography as="p" variant="caption" tone="muted">
              {question.instructions}
            </Typography>
          )}
          <FieldError>{error}</FieldError>
        </div>
      )}
      <Stack gap="compact">
        {options.map((option) => (
          <SelectionCard
            key={option.id}
            name={"question-" + question.id}
            kind={multiple ? "checkbox" : "radio"}
            value={option.id}
            title={option.label}
            detail={option.description}
            media={option.media}
            checked={selected.includes(option.id)}
            disabled={locked || option.disabled}
            compact={question.response.kind !== "image-choice"}
            onChange={(checked) => {
              if (locked || option.disabled) return;
              if (!multiple) {
                if (checked) onValueChange(option.id);
              } else {
                onValueChange(
                  checked ? [...new Set([...selected, option.id])] : selected.filter((item) => item !== option.id),
                );
              }
            }}
          />
        ))}
      </Stack>
    </fieldset>
  );
}

function ResponseControl({
  question,
  value,
  onValueChange,
  error,
  locked,
  titleId,
  descriptionId,
}: {
  question: QuestionDefinition;
  value: QuestionResponseValue;
  onValueChange: (value: QuestionResponseValue) => void;
  error?: string;
  locked: boolean;
  titleId: string;
  descriptionId: string;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const response = question.response;
  const label = (
    <span id={titleId}>
      {question.number ? question.number + ". " : ""}
      {question.title}
    </span>
  );
  const common = {
    label,
    description: question.instructions,
    required: question.required,
    error,
    help: question.help,
  };
  switch (response.kind) {
    case "short-text":
      return (
        <Field {...common}>
          <Input
            id={"question-" + question.id}
            value={typeof value === "string" ? value : ""}
            disabled={question.disabled}
            readOnly={question.readOnly}
            maxLength={response.maxLength}
            placeholder={response.placeholder}
            autoComplete={response.autoComplete}
            onChange={(event) => onValueChange(event.target.value)}
          />
        </Field>
      );
    case "long-text":
      return (
        <Field {...common}>
          <Textarea
            id={"question-" + question.id}
            value={typeof value === "string" ? value : ""}
            disabled={question.disabled}
            readOnly={question.readOnly}
            maxLength={response.maxLength}
            placeholder={response.placeholder}
            rows={response.rows ?? 4}
            onChange={(event) => onValueChange(event.target.value)}
          />
        </Field>
      );
    case "rich-text":
      return (
        <Stack gap="compact">
          <Typography id={titleId} variant="subheading">
            {label}
            {question.required ? " " + strings.forms.required : ""}
          </Typography>
          {question.instructions && (
            <Typography id={descriptionId} tone="muted">
              {question.instructions}
            </Typography>
          )}
          <FormattedTextField
            labelledBy={titleId}
            describedBy={descriptionId}
            blocks={Array.isArray(value) ? (value as readonly FormattedContentBlock[]) : []}
            onChange={onValueChange}
            placeholder={response.placeholder}
            size={response.size}
            required={question.required}
            disabled={locked}
            invalid={!!error}
          />
          <FieldError>{error}</FieldError>
        </Stack>
      );
    case "single-choice":
    case "multiple-choice":
    case "image-choice":
      return (
        <ChoiceGroup
          question={question}
          options={response.options}
          multiple={response.kind === "multiple-choice"}
          value={value}
          onValueChange={onValueChange}
          locked={locked}
          error={error}
          titleId={titleId}
          descriptionId={descriptionId}
        />
      );
    case "true-false":
      return (
        <ChoiceGroup
          question={question}
          options={[
            { id: "true", label: response.trueLabel },
            { id: "false", label: response.falseLabel },
          ]}
          multiple={false}
          value={value}
          onValueChange={onValueChange}
          locked={locked}
          error={error}
          titleId={titleId}
          descriptionId={descriptionId}
        />
      );
    case "numeric":
      return (
        <Field {...common} description={[question.instructions, response.unit].filter(Boolean).join(" · ")}>
          <NumberField
            id={"question-" + question.id}
            value={typeof value === "string" ? value : ""}
            onValueChange={onValueChange}
            min={response.min}
            max={response.max}
            step={response.step}
            disabled={question.disabled}
            readOnly={question.readOnly}
          />
        </Field>
      );
    case "rating":
    case "likert": {
      const scale = response.scale;
      if (
        !Number.isSafeInteger(scale.min) ||
        !Number.isSafeInteger(scale.max) ||
        scale.max < scale.min ||
        scale.max - scale.min > 20
      )
        return (
          <div role="status" className="border border-border p-3">
            <Typography id={titleId}>{question.title}</Typography>
            <p>{strings.questionnaire.scaleUnavailable}</p>
          </div>
        );
      const values = Array.from({ length: scale.max - scale.min + 1 }, (_, index) => String(scale.min + index));
      const current = typeof value === "string" ? value : "";
      const retained = !!current && !values.includes(current);
      return (
        <Field {...common}>
          <Select
            id={"question-" + question.id}
            value={current}
            disabled={locked}
            onChange={(event) => onValueChange(event.target.value)}
          >
            <option value="">{strings.questionnaire.selectResponse}</option>
            {retained && (
              <option value={current} disabled>
                {strings.questionnaire.previousResponse(current)}
              </option>
            )}
            {values.map((number) => (
              <option key={number} value={number}>
                {number}
                {scale.labels?.[Number(number)] ? " — " + scale.labels[Number(number)] : ""}
              </option>
            ))}
          </Select>
        </Field>
      );
    }
    case "date":
    case "time":
    case "date-time":
      return (
        <Field {...common}>
          <Input
            id={"question-" + question.id}
            type={response.kind === "date-time" ? "datetime-local" : response.kind}
            min={response.min}
            max={response.max}
            value={typeof value === "string" ? value : ""}
            disabled={question.disabled}
            readOnly={question.readOnly}
            onChange={(event) => onValueChange(event.target.value)}
          />
        </Field>
      );
    default:
      return (
        <DeferredContent
          load={loadStructuredResponse}
          props={{
            question,
            value,
            onValueChange,
            error,
            locked,
            titleId,
            descriptionId,
            controls: structuredControls,
          }}
        />
      );
  }
}

// Shared controls stay in the initial graph, not a new common dependency chunk.
const structuredControls: StructuredResponseControls = {
  scopedStrings,
  asRecord,
  Button,
  Checkbox,
  Radio,
  Field,
  FieldError,
  Input,
  Inline,
  Stack,
  Label,
  Select,
  Typography,
  useScopedBrentwood,
  FileUploader,
  RecordMatrix,
  QuestionResponseField,
};

/** The sole response renderer for every questionnaire experience and delivery model. */
export function QuestionResponseField({
  question,
  value,
  onValueChange,
  error,
  completed = false,
}: {
  question: QuestionDefinition;
  value: QuestionResponseValue;
  onValueChange: (value: QuestionResponseValue) => void;
  error?: string;
  completed?: boolean;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const instance = useId();
  const titleId = "question-title-" + question.id + instance;
  const descriptionId = "question-description-" + question.id + instance;
  const locked = !!question.disabled || !!question.readOnly;
  return (
    <section
      id={"question-container-" + question.id}
      tabIndex={-1}
      aria-labelledby={titleId}
      data-question-id={question.id}
      data-response-kind={question.response.kind}
      data-question-state={
        question.disabled
          ? "disabled"
          : question.readOnly
            ? "read-only"
            : completed
              ? "completed"
              : error
                ? "invalid"
                : "ready"
      }
      className="min-w-0 @container/question"
    >
      <Stack gap="standard">
        {(question.points !== undefined || question.reviewStatus || completed) && (
          <Inline gap="compact">
            {question.points !== undefined && (
              <Typography variant="caption" tone="muted">
                {strings.questionnaire.points(question.points)}
              </Typography>
            )}
            {question.reviewStatus && <StatusBadge tone="neutral">{question.reviewStatus}</StatusBadge>}
            {completed && <StatusBadge tone="success">{strings.questionnaire.completed}</StatusBadge>}
          </Inline>
        )}
        {question.context && <div className="min-w-0 [overflow-wrap:anywhere]">{question.context}</div>}
        {question.media && <div className="min-w-0">{question.media}</div>}
        <ResponseControl
          question={question}
          value={value}
          onValueChange={onValueChange}
          error={error}
          locked={locked}
          titleId={titleId}
          descriptionId={descriptionId}
        />
        {question.help &&
          question.response.kind !== "short-text" &&
          question.response.kind !== "long-text" &&
          question.response.kind !== "numeric" &&
          question.response.kind !== "date" &&
          question.response.kind !== "time" &&
          question.response.kind !== "date-time" &&
          question.response.kind !== "rating" &&
          question.response.kind !== "likert" && (
            <div>
              <HelpPopover title={question.help.title}>{question.help.content}</HelpPopover>
            </div>
          )}
        {question.resources && <div className="min-w-0">{question.resources}</div>}
        {(question.feedback || question.explanation) && (
          <div aria-live="polite" className="min-w-0 border-s-2 border-border ps-3">
            {question.feedback}
            {question.explanation}
          </div>
        )}
      </Stack>
    </section>
  );
}

function displayValue(
  question: QuestionDefinition,
  value: QuestionResponseValue | undefined,
  unavailable: string,
): ReactNode {
  if (value === undefined || value === "" || (Array.isArray(value) && !value.length)) return unavailable;
  const response = question.response;
  if (response.kind === "rich-text")
    return (value as readonly FormattedContentBlock[]).map((block) => block.text).join(" · ") || unavailable;
  if (response.kind === "file" || response.kind === "media-response")
    return (value as readonly AttachmentItem[]).map((item) => item.name).join(", ") || unavailable;
  if (response.kind === "single-choice" || response.kind === "image-choice")
    return response.options.find((option) => option.id === value)?.label ?? String(value);
  if (response.kind === "multiple-choice" || response.kind === "ranking" || response.kind === "ordering") {
    const ids = value as readonly string[];
    return ids
      .map(
        (id, index) =>
          (response.kind === "multiple-choice" ? "" : index + 1 + ". ") +
          (response.options.find((option) => option.id === id)?.label ?? id),
      )
      .join(response.kind === "multiple-choice" ? ", " : " · ");
  }
  if (response.kind === "true-false") return value === "true" ? response.trueLabel : response.falseLabel;
  if (response.kind === "numeric" && response.unit) return String(value) + " " + response.unit;
  if (response.kind === "matrix") {
    const current = asRecord(value);
    return response.rows
      .map((row) => {
        const cell = current[row.id];
        const ids = Array.isArray(cell) ? cell : cell ? [cell] : [];
        return (
          row.label +
          ": " +
          (ids.map((id) => response.columns.find((column) => column.id === id)?.label ?? id).join(", ") || unavailable)
        );
      })
      .join(" · ");
  }
  if (response.kind === "matching") {
    const current = asRecord(value);
    return response.prompts
      .map(
        (prompt) =>
          prompt.label +
          ": " +
          (response.options.find((option) => option.id === current[prompt.id])?.label ?? unavailable),
      )
      .join(" · ");
  }
  if (response.kind === "fill-blank") {
    const current = asRecord(value);
    return response.parts
      .flatMap((part) => (typeof part === "string" ? [] : [part.label + ": " + (current[part.id] || unavailable)]))
      .join(" · ");
  }
  if (response.kind === "composite") {
    const current = asRecord(value);
    return response.fields
      .map(
        (field) =>
          field.label +
          ": " +
          displayValue(
            { id: question.id + "-" + field.id, title: field.label, response: field.response },
            current[field.id],
            unavailable,
          ),
      )
      .join(" · ");
  }
  return String(value);
}

/** Read-only response review; no correctness or score is inferred. */
export function QuestionResponseSummary({
  questions,
  responses,
  label,
}: {
  questions: readonly QuestionDefinition[];
  responses: Readonly<Record<string, QuestionResponseValue>>;
  label: string;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  return (
    <RecordFacts
      label={label}
      columns={1}
      items={questions.map((question) => ({
        id: question.id,
        label: (question.number ? question.number + ". " : "") + question.title,
        value: displayValue(question, responses[question.id], strings.questionnaire.noResponse),
      }))}
    />
  );
}
