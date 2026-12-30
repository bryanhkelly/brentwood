import type { AriaAttributes, ReactElement } from "react";
import { Combobox } from "../ui/combobox";
import { useCoreBrentwood } from "../ui/core-context";
import { Select } from "../ui/select";

/**
 * One record a person may choose. People see `label` and `description`, such as a name and a class; the draft
 * holds `value`. The caller supplies only records the actor may use.
 */
export type RecordChoice = { value: string; label: string; description?: string; disabled?: boolean };

/** Where one field's records come from: a list the page shows, or the application's own search control. */
type RecordSource<K extends string> =
  { choices: Record<K, readonly RecordChoice[]> } | { controls: Record<K, ReactElement<{ id?: string }>> };
type RecordSources<K extends string> = {
  [P in K]: (source: RecordSource<P>) => void;
}[K] extends (source: infer All) => void
  ? All
  : never;

/**
 * A command form that must be given the records each of its `K` fields chooses from. A form that accepts
 * `controls` may supply a control for a field in place of its `choices`.
 */
export type WithRecordChoices<S, K extends string> = S &
  (S extends { controls?: unknown } ? RecordSources<K> : { choices: Record<K, readonly RecordChoice[]> });

/** Lists up to this length show every record at once; longer lists are searched. */
const browseLimit = 7;

/** Chooses one record by name: a menu for a short list, a search field for a long one. Not a public export. */
export function RecordChoiceControl({
  id,
  value,
  choices = [],
  onChange,
  required,
  disabled,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
}: Pick<AriaAttributes, "aria-describedby"> & {
  id?: string;
  value: string;
  choices?: readonly RecordChoice[];
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  "aria-invalid"?: boolean | "true" | "false";
}) {
  const { strings } = useCoreBrentwood();
  if (choices.length > browseLimit)
    return (
      <Combobox
        id={id}
        value={value}
        options={choices}
        onValueChange={onChange}
        required={required}
        disabled={disabled}
        aria-invalid={invalid}
        aria-describedby={describedBy}
      />
    );
  return (
    <Select
      id={id}
      value={value}
      required={required}
      disabled={disabled || !choices.length}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{choices.length ? strings.forms.choose : strings.forms.noChoices}</option>
      {choices.map((choice) => (
        <option key={choice.value} value={choice.value} disabled={choice.disabled}>
          {choice.description ? choice.label + " · " + choice.description : choice.label}
        </option>
      ))}
    </Select>
  );
}

/** Fields worth showing: an optional record field with nothing to choose from is left out. Not a public export. */
export function offeredFields<F extends { key: string; kind?: string; required?: boolean }>(
  fields: readonly F[],
  {
    choices,
    controls,
  }: { choices?: Partial<Record<string, readonly RecordChoice[]>>; controls?: Partial<Record<string, unknown>> },
) {
  return fields.filter(
    (field) => field.kind !== "record" || field.required || choices?.[field.key]?.length || controls?.[field.key],
  );
}
