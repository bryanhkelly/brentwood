import type { ComponentProps, ReactNode } from "react";
import { Field } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { EntityPicker } from "./entity-picker";
import { WorkspaceNotice } from "./notice";
export type RecipientSelection = { groupIds: readonly string[]; personIds: readonly string[] };
type PickerWindow = Omit<ComponentProps<typeof EntityPicker>, "selected" | "onChange" | "multiple" | "label">;
/** Groups and people remain distinct selections. The owner supplies deduplicated
 * resolved recipient count; partial group membership never implies a total. */
export function GroupRecipientPicker({
  groups,
  people,
  value,
  onChange,
  resolvedCount,
  summary,
  disabled = false,
}: {
  groups: PickerWindow;
  people: PickerWindow;
  value: RecipientSelection;
  onChange: (value: RecipientSelection) => void;
  resolvedCount?: number;
  summary?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <section aria-label="Recipient selection" className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          Choose recipients
        </Typography>
        <EntityPicker
          {...groups}
          label="Groups"
          multiple
          selected={value.groupIds}
          onChange={(groupIds) => onChange({ ...value, groupIds })}
          disabled={disabled || groups.disabled}
        />
        <EntityPicker
          {...people}
          label="People"
          multiple
          selected={value.personIds}
          onChange={(personIds) => onChange({ ...value, personIds })}
          disabled={disabled || people.disabled}
        />
        <p role="status" className="text-sm">
          {resolvedCount === undefined ? "Unique recipient count unavailable." : resolvedCount + " unique recipients"}
        </p>
        {summary}
      </Stack>
    </section>
  );
}
export type RecipientAddressValidation = {
  uniqueCount: number;
  duplicateCount: number;
  invalidCount: number;
  detail?: string;
  limitExceeded?: boolean;
};
/** Controlled pasted address entry with caller-supplied validation. No inferred
 * consent, email identity normalization, local transport or disclosure. */
export function RecipientAddressField({
  value,
  onChange,
  validation,
  disabled = false,
  pending = false,
  error,
  label = "Recipient addresses",
}: {
  value: string;
  onChange: (value: string) => void;
  validation?: RecipientAddressValidation;
  disabled?: boolean;
  pending?: boolean;
  error?: string;
  label?: string;
}) {
  return (
    <Stack gap="compact">
      <Field label={label} error={error} description="Paste or enter recipient email addresses.">
        <Textarea
          value={value}
          disabled={disabled}
          rows={4}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => onChange(e.target.value)}
        />
      </Field>
      <p role="status" className="text-sm">
        {pending
          ? "Checking addresses…"
          : validation
            ? validation.uniqueCount +
              " unique addresses, " +
              validation.duplicateCount +
              " duplicates, " +
              validation.invalidCount +
              " invalid."
            : "Address validation unavailable."}
      </p>
      {!pending && validation?.limitExceeded && (
        <WorkspaceNotice tone="attention">Recipient limit exceeded.</WorkspaceNotice>
      )}
      {!pending && validation?.detail && (
        <Typography as="p" variant="caption">
          {validation.detail}
        </Typography>
      )}
    </Stack>
  );
}
