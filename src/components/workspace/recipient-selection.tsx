import type { ComponentProps, ReactNode } from "react";
import { Field } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { EntityPicker } from "./entity-picker";
import { WorkspaceNotice } from "./notice";
import { useBrentwood } from "../ui/provider";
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
  const { strings } = useBrentwood();
  return (
    <section aria-label={strings.recipients.selection} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {strings.recipients.choose}
        </Typography>
        <EntityPicker
          {...groups}
          label={strings.recipients.groups}
          multiple
          selected={value.groupIds}
          onChange={(groupIds) => onChange({ ...value, groupIds })}
          disabled={disabled || groups.disabled}
        />
        <EntityPicker
          {...people}
          label={strings.recipients.people}
          multiple
          selected={value.personIds}
          onChange={(personIds) => onChange({ ...value, personIds })}
          disabled={disabled || people.disabled}
        />
        <p role="status" className="text-sm">
          {strings.recipients.uniqueCount(resolvedCount)}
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
  label: labelProp,
}: {
  value: string;
  onChange: (value: string) => void;
  validation?: RecipientAddressValidation;
  disabled?: boolean;
  pending?: boolean;
  error?: string;
  label?: string;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.recipients.addresses;
  return (
    <Stack gap="compact">
      <Field label={label} error={error} description={strings.recipients.addressesHint}>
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
          ? strings.recipients.checking
          : validation
            ? validation.uniqueCount +
              " unique addresses, " +
              validation.duplicateCount +
              " duplicates, " +
              validation.invalidCount +
              " invalid."
            : strings.recipients.validationUnavailable}
      </p>
      {!pending && validation?.limitExceeded && (
        <WorkspaceNotice tone="attention">{strings.recipients.limitExceeded}</WorkspaceNotice>
      )}
      {!pending && validation?.detail && (
        <Typography as="p" variant="caption">
          {validation.detail}
        </Typography>
      )}
    </Stack>
  );
}
