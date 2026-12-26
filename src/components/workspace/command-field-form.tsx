import { useId, type ReactNode } from "react";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";
import { CheckboxField } from "./checkbox-field";
import { offeredFields, RecordChoiceControl } from "./record-choice";
import { RecordFacts, type RecordFact } from "./record-layout";

/**
 * One caller-owned command form: the draft, the caller's validation messages, unsaved edits and the
 * command lifecycle, plus an optional receipt of the accepted record, already formatted by the caller.
 */
export type CommandFormState<D> = AdministrationFormState<D> & {
  /** Facts about the accepted record, such as its reference. Shown only while the command is accepted. */
  receipt?: readonly RecordFact[];
};

/** One field of a command form. Numbers and dates stay strings as typed; checkboxes are booleans. Not a public export. */
export type CommandFieldSpec<D> = {
  key: keyof D & string;
  label: string;
  description?: string;
  required?: boolean;
  /** `record` chooses from the state's `choices` for this key. Defaults to a text input. */
  kind?: "text" | "number" | "datetime-local" | "textarea" | "select" | "checkbox" | "record";
  options?: readonly { value: string; label: string }[];
};

/** A command form whose fields are described by `fields`. Not a public export. */
export function CommandFieldForm<D extends Record<string, string | boolean>>({
  label,
  state,
  fields: declared,
  submitLabel,
  destructive,
  result,
}: {
  label: string;
  state: CommandFormState<D>;
  fields: readonly CommandFieldSpec<D>[];
  submitLabel: string;
  destructive?: boolean;
  /** Extra confirmation shown with an accepted command, after the receipt. */
  result?: ReactNode;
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
      result={
        state.receipt?.length || result ? (
          <>
            {state.receipt?.length ? <RecordFacts columns={1} items={[...state.receipt]} /> : null}
            {result}
          </>
        ) : undefined
      }
      fields={fields.map((field) => ({ key: field.key, label: field.label, id: fieldId(field.key) }))}
    >
      {(error) => (
        <>
          {fields.map((field) => {
            const value = state.draft[field.key];
            const change = (next: string | boolean) => state.onDraftChange({ ...state.draft, [field.key]: next });
            const controlId = fieldId(field.key);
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
                {field.kind === "record" ? (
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
