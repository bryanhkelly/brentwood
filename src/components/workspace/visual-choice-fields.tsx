import { useId, type ReactNode } from "react";
import { SelectionCard } from "./selection-card";
import { Field } from "../ui/field";
import { Select } from "../ui/select";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";

export type PaletteChoice = {
  id: string;
  label: string;
  description?: string;
  swatches: readonly { label: string; color: string }[];
  disabled?: boolean;
};
/** Preview-only color samples. No application theme mutation or website branding rules. */
export function PaletteChoiceField({
  label = "Color palette",
  options,
  value,
  onChange,
  retainedLabel,
  disabled = false,
}: {
  label?: string;
  options: readonly PaletteChoice[];
  value: string;
  onChange: (id: string) => void;
  retainedLabel?: string;
  disabled?: boolean;
}) {
  const name = useId();
  const outside = value && !options.some((option) => option.id === value);
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3">
      <legend className="font-semibold">{label}</legend>
      {outside && (
        <Typography as="p" variant="caption" tone="muted">
          Current choice: {retainedLabel ?? "Existing palette"}. Retained until you choose another.
        </Typography>
      )}
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        {options.map((option) => (
          <SelectionCard
            key={option.id}
            kind="radio"
            name={name}
            title={option.label}
            detail={option.description}
            value={option.id}
            checked={value === option.id}
            disabled={disabled || option.disabled}
            onChange={(checked) => {
              if (checked && !disabled && !option.disabled) onChange(option.id);
            }}
            media={
              <div className="flex min-w-0 flex-wrap gap-2">
                {option.swatches.map((swatch, index) => (
                  <div key={index} className="min-w-0 flex-1 basis-12">
                    <span
                      aria-hidden="true"
                      className="block h-7 border border-border"
                      style={{ backgroundColor: /^#[0-9a-f]{6}$/i.test(swatch.color) ? swatch.color : undefined }}
                    />
                    <span className="block text-xs [overflow-wrap:anywhere]">{swatch.label}</span>
                    <span className="block text-xs tabular-nums text-muted-foreground">
                      {/^#[0-9a-f]{6}$/i.test(swatch.color) ? swatch.color : "Unavailable"}
                    </span>
                  </div>
                ))}
              </div>
            }
          />
        ))}
      </div>
      {!options.length && (
        <Typography as="p" variant="caption" tone="muted">
          No palette choices supplied.
        </Typography>
      )}
    </fieldset>
  );
}
export type TypefaceChoice = { id: string; label: string; disabled?: boolean };
/** The owner renders the actual resolved typeface sample. No external font loading. */
export function TypefaceChoiceField({
  label,
  options,
  value,
  onChange,
  preview,
  retainedLabel,
  disabled = false,
  error,
}: {
  label: string;
  options: readonly TypefaceChoice[];
  value: string;
  onChange: (id: string) => void;
  preview?: ReactNode;
  retainedLabel?: string;
  disabled?: boolean;
  error?: string;
}) {
  const outside = Boolean(value && !options.some((option) => option.id === value));
  return (
    <Stack gap="compact">
      <Field label={label} error={error}>
        <Select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
          <option value="">Use default</option>
          {outside && <option value={value}>{retainedLabel ?? "Current typeface"} (retained)</option>}
          {options.map((option) => (
            <option key={option.id} value={option.id} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </Select>
      </Field>
      <div
        role="group"
        aria-label={label + " preview"}
        className="min-w-0 border border-border bg-card p-3 [overflow-wrap:anywhere]"
      >
        {preview ?? (
          <Typography as="p" variant="caption" tone="muted">
            Preview unavailable.
          </Typography>
        )}
      </div>
    </Stack>
  );
}
