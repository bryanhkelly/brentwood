import { cloneElement, useId, type ReactElement, type ReactNode } from "react";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";
import { CheckboxField } from "./checkbox-field";
import { offeredFields, RecordChoiceControl } from "./record-choice";

export type AdministrationFieldOption = { value: string; label: string };

/**
 * One field of a caller-owned administration command. The page renders the control; the caller owns
 * the draft value, validation and the command. Not a public export.
 */
export type AdministrationFieldSpec<D> = {
  key: keyof D & string;
  label: string;
  description?: string;
  required?: boolean;
  /** `record` chooses from the state's `choices` for this key. Defaults to a text input. */
  kind?: "text" | "email" | "select" | "datetime-local" | "checkbox" | "record";
  options?: readonly AdministrationFieldOption[];
  /** Placeholder option for a select. */
  placeholder?: string;
  /**
   * A caller control in place of the built-in one, such as a record search that owns its own query.
   * It receives the field id and must report changes through the caller's draft.
   */
  control?: ReactElement<{ id?: string; disabled?: boolean }>;
};

/** A command form whose fields are described by `fields`. Not a public export. */
export function AdministrationFieldForm<D extends Record<string, string | boolean>>({
  label,
  state,
  fields: declared,
  submitLabel,
  destructive,
  result,
}: {
  label: string;
  state: AdministrationFormState<D>;
  fields: readonly AdministrationFieldSpec<D>[];
  submitLabel: string;
  destructive?: boolean;
  /** Extra confirmation shown with an accepted command. */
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
      result={result}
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
                {field.control ? (
                  cloneElement(field.control, { id: controlId, disabled: pending || field.control.props.disabled })
                ) : field.kind === "record" ? (
                  <RecordChoiceControl
                    id={controlId}
                    value={text}
                    choices={state.choices?.[field.key]}
                    disabled={pending}
                    onChange={change}
                  />
                ) : field.kind === "select" ? (
                  <Select
                    id={controlId}
                    value={text}
                    required={field.required}
                    disabled={pending}
                    onChange={(event) => change(event.target.value)}
                  >
                    <option value="">{field.placeholder ?? "Select an option"}</option>
                    {(field.options ?? []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    id={controlId}
                    type={field.kind === "email" || field.kind === "datetime-local" ? field.kind : "text"}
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
