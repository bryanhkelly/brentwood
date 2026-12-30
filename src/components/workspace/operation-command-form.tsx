import { cloneElement, useId, type ReactElement, type ReactNode } from "react";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";
import { CheckboxField } from "./checkbox-field";
import { offeredFields, RecordChoiceControl } from "./record-choice";
import { RecordFacts, type RecordFact } from "./record-layout";
import { Panel } from "./workspace-panel";

/**
 * One caller-owned operations command: the draft, the caller's validation messages, unsaved edits and the
 * command lifecycle. `controls` supplies the application's own control for a field it chooses by search,
 * such as a person or class picker bound to the draft; the page labels and describes it.
 */
export type OperationFormState<D> = AdministrationFormState<D> & {
  controls?: Partial<Record<keyof D & string, ReactElement<{ id?: string }>>>;
  /** Facts about the accepted command's record or read, already formatted. Shown only while accepted. */
  receipt?: readonly RecordFact[];
};

/** One field of an operations command form. Not a public export. */
export type OperationFieldSpec<D> = {
  key: keyof D & string;
  label: string;
  description?: string;
  required?: boolean;
  /** `record` chooses from the state's `choices` for this key. Defaults to a text input. A field with a caller control renders that control instead. */
  kind?: "text" | "number" | "date" | "datetime-local" | "textarea" | "select" | "checkbox" | "record";
  options?: readonly { value: string; label: string }[];
};

/** Draft values: text as typed, checkboxes as booleans, and whatever a caller control holds. */
type OperationDraft = Record<string, unknown>;

/** A command form whose fields are described by `fields`. Not a public export. */
export function OperationCommandForm<D extends OperationDraft>({
  label,
  state,
  fields: declared,
  submitLabel,
  destructive,
}: {
  label: string;
  state: OperationFormState<D>;
  fields: readonly OperationFieldSpec<D>[];
  submitLabel: string;
  destructive?: boolean;
}) {
  const id = useId();
  const fields = offeredFields(declared, state);
  const pending = state.command.kind === "pending";
  const fieldId = (key: string) => id + "-" + key;
  return (
    <AdministrationCommandForm
      label={label}
      state={state}
      submitLabel={submitLabel}
      destructive={destructive}
      result={state.receipt?.length ? <RecordFacts columns={1} items={[...state.receipt]} /> : undefined}
      fields={fields.map((field) => ({ key: field.key, label: field.label, id: fieldId(field.key) }))}
    >
      {(error) => (
        <>
          {fields.map((field) => {
            const value = state.draft[field.key];
            const change = (next: unknown) => state.onDraftChange({ ...state.draft, [field.key]: next });
            const controlId = fieldId(field.key);
            const custom = state.controls?.[field.key];
            if (field.kind === "checkbox")
              return (
                <CheckboxField
                  key={field.key}
                  id={controlId}
                  label={field.label}
                  description={field.description}
                  error={error(field.key)}
                  required={field.required}
                  checked={value === true}
                  disabled={pending}
                  onChange={(event) => change(event.target.checked)}
                />
              );
            const text = typeof value === "string" ? value : "";
            return (
              <Field
                key={field.key}
                label={field.label}
                description={field.description}
                required={field.required}
                error={error(field.key)}
              >
                {custom ? (
                  cloneElement(custom, { id: controlId })
                ) : field.kind === "record" ? (
                  <RecordChoiceControl
                    id={controlId}
                    value={text}
                    choices={state.choices?.[field.key]}
                    disabled={pending}
                    onChange={change}
                  />
                ) : field.kind === "textarea" ? (
                  <Textarea
                    id={controlId}
                    value={text}
                    required={field.required}
                    disabled={pending}
                    onChange={(event) => change(event.target.value)}
                  />
                ) : field.kind === "select" ? (
                  <Select
                    id={controlId}
                    value={text}
                    required={field.required}
                    disabled={pending}
                    onChange={(event) => change(event.target.value)}
                  >
                    <option value="">Select an option</option>
                    {(field.options ?? []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    id={controlId}
                    type={field.kind ?? "text"}
                    value={text}
                    required={field.required}
                    disabled={pending}
                    onChange={(event) => change(event.target.value)}
                  />
                )}
              </Field>
            );
          })}
        </>
      )}
    </AdministrationCommandForm>
  );
}

/** A titled panel holding one operations command form, shown only when the caller offers the command. */
export function OperationFormPanel<D extends OperationDraft>({
  title,
  description,
  state,
  fields,
  submitLabel,
  destructive,
  children,
}: {
  title: string;
  description?: string;
  state: OperationFormState<D> | undefined;
  fields: readonly OperationFieldSpec<D>[];
  submitLabel: string;
  destructive?: boolean;
  /** Shown after the form, such as a note about the command. */
  children?: ReactNode;
}) {
  if (!state) return null;
  return (
    <Panel title={title} description={description}>
      <OperationCommandForm
        label={title}
        state={state}
        fields={fields}
        submitLabel={submitLabel}
        destructive={destructive}
      />
      {children}
    </Panel>
  );
}
