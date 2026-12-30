import { useId } from "react";
import type { RecurrenceDraft, RecurrenceFrequency, RecurrenceWeekday, ScheduleException } from "./scheduling-fields";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type SchedulingFieldsControls = {
  useBrentwood: typeof import("../ui/full-context").useBrentwood;
  Typography: typeof import("../ui/typography").Typography;
  Field: typeof import("../ui/field").Field;
  Select: typeof import("../ui/select").Select;
  Input: typeof import("../ui/input").Input;
  Checkbox: typeof import("../ui/choice").Checkbox;
  FieldError: typeof import("../ui/field").FieldError;
  Stack: typeof import("../ui/layout").Stack;
  RecordList: typeof import("./record-list").RecordList;
  RecordRow: typeof import("./record-list").RecordRow;
  StatusBadge: typeof import("./workspace-panel").StatusBadge;
  RecordCommand: typeof import("./record-command").RecordCommand;
  Button: typeof import("../ui/button").Button;
  Inline: typeof import("../ui/layout").Inline;
  Label: typeof import("../ui/label").Label;
  cn: typeof import("../../lib/utils").cn;
  comfortableControlHeight: typeof import("../ui/control-styles").comfortableControlHeight;
  Radio: typeof import("../ui/choice").Radio;
  EmptyState: typeof import("./empty-state").EmptyState;
};

export type RecurrenceFieldsContentProps = {
  value: RecurrenceDraft;
  onChange: (value: RecurrenceDraft) => void;
  disabled?: boolean;
  errors?: Partial<Record<keyof RecurrenceDraft, string>>;
};
export type ScheduleExceptionCollectionContentProps = {
  items: readonly ScheduleException[];
  onAdd?: () => void;
  onRemove?: (id: string) => void;
  onEdit?: (id: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
};
export type SchedulingAssistantContentProps = {
  participants: readonly { id: string; name: string; busy: readonly { start: number; end: number }[] }[];
  slots: readonly { minute: number; label: string }[];
  suggestions: readonly { minute: number; label: string }[];
  selected?: number;
  onSelect: (minute: number) => void;
  timezone: string;
};

const weekdayIds: readonly RecurrenceWeekday[] = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

/** Weekday names in the provider locale. January 1, 2024 was a Monday. */
function weekdayOptions(locale: string) {
  const format = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" });
  return weekdayIds.map((id, index) => ({ id, label: format.format(new Date(Date.UTC(2024, 0, 1 + index))) }));
}

export function RecurrenceFields({
  controls,
  value,
  onChange,
  disabled = false,
  errors = {},
}: RecurrenceFieldsContentProps & { controls: SchedulingFieldsControls }) {
  const { useBrentwood, Typography, Field, Select, Input, Checkbox, FieldError } = controls;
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

export function ScheduleExceptionCollection({
  controls,
  items,
  onAdd,
  onRemove,
  onEdit,
  disabled = false,
  readOnly = false,
}: ScheduleExceptionCollectionContentProps & { controls: SchedulingFieldsControls }) {
  const { useBrentwood, Stack, Typography, RecordList, RecordRow, StatusBadge, RecordCommand, Button } = controls;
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
          <RecordList>
            {items.map((item) => (
              <RecordRow
                key={item.id}
                title={item.occurrenceLabel}
                detail={item.detail}
                status={<StatusBadge tone="neutral">{strings.status.exception[item.kind]}</StatusBadge>}
                actions={
                  !readOnly && (
                    <>
                      {onEdit && (item.editable ?? item.removable) && (
                        <RecordCommand
                          label={strings.common.edit}
                          disabled={disabled}
                          name={strings.common.editItem(item.occurrenceLabel)}
                          onClick={() => onEdit(item.id)}
                        />
                      )}
                      {onRemove && item.removable && (
                        <RecordCommand
                          label={strings.common.remove}
                          disabled={disabled}
                          name={strings.remove(item.occurrenceLabel)}
                          onClick={() => onRemove(item.id)}
                        />
                      )}
                    </>
                  )
                }
              />
            ))}
          </RecordList>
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

export function SchedulingAssistant({
  controls,
  participants,
  slots,
  suggestions,
  selected,
  onSelect,
  timezone,
}: SchedulingAssistantContentProps & { controls: SchedulingFieldsControls }) {
  const { Stack, Typography, Inline, Label, cn, comfortableControlHeight, Radio, EmptyState } = controls;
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
