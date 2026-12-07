import { useId } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { cn } from "../../lib/utils";
import type { ScheduleDay, ScheduleEntry } from "./schedule-week";
import { useBrentwood } from "../ui/provider";

type CalendarProps = {
  label: string;
  entries: readonly ScheduleEntry[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  onEntryOpen: (entry: ScheduleEntry) => void;
  onDayOverflow?: (date: string) => void;
};

/** Month cells are supplied in calendar order, including leading/trailing blanks.
 * Native date buttons remain keyboard accessible; no route or date arithmetic here. */
export function MonthCalendar({
  label,
  weekdays,
  cells,
  entries,
  selectedDate,
  onDateChange,
  onEntryOpen,
  onDayOverflow,
  density = "standard",
  showSelectedAgenda = true,
}: CalendarProps & {
  density?: "standard" | "compact";
  showSelectedAgenda?: boolean;
  weekdays: readonly string[];
  cells: readonly (ScheduleDay | null)[];
}) {
  const heading = useId();
  const { strings } = useBrentwood();
  if (density === "compact") {
    const selectedEntries = entries.filter((entry) => entry.date === selectedDate);
    return (
      <section aria-labelledby={heading} className="min-w-0">
        <Typography as="h2" variant="subheading" id={heading} className="mb-3">
          {label}
        </Typography>
        <table className="w-full table-fixed border-collapse" aria-label={label}>
          <thead>
            <tr>
              {weekdays.map((day, i) => (
                <th
                  key={i}
                  scope="col"
                  aria-label={day}
                  className="pb-2 text-center text-xs font-medium text-muted-foreground"
                >
                  {day.slice(0, 1)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.ceil(cells.length / 7) }, (_, week) => (
              <tr key={week}>
                {Array.from({ length: 7 }, (_, index) => {
                  const day = cells[week * 7 + index];
                  const count = day ? entries.filter((item) => item.date === day.date).length : 0;
                  return (
                    <td key={index} className="p-0 text-center">
                      {day && (
                        <Button
                          size="sm"
                          variant={day.date === selectedDate ? "outline-selected" : "ghost"}
                          aria-label={day.label + (count ? `, ${count} scheduled` : "")}
                          aria-pressed={day.date === selectedDate}
                          aria-current={day.today ? "date" : undefined}
                          className={cn("min-h-8 w-full min-w-0 px-0 tabular-nums", count > 0 && "font-bold underline")}
                          onClick={() => onDateChange(day.date)}
                        >
                          {day.shortLabel}
                        </Button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {showSelectedAgenda && (
          <div className="mt-3 border-t border-border pt-3">
            {selectedEntries.length ? (
              <ul className="space-y-2">
                {selectedEntries.map((entry) => (
                  <li key={entry.id}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-auto w-full justify-start whitespace-normal text-start"
                      onClick={() => onEntryOpen(entry)}
                    >
                      {entry.timeLabel} · {entry.title}
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p role="status" className="text-xs text-muted-foreground">
                {strings.schedule.nothingScheduled}
              </p>
            )}
          </div>
        )}
      </section>
    );
  }
  return (
    <section aria-labelledby={heading} className="min-w-0">
      <Typography as="h2" variant="section" id={heading} className="mb-3">
        {label}
      </Typography>
      {/* A scrollable region must be focusable so keyboard users can scroll it (WCAG 2.1.1). */}
      <div
        className="min-w-0 overflow-x-auto border border-border bg-card focus-visible:outline-2 focus-visible:outline-ring"
        role="region"
        aria-label={label + " scroll area"}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
      >
        <table className="w-full min-w-[35rem] table-fixed border-collapse text-sm" aria-label={label}>
          <thead>
            <tr>
              {weekdays.map((day, i) => (
                <th
                  key={i}
                  scope="col"
                  className="border-b border-e border-border p-2 text-center text-xs font-medium text-muted-foreground last:border-e-0"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.ceil(cells.length / 7) }, (_, week) => (
              <tr key={week}>
                {Array.from({ length: 7 }, (_, index) => {
                  const day = cells[week * 7 + index];
                  const items = day ? entries.filter((item) => item.date === day.date) : [];
                  return (
                    <td
                      key={index}
                      className={cn(
                        "h-28 border-b border-e border-border p-1 align-top last:border-e-0",
                        day?.date === selectedDate && "bg-accent",
                      )}
                    >
                      {day && (
                        <Stack gap="compact">
                          <Button
                            size="sm"
                            variant={day.date === selectedDate ? "outline-selected" : "ghost"}
                            aria-label={day.shortLabel + " — " + day.label}
                            aria-pressed={day.date === selectedDate}
                            aria-current={day.today ? "date" : undefined}
                            className="w-full justify-start"
                            onClick={() => onDateChange(day.date)}
                          >
                            {day.shortLabel}
                          </Button>
                          {(onDayOverflow ? items.slice(0, 3) : items).map((item) => (
                            <Button
                              key={item.id}
                              variant="outline"
                              size="sm"
                              className="h-auto w-full justify-start text-start [overflow-wrap:anywhere]"
                              aria-label={item.title}
                              title={item.timeLabel + " · " + item.title}
                              onClick={() => onEntryOpen(item)}
                            >
                              <span className="min-w-0 truncate">
                                {item.sourceLabel && (
                                  <span className="me-1 font-normal text-muted-foreground">{item.sourceLabel} ·</span>
                                )}
                                {item.title}
                              </span>
                            </Button>
                          ))}
                          {onDayOverflow && items.length > 3 && (
                            <Button size="sm" variant="ghost" onClick={() => onDayOverflow(day.date)}>
                              +{items.length - 3} more
                            </Button>
                          )}
                        </Stack>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Seven-day overview. Small screens stack dates in reading order. */
export function WeekCalendar({
  label,
  days,
  entries,
  selectedDate,
  onDateChange,
  onEntryOpen,
}: CalendarProps & { days: readonly ScheduleDay[] }) {
  const { strings } = useBrentwood();
  return (
    <section aria-label={label} className="min-w-0 grid grid-cols-1 border border-border bg-card xl:grid-cols-7">
      {days.map((day) => (
        <section
          key={day.date}
          aria-label={day.label}
          className="min-w-0 border-b border-border p-3 last:border-b-0 xl:border-b-0 xl:border-e xl:last:border-e-0"
        >
          <Stack gap="compact">
            <Button
              variant={day.date === selectedDate ? "outline-selected" : "outline"}
              aria-label={day.shortLabel + " — " + day.label}
              aria-pressed={day.date === selectedDate}
              aria-current={day.today ? "date" : undefined}
              className="w-full"
              onClick={() => onDateChange(day.date)}
            >
              {day.shortLabel}
            </Button>
            {entries.filter((entry) => entry.date === day.date).length === 0 ? (
              <Typography as="p" variant="caption" tone="muted">
                {strings.schedule.nothingScheduled}
              </Typography>
            ) : (
              <ul className="space-y-2">
                {entries
                  .filter((entry) => entry.date === day.date)
                  .map((entry) => (
                    <li key={entry.id} className="min-w-0 border border-border bg-muted/30 p-2">
                      <Stack gap="compact">
                        <Typography variant="caption" tone="muted">
                          {entry.timeLabel}
                          {entry.sourceLabel ? " · " + entry.sourceLabel : ""}
                        </Typography>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto justify-start px-1 text-start [overflow-wrap:anywhere]"
                          onClick={() => onEntryOpen(entry)}
                        >
                          {entry.title}
                        </Button>
                        {entry.description && (
                          <Typography as="p" variant="caption">
                            {entry.description}
                          </Typography>
                        )}
                      </Stack>
                    </li>
                  ))}
              </ul>
            )}
          </Stack>
        </section>
      ))}
    </section>
  );
}

/** Displays a local wall-clock value; conversion and DST policy are owner-owned. */
export function LocalDateTimeField({
  label,
  timezone,
  value,
  onChange,
  required,
  disabled,
  error,
}: {
  label: string;
  timezone: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  error?: string;
}) {
  return (
    <Field label={label} description={"Time zone: " + timezone} required={required} error={error}>
      <Input
        type="datetime-local"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 max-w-full"
      />
    </Field>
  );
}

/** @deprecated Use WeekCalendar. Same canonical implementation; retained for V1 migration. */
export const CalendarWeekGrid = WeekCalendar;

/** @deprecated Use MonthCalendar. Same canonical implementation; retained for V1 migration. */
export const CalendarMonthGrid = MonthCalendar;
