import { useId, type ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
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
import { FileUploader, type AttachmentItem, type FileSelectionResult } from "./file-uploader";
import { FormattedTextField } from "./formatted-text-field";
import { RecordFacts } from "./record-layout";
import { RecordMatrix } from "./record-matrix";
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

function asRecord(value: QuestionResponseValue): QuestionRecordValue {
  return typeof value === "object" && !Array.isArray(value) ? (value as QuestionRecordValue) : {};
}

function fileAttachment(result: FileSelectionResult): AttachmentItem {
  const file = result.file;
  return {
    id: [file.name, file.size, file.lastModified].join("-"),
    name: file.name,
    relativePath: result.relativePath,
    size: file.size,
    mimeType: file.type || undefined,
    state: result.rejection ? { kind: "rejected", detail: result.rejection } : { kind: "selected" },
  };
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
    case "file":
    case "media-response":
      return (
        <div id={"question-" + question.id}>
          <span id={titleId} className="sr-only">
            {question.title}
          </span>
          <FileUploader
            label={question.title}
            description={question.instructions}
            required={question.required}
            items={Array.isArray(value) ? (value as readonly AttachmentItem[]) : []}
            multiple={response.multiple}
            constraints={{
              ...response.constraints,
              ...(response.kind === "media-response" && !response.constraints?.accept
                ? { accept: "image/*,audio/*,video/*" }
                : {}),
            }}
            disabled={question.disabled}
            readOnly={question.readOnly}
            error={error}
            actions={response.actions}
            onSelectFiles={(results) => {
              const current = Array.isArray(value) ? (value as readonly AttachmentItem[]) : [];
              onValueChange(
                response.multiple ? [...current, ...results.map(fileAttachment)] : results.map(fileAttachment),
              );
            }}
          />
        </div>
      );
    case "matrix": {
      const current = asRecord(value);
      return (
        <fieldset
          id={"question-" + question.id}
          disabled={locked}
          aria-invalid={error ? true : undefined}
          aria-describedby={descriptionId}
          className="min-w-0"
        >
          <legend className="mb-3">
            <Typography id={titleId} variant="subheading">
              {question.title}
              {question.required ? " " + strings.forms.required : ""}
            </Typography>
          </legend>
          <RecordMatrix
            label={question.title}
            caption={question.instructions ?? question.title}
            rowLabel={strings.questionnaire.matrixRow}
            rows={response.rows}
            columns={response.columns}
            renderCell={(row, column) => {
              const cell = current[row.id];
              const selected = Array.isArray(cell) ? cell.map(String) : typeof cell === "string" ? cell : "";
              const checked = response.multiple ? selected.includes(column.id) : selected === column.id;
              const controlProps = {
                name: "question-" + question.id + "-" + row.id,
                value: column.id,
                checked,
                disabled: locked || !!response.columns.find((option) => option.id === column.id)?.disabled,
                "aria-label": row.label + ": " + column.label,
                onChange: () => {
                  if (response.multiple) {
                    const selectedItems = Array.isArray(cell) ? cell.map(String) : [];
                    onValueChange({
                      ...current,
                      [row.id]: checked
                        ? selectedItems.filter((id) => id !== column.id)
                        : [...selectedItems, column.id],
                    });
                  } else onValueChange({ ...current, [row.id]: column.id });
                },
              };
              return response.multiple ? <Checkbox {...controlProps} /> : <Radio {...controlProps} />;
            }}
          />
          <FieldError id={descriptionId}>{error}</FieldError>
        </fieldset>
      );
    }
    case "ranking":
    case "ordering": {
      const selected = Array.isArray(value) ? value.map(String) : [];
      const ordered = [
        ...selected,
        ...response.options.map((option) => option.id).filter((id) => !selected.includes(id)),
      ]
        .map((id) => response.options.find((option) => option.id === id))
        .filter((option): option is QuestionOption => !!option);
      return (
        <fieldset id={"question-" + question.id} disabled={locked} className="min-w-0">
          <legend>
            <Typography id={titleId} variant="subheading">
              {question.title}
              {question.required ? " " + strings.forms.required : ""}
            </Typography>
          </legend>
          {question.instructions && <Typography tone="muted">{question.instructions}</Typography>}
          <ol className="mt-3 space-y-[var(--space-compact)]">
            {ordered.map((option, index) => (
              <li key={option.id}>
                <Inline justify="between" className="border border-border p-3">
                  <span>
                    <Typography weight="strong">
                      {index + 1}. {option.label}
                    </Typography>
                    {option.description && (
                      <Typography variant="caption" tone="muted">
                        {option.description}
                      </Typography>
                    )}
                  </span>
                  {!locked && (
                    <Inline gap="compact">
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={strings.questionnaire.moveUp(option.label)}
                        disabled={index === 0}
                        onClick={() => {
                          const ids = ordered.map((item) => item.id);
                          [ids[index - 1], ids[index]] = [ids[index]!, ids[index - 1]!];
                          onValueChange(ids);
                        }}
                      >
                        <ArrowUp aria-hidden="true" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={strings.questionnaire.moveDown(option.label)}
                        disabled={index === ordered.length - 1}
                        onClick={() => {
                          const ids = ordered.map((item) => item.id);
                          [ids[index + 1], ids[index]] = [ids[index]!, ids[index + 1]!];
                          onValueChange(ids);
                        }}
                      >
                        <ArrowDown aria-hidden="true" />
                      </Button>
                    </Inline>
                  )}
                </Inline>
              </li>
            ))}
          </ol>
          <FieldError>{error}</FieldError>
        </fieldset>
      );
    }
    case "matching": {
      const current = asRecord(value);
      return (
        <Stack gap="standard">
          <Typography id={titleId} variant="subheading">
            {question.title}
            {question.required ? " " + strings.forms.required : ""}
          </Typography>
          {question.instructions && <Typography tone="muted">{question.instructions}</Typography>}
          {response.prompts.map((prompt) => (
            <Field key={prompt.id} label={prompt.label} description={prompt.detail}>
              <Select
                id={"question-" + question.id + "-" + prompt.id}
                value={typeof current[prompt.id] === "string" ? (current[prompt.id] as string) : ""}
                disabled={locked}
                onChange={(event) => onValueChange({ ...current, [prompt.id]: event.target.value })}
              >
                <option value="">{strings.questionnaire.selectResponse}</option>
                {response.options.map((option) => (
                  <option key={option.id} value={option.id} disabled={option.disabled}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
          ))}
          <FieldError>{error}</FieldError>
        </Stack>
      );
    }
    case "fill-blank": {
      const current = asRecord(value);
      let blankIndex = 0;
      return (
        <fieldset id={"question-" + question.id} disabled={locked} className="min-w-0">
          <legend>
            <Typography id={titleId} variant="subheading">
              {question.title}
            </Typography>
          </legend>
          {question.instructions && <Typography tone="muted">{question.instructions}</Typography>}
          <div className="mt-3 flex flex-wrap items-baseline gap-2 leading-relaxed">
            {response.parts.map((part, index) => {
              if (typeof part === "string") return <span key={index}>{part}</span>;
              blankIndex++;
              const number = blankIndex;
              return (
                <Label key={part.id} className="inline-flex min-w-32 flex-1">
                  <span className="sr-only">{part.label || strings.questionnaire.blank(number)}</span>
                  <Input
                    id={"question-" + question.id + "-" + part.id}
                    aria-label={part.label || strings.questionnaire.blank(number)}
                    value={typeof current[part.id] === "string" ? (current[part.id] as string) : ""}
                    onChange={(event) => onValueChange({ ...current, [part.id]: event.target.value })}
                  />
                </Label>
              );
            })}
          </div>
          <FieldError>{error}</FieldError>
        </fieldset>
      );
    }
    case "composite": {
      const current = asRecord(value);
      return (
        <Stack gap="relaxed">
          <Typography id={titleId} variant="subheading">
            {question.title}
          </Typography>
          {question.instructions && <Typography tone="muted">{question.instructions}</Typography>}
          {response.fields.map((field) => (
            <QuestionResponseField
              key={field.id}
              question={{
                id: question.id + "-" + field.id,
                title: field.label,
                instructions: field.description,
                required: field.required,
                disabled: question.disabled,
                readOnly: question.readOnly,
                response: field.response,
              }}
              value={current[field.id] ?? ""}
              onValueChange={(next) => onValueChange({ ...current, [field.id]: next })}
            />
          ))}
          <FieldError>{error}</FieldError>
        </Stack>
      );
    }
  }
}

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
