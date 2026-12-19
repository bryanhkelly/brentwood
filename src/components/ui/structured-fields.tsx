import { useId, type ReactNode } from "react";
import { Field } from "./field";
import { Input } from "./input";
import { Select } from "./select";
import { Button } from "./button";
import { Stack, Inline, Grid, Surface } from "./layout";
import { Typography } from "./typography";
import { useBrentwood } from "./full-context";

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
};
/** Decimal draft text is preserved exactly; parsing, currency rounding and locale policy are caller-owned. */
export function CurrencyField({ currency, ...props }: TextFieldProps & { currency: string }) {
  const { label, value, onChange, description, error, required, disabled, readOnly, id } = props;
  return (
    <Field label={label + " (" + currency + ")"} description={description} error={error} required={required}>
      <Input
        id={id}
        inputMode="decimal"
        value={value}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}
/** Percentage draft in percentage units (e.g. 25 means 25%, never 0.25). */
export function PercentageField({
  label,
  value,
  onChange,
  description,
  error,
  required,
  disabled,
  readOnly,
  id,
}: TextFieldProps) {
  return (
    <Field label={label + " (%)"} description={description} error={error} required={required}>
      <Input
        id={id}
        inputMode="decimal"
        value={value}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}
/** Native telephone input; no country inference or destructive formatting. */
export function PhoneField({
  label,
  value,
  onChange,
  description,
  error,
  required,
  disabled,
  readOnly,
  id,
}: TextFieldProps) {
  return (
    <Field label={label} description={description} error={error} required={required}>
      <Input
        id={id}
        type="tel"
        autoComplete="tel"
        value={value}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}
export type AddressValue = {
  line1: string;
  line2: string;
  locality: string;
  region: string;
  postalCode: string;
  country: string;
};
export type AddressFieldKey = keyof AddressValue;
/** International address fields. Requiredness, validation and country-specific labels remain owner-controlled. */
export function AddressFields({
  label: labelProp,
  value,
  onChange,
  labels = {},
  errors = {},
  required = [],
  disabled = false,
  readOnly = false,
  idPrefix,
  autoCompleteSection,
  countries,
}: {
  label?: string;
  value: AddressValue;
  onChange: (value: AddressValue) => void;
  labels?: Partial<Record<AddressFieldKey, string>>;
  errors?: Partial<Record<AddressFieldKey, string>>;
  required?: readonly AddressFieldKey[];
  disabled?: boolean;
  readOnly?: boolean;
  idPrefix?: string;
  autoCompleteSection?: string;
  /**
   * When given, the country is chosen from this list and its value is the option's `value`, such as an
   * ISO 3166 code. Without it the country is typed.
   */
  countries?: readonly { value: string; label: string }[];
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.forms.address;
  const generatedId = useId(),
    prefix = idPrefix ?? generatedId;
  const fields: Record<AddressFieldKey, { label: string; auto: string }> = {
    line1: { label: strings.forms.address_line1, auto: "address-line1" },
    line2: { label: strings.forms.address_line2, auto: "address-line2" },
    locality: { label: strings.forms.address_locality, auto: "address-level2" },
    region: { label: strings.forms.address_region, auto: "address-level1" },
    postalCode: { label: strings.forms.address_postalCode, auto: "postal-code" },
    country: { label: strings.forms.address_country, auto: "country-name" },
  };
  function render(key: AddressFieldKey) {
    if (key === "country" && countries) {
      const known = countries.some((country) => country.value === value.country);
      return (
        <Field
          label={labels.country ?? fields.country.label}
          error={errors.country}
          required={required.includes("country")}
        >
          <Select
            id={prefix + "-country"}
            autoComplete={(autoCompleteSection ? "section-" + autoCompleteSection + " " : "") + "country"}
            value={value.country}
            disabled={disabled || readOnly}
            onChange={(event) => onChange({ ...value, country: event.target.value })}
          >
            <option value="">{strings.forms.address_country}</option>
            {!known && value.country ? <option value={value.country}>{value.country}</option> : null}
            {countries.map((country) => (
              <option key={country.value} value={country.value}>
                {country.label}
              </option>
            ))}
          </Select>
        </Field>
      );
    }
    return (
      <Field label={labels[key] ?? fields[key].label} error={errors[key]} required={required.includes(key)}>
        <Input
          id={prefix + "-" + key}
          autoComplete={(autoCompleteSection ? "section-" + autoCompleteSection + " " : "") + fields[key].auto}
          value={value[key]}
          disabled={disabled}
          readOnly={readOnly}
          onChange={(event) => onChange({ ...value, [key]: event.target.value })}
        />
      </Field>
    );
  }
  return (
    <fieldset className="min-w-0 space-y-[var(--space-standard)]">
      <legend>
        <Typography weight="strong">{label}</Typography>
      </legend>
      {render("line1")}
      {render("line2")}
      <Grid columns={2}>
        {render("locality")}
        {render("region")}
        {render("postalCode")}
        {render("country")}
      </Grid>
    </fieldset>
  );
}
/** Semantic grouping for conditional fields and multi-step form sections. */
export function FormSection({
  title,
  description,
  children,
  disabled = false,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <fieldset
      disabled={disabled}
      aria-describedby={description ? id : undefined}
      className="min-w-0 space-y-[var(--space-standard)]"
    >
      <legend>
        <Typography as="span" variant="subheading">
          {title}
        </Typography>
      </legend>
      {description && (
        <Typography as="p" id={id} tone="muted">
          {description}
        </Typography>
      )}
      {children}
    </fieldset>
  );
}
/** Stable-ID repeating fields. The owner controls values, limits, validation, and removal consequences. */
export function RepeatingFields<T extends { id: string }>({
  label,
  items,
  renderItem,
  onAdd,
  onRemove,
  addLabel: addLabelProp,
  minItems = 0,
  maxItems = Infinity,
  disabled = false,
  readOnly = false,
}: {
  label: string;
  items: readonly T[];
  renderItem: (item: T, index: number) => ReactNode;
  onAdd: () => void;
  onRemove: (id: string) => void;
  addLabel?: string;
  minItems?: number;
  maxItems?: number;
  disabled?: boolean;
  readOnly?: boolean;
}) {
  const { strings } = useBrentwood();
  const addLabel = addLabelProp ?? strings.forms.addItem;
  const id = useId();
  return (
    <section aria-labelledby={id} className="min-w-0">
      <Stack>
        <Typography as="h3" variant="subheading" id={id}>
          {label}
        </Typography>
        {!items.length && (
          <Typography as="p" tone="muted">
            {strings.forms.noItems}
          </Typography>
        )}
        {items.map((item, index) => (
          <Surface key={item.id} tone="panel" padding="standard">
            <Stack>
              <Inline justify="between">
                <Typography as="p" variant="body">
                  {strings.forms.item(index + 1)}
                </Typography>
                {!readOnly && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={disabled || items.length <= minItems}
                    aria-label={strings.forms.removeItem(label, index + 1)}
                    onClick={() => onRemove(item.id)}
                  >
                    {strings.common.remove}
                  </Button>
                )}
              </Inline>
              <fieldset disabled={disabled} aria-label={label + " item " + (index + 1)} className="min-w-0">
                {renderItem(item, index)}
              </fieldset>
            </Stack>
          </Surface>
        ))}
        {!readOnly && (
          <Button
            variant="outline"
            className="self-start"
            disabled={disabled || items.length >= maxItems}
            onClick={onAdd}
          >
            {addLabel}
          </Button>
        )}
      </Stack>
    </section>
  );
}
