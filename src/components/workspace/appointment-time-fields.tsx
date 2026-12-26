import { useState } from "react";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";

const durations = [
  { value: "30", label: "30 minutes" },
  { value: "60", label: "1 hour" },
  { value: "120", label: "2 hours" },
  { value: "end", label: "End time" },
] as const;

function parts(value: string) {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(value);
  return { date: match?.[1] ?? "", time: match?.[2] ?? "" };
}

function join(date: string, time: string) {
  return date && time ? `${date}T${time}` : "";
}

function minutesBetween(start: string, end: string) {
  const from = new Date(start).getTime();
  const until = new Date(end).getTime();
  if (!Number.isFinite(from) || !Number.isFinite(until)) return null;
  return Math.round((until - from) / 60000);
}

/** Adds minutes to a local `datetime-local` value, keeping the viewer's wall clock. */
export function shiftLocalDateTime(value: string, minutes: number) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  date.setMinutes(date.getMinutes() + minutes);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function presetOf(start: string, end: string) {
  const minutes = minutesBetween(start, end);
  if (minutes === 30 || minutes === 60 || minutes === 120) return String(minutes);
  return "end";
}

/**
 * Date, start and duration for an appointment or event. Changing the start keeps
 * the current length. The draft still stores local start and end values.
 */
export function AppointmentTimeFields({
  start,
  end,
  timezone,
  disabled,
  startError,
  endError,
  onChange,
}: {
  start: string;
  end: string;
  timezone: string;
  disabled?: boolean;
  startError?: string;
  endError?: string;
  onChange: (next: { start: string; end: string }) => void;
}) {
  const startParts = parts(start);
  const endParts = parts(end);
  const detected = presetOf(start, end);
  const [chosen, setChosen] = useState<string | null>(null);
  const duration = chosen ?? detected;
  const showEnd = duration === "end";

  function keepLength(nextStart: string, previousStart: string, previousEnd: string) {
    const length = minutesBetween(previousStart, previousEnd);
    if (!nextStart || length === null || length <= 0) return previousEnd;
    return shiftLocalDateTime(nextStart, length);
  }

  return (
    <Stack gap="compact">
      <Field label="Date" required error={startError && !startParts.date ? startError : undefined}>
        <Input
          type="date"
          required
          disabled={disabled}
          value={startParts.date}
          onChange={(event) => {
            const nextStart = join(event.target.value, startParts.time || "09:00");
            onChange({ start: nextStart, end: keepLength(nextStart, start, end) });
          }}
        />
      </Field>
      <Field label="Start" required error={startError}>
        <Input
          type="time"
          required
          disabled={disabled}
          value={startParts.time}
          onChange={(event) => {
            const nextStart = join(startParts.date, event.target.value);
            onChange({ start: nextStart, end: keepLength(nextStart, start, end) });
          }}
        />
      </Field>
      <Field label="Duration" error={showEnd ? undefined : endError}>
        <Select
          disabled={disabled}
          value={duration}
          onChange={(event) => {
            const next = event.target.value;
            setChosen(next);
            if (next !== "end" && start) onChange({ start, end: shiftLocalDateTime(start, Number(next)) });
          }}
        >
          {durations.map((choice) => (
            <option key={choice.value} value={choice.value}>
              {choice.label}
            </option>
          ))}
        </Select>
      </Field>
      {showEnd && (
        <>
          <Field label="End date" required error={endError && !endParts.date ? endError : undefined}>
            <Input
              type="date"
              required
              disabled={disabled}
              value={endParts.date}
              onChange={(event) => onChange({ start, end: join(event.target.value, endParts.time || startParts.time) })}
            />
          </Field>
          <Field label="End time" required error={endError}>
            <Input
              type="time"
              required
              disabled={disabled}
              value={endParts.time}
              onChange={(event) => onChange({ start, end: join(endParts.date || startParts.date, event.target.value) })}
            />
          </Field>
        </>
      )}
      <Typography variant="caption" tone="muted">
        Times use {timezone}.
      </Typography>
    </Stack>
  );
}
