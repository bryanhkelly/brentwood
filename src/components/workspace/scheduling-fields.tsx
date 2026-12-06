import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Checkbox } from "../ui/choice";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { SelectionCard } from "./selection-card";
import { QueryState } from "./query-state";
import { EmptyState } from "./empty-state";
import { WorkspaceNotice } from "./notice";
import { StatusBadge, type StatusTone } from "./workspace-panel";

export type AvailabilitySlot = {
  id: string;
  label: string;
  state: "available" | "unavailable" | "held" | "conflict";
  detail?: string;
};
export type AvailabilityDay = { id: string; label: string; slots: readonly AvailabilitySlot[] };
const slotLabels: Record<AvailabilitySlot["state"], string> = {
  available: "Available",
  unavailable: "Unavailable",
  held: "Held",
  conflict: "Conflict",
};
/** Owner supplies actual availability and localized times. Selection never reserves a slot. */
export function AvailabilityPicker({
  label = "Available times",
  days,
  selectedId,
  onChange,
  timezone,
  disabled = false,
  loading,
  error,
  onRetry,
}: {
  label?: string;
  days: readonly AvailabilityDay[];
  selectedId?: string;
  onChange: (id: string) => void;
  timezone: string;
  disabled?: boolean;
  loading?: string;
  error?: string;
  onRetry?: () => void;
}) {
  const name = useId();
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3">
      <legend className="font-semibold">{label}</legend>
      <Typography as="p" variant="caption" tone="muted">
        Time zone: {timezone}
      </Typography>
      <QueryState
        loading={loading}
        error={error}
        onRetry={onRetry}
        isEmpty={!days.some((day) => day.slots.length)}
        empty={<EmptyState title="No times available" description="Choose another date or check availability again." />}
      >
        <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
          {days.map((day) => (
            <section key={day.id} aria-label={day.label} className="min-w-0 border border-border p-3">
              <Stack gap="compact">
                <Typography as="h3" variant="subheading">
                  {day.label}
                </Typography>
                {!day.slots.length ? (
                  <Typography as="p" variant="caption" tone="muted">
                    No times supplied.
                  </Typography>
                ) : (
                  day.slots.map((slot) => (
                    <SelectionCard
                      key={slot.id}
                      kind="radio"
                      name={name}
                      value={slot.id}
                      title={slot.label}
                      detail={[slotLabels[slot.state], slot.detail].filter(Boolean).join(" · ")}
                      checked={selectedId === slot.id}
                      disabled={disabled || slot.state !== "available"}
                      compact
                      onChange={(checked) => {
                        if (checked && !disabled && slot.state === "available") onChange(slot.id);
                      }}
                    />
                  ))
                )}
              </Stack>
            </section>
          ))}
        </div>
      </QueryState>
    </fieldset>
  );
}
export type TimezoneOption = { id: string; label: string; disabled?: boolean };
/** No implicit browser timezone or conversion. */
export function TimezoneField({
  label = "Time zone",
  value,
  options,
  onChange,
  disabled = false,
  error,
}: {
  label?: string;
  value: string;
  options: readonly TimezoneOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}) {
  return (
    <Field label={label} error={error}>
      <Select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        <option value="">Choose time zone</option>
        {options.map((option) => (
          <option key={option.id} value={option.id} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}
export type RecurrenceFrequency = "none" | "daily" | "weekly" | "monthly";
export type RecurrenceWeekday = "MO" | "TU" | "WE" | "TH" | "FR" | "SA" | "SU";
export type RecurrenceDraft = {
  frequency: RecurrenceFrequency;
  interval: string;
  weekdays: readonly RecurrenceWeekday[];
  end: "never" | "date" | "count";
  endDate: string;
  count: string;
};
const weekdays: readonly { id: RecurrenceWeekday; label: string }[] = [
  { id: "MO", label: "Monday" },
  { id: "TU", label: "Tuesday" },
  { id: "WE", label: "Wednesday" },
  { id: "TH", label: "Thursday" },
  { id: "FR", label: "Friday" },
  { id: "SA", label: "Saturday" },
  { id: "SU", label: "Sunday" },
];
/** Controlled recurrence draft, not a rule generator. No recurrence expansion, DST or date arithmetic. */
export function RecurrenceFields({
  value,
  onChange,
  disabled = false,
  errors = {},
}: {
  value: RecurrenceDraft;
  onChange: (value: RecurrenceDraft) => void;
  disabled?: boolean;
  errors?: Partial<Record<keyof RecurrenceDraft, string>>;
}) {
  function update(change: Partial<RecurrenceDraft>) {
    if (!disabled) onChange({ ...value, ...change });
  }
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3">
      <legend className="font-semibold">Recurrence</legend>
      <Field label="Repeat" error={errors.frequency}>
        <Select
          value={value.frequency}
          onChange={(event) => update({ frequency: event.target.value as RecurrenceFrequency })}
        >
          <option value="none">Does not repeat</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </Select>
      </Field>
      {value.frequency !== "none" && (
        <>
          <Field
            label="Repeat interval"
            description="Number of selected frequency units between occurrences."
            error={errors.interval}
          >
            <Input
              type="number"
              min={1}
              step={1}
              value={value.interval}
              onChange={(event) => update({ interval: event.target.value })}
            />
          </Field>
          {value.frequency === "weekly" && (
            <fieldset className="min-w-0 space-y-2">
              <legend className="text-sm font-medium">Repeat on</legend>
              <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-2">
                {weekdays.map((day) => (
                  <label key={day.id} className="flex min-h-11 items-center gap-2 text-sm">
                    <Checkbox
                      checked={value.weekdays.includes(day.id)}
                      onChange={(event) =>
                        update({
                          weekdays: event.target.checked
                            ? [...value.weekdays, day.id]
                            : value.weekdays.filter((id) => id !== day.id),
                        })
                      }
                    />
                    {day.label}
                  </label>
                ))}
              </div>
              {errors.weekdays && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.weekdays}
                </p>
              )}
            </fieldset>
          )}
          <Field label="Ends" error={errors.end}>
            <Select
              value={value.end}
              onChange={(event) => update({ end: event.target.value as RecurrenceDraft["end"] })}
            >
              <option value="never">No end date</option>
              <option value="date">On a date</option>
              <option value="count">After occurrences</option>
            </Select>
          </Field>
          {value.end === "date" && (
            <Field label="End date" error={errors.endDate}>
              <Input type="date" value={value.endDate} onChange={(event) => update({ endDate: event.target.value })} />
            </Field>
          )}
          {value.end === "count" && (
            <Field label="Occurrence count" error={errors.count}>
              <Input
                type="number"
                min={1}
                step={1}
                value={value.count}
                onChange={(event) => update({ count: event.target.value })}
              />
            </Field>
          )}
        </>
      )}
    </fieldset>
  );
}
export type ScheduleException = {
  id: string;
  occurrenceLabel: string;
  kind: "cancelled" | "rescheduled" | "unavailable";
  detail?: string;
  removable?: boolean;
  editable?: boolean;
};
const exceptionLabels: Record<ScheduleException["kind"], string> = {
  cancelled: "Cancelled",
  rescheduled: "Rescheduled",
  unavailable: "Unavailable",
};
/** Explicit exception records, with caller-authorized edit/remove commands. */
export function ScheduleExceptionCollection({
  items,
  onAdd,
  onRemove,
  onEdit,
  disabled = false,
  readOnly = false,
}: {
  items: readonly ScheduleException[];
  onAdd?: () => void;
  onRemove?: (id: string) => void;
  onEdit?: (id: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
}) {
  return (
    <section aria-label="Schedule exceptions" className="min-w-0">
      <Stack>
        <Typography as="h3" variant="subheading">
          Schedule exceptions
        </Typography>
        {!items.length ? (
          <Typography as="p" variant="caption" tone="muted">
            No exceptions.
          </Typography>
        ) : (
          <ul className="divide-y divide-border border border-border">
            {items.map((item) => (
              <li key={item.id} className="min-w-0 p-3">
                <Stack gap="compact">
                  <Typography as="p" className="[overflow-wrap:anywhere]">
                    {item.occurrenceLabel}
                  </Typography>
                  <StatusBadge tone="neutral">{exceptionLabels[item.kind]}</StatusBadge>
                  {item.detail && (
                    <Typography as="p" variant="caption" tone="muted">
                      {item.detail}
                    </Typography>
                  )}
                  {!readOnly && (
                    <Inline>
                      {onEdit && (item.editable ?? item.removable) && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={disabled}
                          aria-label={"Edit " + item.occurrenceLabel}
                          onClick={() => onEdit(item.id)}
                        >
                          Edit
                        </Button>
                      )}
                      {onRemove && item.removable && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={disabled}
                          aria-label={"Remove " + item.occurrenceLabel}
                          onClick={() => onRemove(item.id)}
                        >
                          Remove
                        </Button>
                      )}
                    </Inline>
                  )}
                </Stack>
              </li>
            ))}
          </ul>
        )}
        {!readOnly && onAdd && (
          <Button variant="outline" disabled={disabled} className="self-start" onClick={onAdd}>
            Add exception
          </Button>
        )}
      </Stack>
    </section>
  );
}
export type ScheduleConflict = {
  id: string;
  title: string;
  detail: string;
  severity: "warning" | "blocking";
  action?: ReactNode;
};
/** Presents supplied conflicts. No inference of overlap or booking authority. */
export function ScheduleConflictList({ items }: { items: readonly ScheduleConflict[] }) {
  const tone: Record<ScheduleConflict["severity"], Exclude<StatusTone, "neutral">> = {
    warning: "attention",
    blocking: "danger",
  };
  if (!items.length) return null;
  return (
    <section aria-label="Scheduling conflicts" className="min-w-0">
      <Stack gap="compact">
        {items.map((item) => (
          <WorkspaceNotice
            key={item.id}
            tone={tone[item.severity]}
            announcement={item.severity === "blocking" ? "assertive" : "off"}
          >
            <Stack gap="compact">
              <strong>{item.title}</strong>
              <span>{item.detail}</span>
              {item.action}
            </Stack>
          </WorkspaceNotice>
        ))}
      </Stack>
    </section>
  );
}
