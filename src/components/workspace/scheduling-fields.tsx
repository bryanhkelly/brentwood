import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field, FieldError } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Checkbox, Radio } from "../ui/choice";
import { Label } from "../ui/label";
import { comfortableControlHeight } from "../ui/control-styles";
import { cn } from "../../lib/utils";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { SelectionCard } from "./selection-card";
import { QueryState } from "./query-state";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { useBrentwood } from "../ui/provider";

export type AvailabilitySlot = {
  id: string;
  label: string;
  state: "available" | "unavailable" | "held" | "conflict";
  detail?: string;
};
export type AvailabilityDay = { id: string; label: string; slots: readonly AvailabilitySlot[] };
/** Owner supplies actual availability and localized times. Selection never reserves a slot. */
export function AvailabilityPicker({
  label: labelProp,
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
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.schedule.availableTimes;
  const name = useId();
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-[var(--space-standard)]">
      <legend>
        <Typography variant="subheading">{label}</Typography>
      </legend>
      <Typography as="p" variant="caption" tone="muted">
        {strings.schedule.timeZoneValue(timezone)}
      </Typography>
      <QueryState
        loading={loading}
        error={error}
        onRetry={onRetry}
        isEmpty={!days.some((day) => day.slots.length)}
        empty={<EmptyState title={strings.schedule.noTimes} description={strings.schedule.noTimesHint} />}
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
                    {strings.schedule.noTimesSupplied}
                  </Typography>
                ) : (
                  day.slots.map((slot) => (
                    <SelectionCard
                      key={slot.id}
                      kind="radio"
                      name={name}
                      value={slot.id}
                      title={slot.label}
                      detail={[strings.status.slot[slot.state], slot.detail].filter(Boolean).join(" · ")}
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
export type TimeZoneOption = { id: string; label: string; disabled?: boolean };
/** No implicit browser timezone or conversion. */
export function TimeZoneField({
  label: labelProp,
  value,
  options,
  onChange,
  disabled = false,
  error,
}: {
  label?: string;
  value: string;
  options: readonly TimeZoneOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.schedule.timeZone;
  return (
    <Field label={label} error={error}>
      <Select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        <option value="">{strings.schedule.chooseTimeZone}</option>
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
const weekdayIds: readonly RecurrenceWeekday[] = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
/** Weekday names in the provider locale. January 1, 2024 was a Monday. */
function weekdayOptions(locale: string) {
  const format = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" });
  return weekdayIds.map((id, index) => ({ id, label: format.format(new Date(Date.UTC(2024, 0, 1 + index))) }));
}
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
  const { strings, locale } = useBrentwood();
  function update(change: Partial<RecurrenceDraft>) {
    if (!disabled) onChange({ ...value, ...change });
  }
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-[var(--space-standard)]">
      <legend>
        <Typography variant="subheading">{strings.schedule.recurrence}</Typography>
      </legend>
      <Field label={strings.schedule.repeat} error={errors.frequency}>
        <Select
          value={value.frequency}
          onChange={(event) => update({ frequency: event.target.value as RecurrenceFrequency })}
        >
          <option value="none">{strings.schedule.doesNotRepeat}</option>
          <option value="daily">{strings.schedule.daily}</option>
          <option value="weekly">{strings.schedule.weekly}</option>
          <option value="monthly">{strings.schedule.monthly}</option>
        </Select>
      </Field>
      {value.frequency !== "none" && (
        <>
          <Field
            label={strings.schedule.repeatInterval}
            description={strings.schedule.repeatIntervalHint}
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
            <fieldset className="min-w-0 space-y-[var(--space-compact)]">
              <legend>
                <Typography variant="label">{strings.schedule.repeatOn}</Typography>
              </legend>
              <div className="flex min-w-0 flex-wrap gap-x-[var(--space-standard)] gap-y-[var(--space-compact)]">
                {weekdayOptions(locale).map((day) => (
                  <label
                    key={day.id}
                    data-type="body"
                    className="v7-type flex min-h-11 items-center gap-[var(--space-compact)]"
                  >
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
              {errors.weekdays && <FieldError>{errors.weekdays}</FieldError>}
            </fieldset>
          )}
          <Field label={strings.schedule.ends} error={errors.end}>
            <Select
              value={value.end}
              onChange={(event) => update({ end: event.target.value as RecurrenceDraft["end"] })}
            >
              <option value="never">{strings.schedule.noEndDate}</option>
              <option value="date">{strings.schedule.onDate}</option>
              <option value="count">{strings.schedule.afterOccurrences}</option>
            </Select>
          </Field>
          {value.end === "date" && (
            <Field label={strings.schedule.endDate} error={errors.endDate}>
              <Input type="date" value={value.endDate} onChange={(event) => update({ endDate: event.target.value })} />
            </Field>
          )}
          {value.end === "count" && (
            <Field label={strings.schedule.occurrenceCount} error={errors.count}>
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
  const { strings } = useBrentwood();
  return (
    <section aria-label={strings.schedule.exceptions} className="min-w-0">
      <Stack>
        <Typography as="h3" variant="subheading">
          {strings.schedule.exceptions}
        </Typography>
        {!items.length ? (
          <Typography as="p" variant="caption" tone="muted">
            {strings.schedule.noExceptions}
          </Typography>
        ) : (
          <ul className="divide-y divide-border border border-border">
            {items.map((item) => (
              <li key={item.id} className="min-w-0 p-3">
                <Stack gap="compact">
                  <Typography as="p" className="[overflow-wrap:anywhere]">
                    {item.occurrenceLabel}
                  </Typography>
                  <StatusBadge tone="neutral">{strings.status.exception[item.kind]}</StatusBadge>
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
                          aria-label={strings.common.editItem(item.occurrenceLabel)}
                          onClick={() => onEdit(item.id)}
                        >
                          {strings.common.edit}
                        </Button>
                      )}
                      {onRemove && item.removable && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={disabled}
                          aria-label={strings.remove(item.occurrenceLabel)}
                          onClick={() => onRemove(item.id)}
                        >
                          {strings.common.remove}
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
            {strings.schedule.addException}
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
  const { strings } = useBrentwood();
  const tone: Record<ScheduleConflict["severity"], Exclude<StatusTone, "neutral">> = {
    warning: "attention",
    blocking: "danger",
  };
  if (!items.length) return null;
  return (
    <section aria-label={strings.schedule.conflicts} className="min-w-0">
      <Stack gap="compact">
        {items.map((item) => (
          <Notice
            key={item.id}
            tone={tone[item.severity]}
            announcement={item.severity === "blocking" ? "assertive" : "off"}
          >
            <Stack gap="compact">
              <strong>{item.title}</strong>
              <span>{item.detail}</span>
              {item.action}
            </Stack>
          </Notice>
        ))}
      </Stack>
    </section>
  );
}

/** @deprecated Use TimeZoneField. Same canonical implementation; retained for V1 migration. */
export const TimezoneField = TimeZoneField;

/** @deprecated Use TimeZoneOption. Same canonical type; retained for V1 migration. */
export type TimezoneOption = TimeZoneOption;

/** Owner-provided free/busy matrix; never discloses the contents of another person's calendar. */
export function SchedulingAssistant({
  participants,
  slots,
  suggestions,
  selected,
  onSelect,
  timezone,
}: {
  participants: readonly { id: string; name: string; busy: readonly { start: number; end: number }[] }[];
  slots: readonly { minute: number; label: string }[];
  suggestions: readonly { minute: number; label: string }[];
  selected?: number;
  onSelect: (minute: number) => void;
  timezone: string;
}) {
  const suggestionGroup = useId();
  return (
    <Stack>
      <Typography variant="caption" tone="muted">
        {timezone} · Free/busy only
      </Typography>
      <div
        className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-ring"
        role="region"
        aria-label="Participant availability"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard access to the overflow region
        tabIndex={0}
      >
        <table className="w-full min-w-max border-collapse text-xs">
          <thead>
            <tr>
              <th scope="col" className="border border-border p-[var(--space-compact)] text-start">
                Participant
              </th>
              {slots.map((slot) => (
                <th key={slot.minute} scope="col" className="border border-border p-[var(--space-compact)]">
                  {slot.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {participants.map((person) => (
              <tr key={person.id}>
                <th scope="row" className="border border-border p-[var(--space-compact)] text-start">
                  {person.name}
                </th>
                {slots.map((slot) => {
                  const busy = person.busy.some(
                    (interval) => interval.start < slot.minute + 30 && interval.end > slot.minute,
                  );
                  return (
                    <td
                      key={slot.minute}
                      className={
                        busy
                          ? "border border-border bg-muted p-[var(--space-compact)] text-muted-foreground"
                          : "border border-border bg-card p-[var(--space-compact)]"
                      }
                    >
                      {busy ? "Busy" : "Free"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <fieldset className="min-w-0">
        <legend className="mb-[var(--space-compact)]">
          <Typography variant="subheading">Suggested times</Typography>
        </legend>
        {suggestions.length ? (
          <Inline>
            {suggestions.map((slot) => (
              <Label
                key={slot.minute}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-[var(--space-compact)]",
                  comfortableControlHeight,
                )}
              >
                <Radio
                  name={suggestionGroup}
                  value={String(slot.minute)}
                  checked={selected === slot.minute}
                  onChange={() => onSelect(slot.minute)}
                />
                {slot.label}
              </Label>
            ))}
          </Inline>
        ) : (
          <EmptyState title="No common available times" description="Try another date or shorter duration." />
        )}
      </fieldset>
    </Stack>
  );
}
