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
import { pageQueryProps } from "./window-state";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { useBrentwood } from "../ui/full-context";
import { RecordList, RecordRow } from "./record-list";
import { RecordCommand } from "./record-command";
import { DeferredContent } from "./deferred-feature-boundary";
import type {
  SchedulingFieldsControls,
  RecurrenceFieldsContentProps,
  ScheduleExceptionCollectionContentProps,
  SchedulingAssistantContentProps,
} from "./scheduling-fields-content";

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
        {...pageQueryProps(loading, error, loading, "list", onRetry, !days.some((day) => day.slots.length))}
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

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: SchedulingFieldsControls = {
  useBrentwood,
  Typography,
  Field,
  Select,
  Input,
  Checkbox,
  FieldError,
  Stack,
  RecordList,
  RecordRow,
  StatusBadge,
  RecordCommand,
  Button,
  Inline,
  Label,
  cn,
  comfortableControlHeight,
  Radio,
  EmptyState,
};

const loadRecurrenceFields = () =>
  import("./scheduling-fields-content").then((module) => ({ default: module.RecurrenceFields }));
/** Controlled recurrence draft, not a rule generator. No recurrence expansion, DST or date arithmetic. */
export function RecurrenceFields(props: RecurrenceFieldsContentProps) {
  return <DeferredContent load={loadRecurrenceFields} props={{ ...props, controls }} />;
}
export type ScheduleException = {
  id: string;
  occurrenceLabel: string;
  kind: "cancelled" | "rescheduled" | "unavailable";
  detail?: string;
  removable?: boolean;
  editable?: boolean;
};

const loadScheduleExceptionCollection = () =>
  import("./scheduling-fields-content").then((module) => ({ default: module.ScheduleExceptionCollection }));
/** Explicit exception records, with caller-authorized edit/remove commands. */
export function ScheduleExceptionCollection(props: ScheduleExceptionCollectionContentProps) {
  return <DeferredContent load={loadScheduleExceptionCollection} props={{ ...props, controls }} />;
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

const loadSchedulingAssistant = () =>
  import("./scheduling-fields-content").then((module) => ({ default: module.SchedulingAssistant }));
/** Owner-provided free/busy matrix; never discloses the contents of another person's calendar. */
export function SchedulingAssistant(props: SchedulingAssistantContentProps) {
  return <DeferredContent load={loadSchedulingAssistant} props={{ ...props, controls }} />;
}
