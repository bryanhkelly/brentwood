import { ArrowDown, ArrowUp } from "lucide-react";
import type { PatternStrings } from "../ui/pattern-strings";
import type { AttachmentItem, FileSelectionResult } from "./file-uploader";
import type {
  QuestionDefinition,
  QuestionOption,
  QuestionRecordValue,
  QuestionResponseValue,
} from "./questionnaire-model";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type StructuredResponseControls = {
  scopedStrings: Pick<PatternStrings, "forms" | "questionnaire">;
  asRecord: (value: QuestionResponseValue) => QuestionRecordValue;
  Button: typeof import("../ui/button").Button;
  Checkbox: typeof import("../ui/choice").Checkbox;
  Radio: typeof import("../ui/choice").Radio;
  Field: typeof import("../ui/field").Field;
  FieldError: typeof import("../ui/field").FieldError;
  Input: typeof import("../ui/input").Input;
  Inline: typeof import("../ui/layout").Inline;
  Stack: typeof import("../ui/layout").Stack;
  Label: typeof import("../ui/label").Label;
  Select: typeof import("../ui/select").Select;
  Typography: typeof import("../ui/typography").Typography;
  useScopedBrentwood: typeof import("../ui/core-context").useScopedBrentwood;
  FileUploader: typeof import("./file-uploader").FileUploader;
  RecordMatrix: typeof import("./record-matrix").RecordMatrix;
  QuestionResponseField: typeof import("./question-response-field").QuestionResponseField;
};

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

/** Response kinds with several parts or an upload; the common single-control kinds render without this module. */
export default function StructuredResponse({
  question,
  value,
  onValueChange,
  error,
  locked,
  titleId,
  descriptionId,
  controls,
}: {
  question: QuestionDefinition;
  value: QuestionResponseValue;
  onValueChange: (value: QuestionResponseValue) => void;
  error?: string;
  locked: boolean;
  titleId: string;
  descriptionId: string;
  controls: StructuredResponseControls;
}) {
  const {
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
  } = controls;
  const { strings } = useScopedBrentwood(scopedStrings);
  const response = question.response;
  switch (response.kind) {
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
    default:
      return null;
  }
}
