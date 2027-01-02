import { useId, type ReactNode } from "react";
import { ActivityIcon, activityColor, activityText, type ActivityType } from "../ui/activity";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/choice";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { cn } from "../../lib/utils";
import { CalendarEventPreview, type ScheduleColor, type ScheduleDay, type ScheduleEntry } from "./schedule-week";
import { useBrentwood } from "../ui/full-context";
import { dayStartMinute, onDay, slotIsPast, spansDays, weekSegments } from "./calendar-span";

// Calendar source colors are independent of action and status semantics.
const calendarAppearance: Record<ScheduleColor, string> = {
  learning: "border-calendar-learning-accent bg-calendar-learning-background text-calendar-learning-foreground",
  assessment: "border-calendar-assessment-accent bg-calendar-assessment-background text-calendar-assessment-foreground",
  community: "border-calendar-community-accent bg-calendar-community-background text-calendar-community-foreground",
  study: "border-calendar-study-accent bg-calendar-study-background text-calendar-study-foreground",
  conference: "border-calendar-conference-accent bg-calendar-conference-background text-calendar-conference-foreground",
  personal: "border-calendar-personal-accent bg-calendar-personal-background text-calendar-personal-foreground",
  observance: "border-calendar-observance-accent bg-calendar-observance-background text-calendar-observance-foreground",
  service: "border-calendar-service-accent bg-calendar-service-background text-calendar-service-foreground",
};

function eventAppearance(entry: ScheduleEntry) {
  const color = entry.color ?? (entry.activity && activityColor(entry.activity));
  return color ? calendarAppearance[color] : undefined;
}

/** Controlled calendar visibility. Category text is always present alongside the swatch. */
export function CalendarSourceFilter({
  sources,
  onChange,
}: {
  sources: readonly { id: string; label: string; color: ScheduleColor; activity?: ActivityType; checked: boolean }[];
  onChange: (id: string, checked: boolean) => void;
}) {
  return (
    <fieldset className="min-w-0 space-y-1">
      <legend className="sr-only">Visible calendars</legend>
      {sources.map((source) => (
        <label
          key={source.id}
          data-type="body"
          className="v7-type flex min-h-10 items-center gap-[var(--space-compact)]"
        >
          <Checkbox checked={source.checked} onChange={(event) => onChange(source.id, event.target.checked)} />
          <span
            aria-hidden="true"
            className={cn("size-3 shrink-0 rounded-sm border", calendarAppearance[source.color])}
          />
          {source.activity && <ActivityIcon type={source.activity} />}
          <span className="min-w-0 break-words">{source.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

type CalendarProps = {
  label: string;
  entries: readonly ScheduleEntry[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  onEntryOpen: (entry: ScheduleEntry) => void;
  preview?: (entry: ScheduleEntry) => ReactNode;
  onDayOverflow?: (date: string) => void;
};

function chipStart(entry: ScheduleEntry) {
  if (entry.allDay || entry.startMinute === undefined) return null;
  return entry.timeLabel.split("–")[0];
}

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
  preview,
  onDayOverflow,
  onSlotSelect,
  today,
  nowMinute,
  density = "standard",
  showSelectedAgenda = true,
  hideHeading = false,
}: CalendarProps & {
  density?: "standard" | "compact";
  showSelectedAgenda?: boolean;
  hideHeading?: boolean;
  /** An empty part of a day was chosen, to create an event that day; the time is 9:00. */
  onSlotSelect?: (date: string, startMinute: number) => void;
  /** Local date key. Days before it do not offer the add control. */
  today?: string;
  nowMinute?: number;
  weekdays: readonly string[];
  cells: readonly (ScheduleDay | null)[];
}) {
  const heading = useId();
  const { strings } = useBrentwood();
  const selectedEntries = entries.filter((entry) => onDay(entry, selectedDate));
  const selectedDay = selectedEntries.length ? (
    <ul className="space-y-[var(--space-compact)]">
      {selectedEntries.map((entry) => (
        <li key={entry.id}>
          <CalendarEventPreview
            variant="outline"
            size="sm"
            className="h-auto w-full justify-start whitespace-normal text-start"
            title={activityText(strings.activity, entry.activity, entry.timeLabel + " · " + entry.title)}
            entry={entry}
            preview={preview}
            onOpen={onEntryOpen}
          >
            {entry.activity && <ActivityIcon type={entry.activity} size="compact" />}
            <span className="min-w-0">
              {entry.timeLabel} · {entry.title}
            </span>
          </CalendarEventPreview>
        </li>
      ))}
    </ul>
  ) : (
    <Typography as="p" role="status" variant="caption" tone="muted">
      {strings.schedule.nothingScheduled}
    </Typography>
  );
  if (density === "compact") {
    return (
      <section aria-labelledby={heading} className="min-w-0">
        <Typography
          as="h2"
          variant="subheading"
          id={heading}
          className={hideHeading ? "sr-only" : "mb-[var(--space-standard)]"}
        >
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
                  data-type="caption"
                  data-weight="medium"
                  data-tone="muted"
                  className="v7-type pb-[var(--space-compact)] text-center"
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
                  const count = day ? entries.filter((item) => onDay(item, day.date)).length : 0;
                  return (
                    <td key={index} className="p-0 text-center">
                      {day && (
                        <Button
                          size="sm"
                          variant={day.date === selectedDate ? "outline-selected" : "ghost"}
                          aria-label={day.label + (count ? `, ${count} scheduled` : "")}
                          aria-pressed={day.date === selectedDate}
                          aria-current={day.today ? "date" : undefined}
                          className={cn(
                            "min-h-8 w-full min-w-0 px-0 tabular-nums",
                            count > 0 && "underline",
                            today && day.date < today && "opacity-70",
                          )}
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
          <div className="mt-[var(--space-standard)] border-t border-border pt-[var(--space-standard)]">
            {selectedDay}
          </div>
        )}
      </section>
    );
  }
  return (
    <section aria-labelledby={heading} className="min-w-0">
      <Typography
        as="h2"
        variant="section"
        id={heading}
        className={hideHeading ? "sr-only" : "mb-[var(--space-standard)]"}
      >
        {label}
      </Typography>
      {/* A scrollable region must be focusable so keyboard users can scroll it (WCAG 2.1.1). */}
      <div
        className="min-w-0 overflow-x-auto border border-border bg-card v7-focus-boundary"
        role="region"
        aria-label={label + " scroll area"}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
      >
        <table
          data-type="body"
          className="v7-type w-full sm:min-w-[35rem] table-fixed border-collapse"
          aria-label={label}
        >
          <thead>
            <tr>
              {weekdays.map((day, i) => (
                <th
                  key={i}
                  scope="col"
                  data-type="caption"
                  data-weight="medium"
                  data-tone="muted"
                  className="v7-type border-b border-e border-border p-[var(--space-compact)] text-center last:border-e-0"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.ceil(cells.length / 7) }, (_, week) => {
              const row = Array.from({ length: 7 }, (_, index) => cells[week * 7 + index]);
              const bars = weekSegments(
                entries.filter(spansDays),
                row.map((day) => day?.date),
              );
              return (
                <tr key={week}>
                  {row.map((day, index) => {
                    const items = day ? entries.filter((item) => !spansDays(item) && onDay(item, day.date)) : [];
                    const limit = Math.max(0, 3 - bars.lanes);
                    const addMinute = day ? dayStartMinute(day.date, today, nowMinute) : null;
                    return (
                      <td
                        key={index}
                        className={cn(
                          "group relative h-24 border-b border-e border-border p-1 align-top last:border-e-0",
                          !day && "bg-muted/30",
                          day && today && day.date < today && "opacity-70",
                        )}
                      >
                        {day && (
                          <Stack gap="compact" className="h-full">
                            <Inline align="start" justify="between" wrap={false}>
                              <Button
                                size="sm"
                                variant={day.date === selectedDate ? "outline-selected" : "ghost"}
                                aria-label={day.shortLabel + " — " + day.label}
                                aria-pressed={day.date === selectedDate}
                                aria-current={day.today ? "date" : undefined}
                                // On a phone the whole day is the target; its events are listed below the month.
                                className="min-h-8 w-8 justify-center px-0 tabular-nums max-sm:after:absolute max-sm:after:inset-0"
                                onClick={() => onDateChange(day.date)}
                              >
                                {day.shortLabel}
                              </Button>
                              {onSlotSelect && addMinute !== null && (
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className={cn(
                                    // A phone's cell has room for the date only; the page's own create action adds events there.
                                    "text-primary opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 max-sm:hidden",
                                    day.date === selectedDate && "opacity-100",
                                  )}
                                  aria-label={"Add event on " + day.label}
                                  title={"Add event on " + day.label}
                                  onClick={() => onSlotSelect(day.date, addMinute)}
                                >
                                  <ProductIcon name="add" />
                                </Button>
                              )}
                            </Inline>
                            {Array.from({ length: bars.lanes }, (_, lane) => {
                              const bar = bars.segments.find(
                                (segment) => segment.lane === lane && segment.start === index,
                              );
                              return (
                                <div key={"lane" + lane} className="relative min-h-8">
                                  {bar && (
                                    <CalendarEventPreview
                                      variant="outline"
                                      size="sm"
                                      className={cn(
                                        "absolute inset-y-0 start-0 z-10 min-h-8 max-w-none justify-start border-0 border-s-2 px-1.5 text-start",
                                        eventAppearance(bar.entry),
                                      )}
                                      // A bar reaches across the cells it covers: each further day adds a cell, its padding and its border.
                                      style={{
                                        width:
                                          "calc(" + bar.span + " * 100% + " + (bar.span - 1) + " * (0.5rem + 1px))",
                                      }}
                                      title={activityText(
                                        strings.activity,
                                        bar.entry.activity,
                                        bar.entry.timeLabel + " · " + bar.entry.title,
                                      )}
                                      entry={bar.entry}
                                      preview={preview}
                                      onOpen={onEntryOpen}
                                    >
                                      {bar.entry.activity && <ActivityIcon type={bar.entry.activity} size="compact" />}
                                      <Typography
                                        variant="caption"
                                        weight="medium"
                                        tone="inherit"
                                        className={cn("min-w-0 truncate", bar.entry.activity && "max-sm:sr-only")}
                                      >
                                        {chipStart(bar.entry) ? chipStart(bar.entry) + " " : ""}
                                        {bar.entry.title}
                                        {bar.entry.sourceLabel ? " · " + bar.entry.sourceLabel : ""}
                                      </Typography>
                                    </CalendarEventPreview>
                                  )}
                                </div>
                              );
                            })}
                            {items.length > 0 && <span className="sr-only sm:hidden">{items.length} scheduled</span>}
                            {items.length > 0 && (
                              <span aria-hidden="true" className="flex flex-wrap gap-0.5 sm:hidden">
                                {items.slice(0, items.length > 4 ? 3 : 4).map((item) => (
                                  <span
                                    key={item.id}
                                    className={cn(
                                      "flex size-5 items-center justify-center rounded-sm",
                                      eventAppearance(item),
                                    )}
                                  >
                                    {item.activity ? (
                                      <ActivityIcon type={item.activity} size="compact" />
                                    ) : (
                                      <span className="size-1.5 rounded-full bg-current" />
                                    )}
                                  </span>
                                ))}
                                {items.length > 4 && (
                                  <Typography variant="caption" tone="muted">
                                    +{items.length - 3}
                                  </Typography>
                                )}
                              </span>
                            )}
                            {(onDayOverflow ? items.slice(0, limit) : items).map((item) => (
                              <CalendarEventPreview
                                key={item.id}
                                variant="outline"
                                size="sm"
                                className={cn(
                                  "min-h-8 h-auto w-full justify-start border-0 border-s-2 px-1.5 py-1 text-start [overflow-wrap:anywhere] max-sm:hidden",
                                  eventAppearance(item),
                                )}
                                title={activityText(
                                  strings.activity,
                                  item.activity,
                                  item.timeLabel + " · " + item.title,
                                )}
                                entry={item}
                                preview={preview}
                                onOpen={onEntryOpen}
                              >
                                <span className="min-w-0">
                                  {(item.activity || (!item.allDay && item.startMinute !== undefined)) && (
                                    <span className="flex flex-wrap items-center gap-x-[var(--space-compact)]">
                                      {item.activity && <ActivityIcon type={item.activity} size="compact" />}
                                      {!item.allDay && item.startMinute !== undefined && (
                                        <Typography variant="caption" tone="inherit" className="min-w-0 truncate">
                                          {item.timeLabel.split("–")[0]}
                                        </Typography>
                                      )}
                                    </span>
                                  )}
                                  <Typography variant="caption" weight="medium" tone="inherit" className="line-clamp-2">
                                    {item.title}
                                  </Typography>
                                  {item.sourceLabel && (
                                    <Typography variant="caption" tone="inherit" className="block truncate">
                                      {item.sourceLabel}
                                    </Typography>
                                  )}
                                </span>
                              </CalendarEventPreview>
                            ))}
                            {onDayOverflow && items.length > limit && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="max-sm:hidden"
                                onClick={() => onDayOverflow(day.date)}
                              >
                                +{items.length - limit} more
                              </Button>
                            )}
                          </Stack>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-[var(--space-standard)] sm:hidden">
        <Typography as="h3" variant="subheading" className="mb-[var(--space-compact)]">
          {cells.find((day) => day?.date === selectedDate)?.label}
        </Typography>
        {selectedDay}
      </div>
    </section>
  );
}

type TimedEntry = ScheduleEntry & { startMinute: number; endMinute: number };
function isTimed(entry: ScheduleEntry): entry is TimedEntry {
  return (
    !entry.allDay &&
    typeof entry.startMinute === "number" &&
    typeof entry.endMinute === "number" &&
    Number.isFinite(entry.startMinute) &&
    Number.isFinite(entry.endMinute) &&
    entry.startMinute >= 0 &&
    entry.endMinute <= 1440 &&
    entry.endMinute > entry.startMinute
  );
}

function timeText(minute: number) {
  const hour = Math.floor(minute / 60);
  return String(hour).padStart(2, "0") + ":" + String(minute % 60).padStart(2, "0");
}

/** Interval partitioning: independent overlap clusters use the minimum number of lanes. */
function layoutTimed(entries: readonly TimedEntry[]) {
  const ordered = [...entries].sort((a, b) => a.startMinute - b.startMinute || b.endMinute - a.endMinute);
  const result: { entry: TimedEntry; lane: number; lanes: number }[] = [];
  let cluster: { entry: TimedEntry; lane: number }[] = [];
  let ends: number[] = [];
  let clusterEnd = -1;
  function flush() {
    const lanes = ends.length;
    result.push(...cluster.map((item) => ({ ...item, lanes })));
    cluster = [];
    ends = [];
    clusterEnd = -1;
  }
  for (const entry of ordered) {
    if (entry.startMinute >= clusterEnd) flush();
    let lane = ends.findIndex((end) => end <= entry.startMinute);
    if (lane < 0) lane = ends.length;
    ends[lane] = entry.endMinute;
    clusterEnd = Math.max(clusterEnd, entry.endMinute);
    cluster.push({ entry, lane });
  }
  flush();
  return result;
}

// Time-axis scale is calendar geometry, not layout density. Rows and timed events must agree.
const pixelsPerHour = 64;

/** Time grid uses caller-supplied local minute offsets; no timezone conversion or booking authority. */
function CalendarTimeGrid({
  label,
  days,
  entries,
  selectedDate,
  onDateChange,
  onEntryOpen,
  preview,
  onSlotSelect,
  today,
  nowMinute,
}: CalendarProps & {
  days: readonly ScheduleDay[];
  onSlotSelect?: (date: string, startMinute: number) => void;
  today?: string;
  nowMinute?: number;
}) {
  const { strings } = useBrentwood();
  const dayEntries = days.map((day) => entries.filter((entry) => onDay(entry, day.date)));
  const timed = dayEntries.flat().filter(isTimed);
  const allDay = weekSegments(
    entries.filter((entry) => !isTimed(entry)),
    days.map((day) => day.date),
  );
  const start = Math.min(7 * 60, ...timed.map((entry) => Math.floor(entry.startMinute / 60) * 60));
  const end = Math.max(20 * 60, ...timed.map((entry) => Math.ceil(entry.endMinute / 60) * 60));
  const hours = Array.from({ length: (end - start) / 60 }, (_, index) => start + index * 60);
  const height = hours.length * pixelsPerHour;
  return (
    <section aria-label={label} className="min-w-0">
      <div
        role="region"
        aria-label={label + " scroll area"}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="max-h-[72vh] overflow-auto border border-border bg-card v7-focus-boundary"
      >
        <div className="grid" style={{ gridTemplateColumns: "4rem repeat(" + days.length + ", minmax(8rem, 1fr))" }}>
          <Typography
            as="div"
            variant="caption"
            tone="muted"
            className="sticky top-0 z-20 border-b border-e border-border bg-card p-[var(--space-compact)]"
          >
            Time
          </Typography>
          {days.map((day) => (
            <div key={day.date} className="sticky top-0 z-20 border-b border-e border-border bg-card p-1">
              <Button
                variant={day.date === selectedDate ? "outline-selected" : "ghost"}
                aria-label={day.shortLabel + " — " + day.label}
                aria-pressed={day.date === selectedDate}
                aria-current={day.today ? "date" : undefined}
                className="w-full"
                onClick={() => onDateChange(day.date)}
              >
                {day.shortLabel}
              </Button>
            </div>
          ))}
          <Typography
            as="div"
            variant="caption"
            tone="muted"
            className="border-b border-e border-border p-[var(--space-compact)]"
          >
            All day / deadlines
          </Typography>
          <div
            className="grid border-b border-border"
            style={{
              gridColumn: "2 / span " + days.length,
              gridTemplateColumns: "repeat(" + days.length + ", minmax(8rem, 1fr))",
            }}
          >
            {days.map((day, index) => (
              <div
                key={day.date}
                aria-hidden="true"
                className="border-e border-border"
                style={{ gridColumn: index + 1, gridRow: "1 / span " + Math.max(1, allDay.lanes) }}
              />
            ))}
            {allDay.segments.map((bar) => (
              <div
                key={bar.entry.id + "@" + bar.start}
                className="min-w-0"
                style={{ gridColumn: bar.start + 1 + " / span " + bar.span, gridRow: bar.lane + 1 }}
              >
                <CalendarEventPreview
                  size="sm"
                  variant="outline"
                  className={cn("h-auto w-full justify-start whitespace-normal text-start", eventAppearance(bar.entry))}
                  title={activityText(
                    strings.activity,
                    bar.entry.activity,
                    bar.entry.timeLabel + " · " + bar.entry.title,
                  )}
                  entry={bar.entry}
                  preview={preview}
                  onOpen={onEntryOpen}
                >
                  {bar.entry.activity && <ActivityIcon type={bar.entry.activity} size="compact" />}
                  <span className="min-w-0">
                    {bar.entry.timeLabel !== "All day" ? bar.entry.timeLabel + " · " : ""}
                    {bar.entry.title}
                  </span>
                </CalendarEventPreview>
              </div>
            ))}
          </div>
          <div className="border-e border-border">
            {hours.map((hour) => (
              <Typography
                as="div"
                key={hour}
                variant="caption"
                tone="muted"
                className="border-b border-border p-1 text-end"
                style={{ height: pixelsPerHour }}
              >
                {timeText(hour)}
              </Typography>
            ))}
          </div>
          {days.map((day, index) => (
            <div key={day.date} className="relative min-w-0 border-e border-border" style={{ height }}>
              {hours.map((hour) => (
                <div key={hour} className="border-b border-border/60" style={{ height: pixelsPerHour }}>
                  {onSlotSelect && !slotIsPast(day.date, hour, today, nowMinute) && (
                    <Button
                      variant="ghost"
                      className="h-full w-full justify-start opacity-0 hover:opacity-100 focus-visible:opacity-100"
                      aria-label={"Create event at " + timeText(hour) + " on " + day.label}
                      onClick={() => onSlotSelect(day.date, hour)}
                    >
                      + Create event
                    </Button>
                  )}
                  {slotIsPast(day.date, hour, today, nowMinute) && (
                    <Button
                      variant="ghost"
                      className="h-full w-full justify-start opacity-0 hover:opacity-100 focus-visible:opacity-100"
                      aria-label={"Select " + day.label}
                      onClick={() => onDateChange(day.date)}
                    >
                      {day.shortLabel}
                    </Button>
                  )}
                </div>
              ))}
              {layoutTimed(dayEntries[index]!.filter(isTimed)).map(({ entry, lane, lanes }) => (
                <CalendarEventPreview
                  key={entry.id}
                  variant="outline"
                  size="sm"
                  title={activityText(strings.activity, entry.activity, entry.title + " · " + entry.timeLabel)}
                  className={cn(
                    "absolute z-10 flex min-h-0 flex-col items-start justify-start gap-0 overflow-hidden rounded-sm border-s-4 p-1 text-start",
                    eventAppearance(entry),
                  )}
                  style={{
                    top: ((entry.startMinute - start) / 60) * pixelsPerHour,
                    height: Math.max(1, ((entry.endMinute - entry.startMinute) / 60) * pixelsPerHour - 2),
                    insetInlineStart: (lane / lanes) * 100 + "%",
                    width: 100 / lanes + "%",
                  }}
                  entry={entry}
                  preview={preview}
                  onOpen={onEntryOpen}
                >
                  <span className="flex w-full items-center gap-[var(--space-compact)]">
                    {entry.activity && <ActivityIcon type={entry.activity} size="compact" />}
                    <Typography variant="caption" weight="medium" tone="inherit" className="min-w-0 truncate">
                      {entry.title}
                      <span className="sr-only">,</span>
                    </Typography>
                  </span>
                  {/* The name comes from the visible title and time, so it always contains the visible text. */}
                  <Typography variant="caption" tone="inherit" className="w-full truncate">
                    {entry.timeLabel}
                    <span className="sr-only">, {entry.sourceLabel ?? day.label}</span>
                  </Typography>
                </CalendarEventPreview>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Seven-day overview. The optional time grid preserves the existing overview contract. */
export function WeekCalendar({
  label,
  days,
  entries,
  selectedDate,
  onDateChange,
  onEntryOpen,
  preview,
  presentation = "overview",
  onSlotSelect,
  today,
  nowMinute,
}: CalendarProps & {
  days: readonly ScheduleDay[];
  presentation?: "overview" | "time-grid";
  onSlotSelect?: (date: string, startMinute: number) => void;
  today?: string;
  nowMinute?: number;
}) {
  const { strings } = useBrentwood();
  if (presentation === "time-grid" && days.length) {
    return (
      <CalendarTimeGrid
        {...{ label, days, entries, selectedDate, onDateChange, onEntryOpen, preview, onSlotSelect, today, nowMinute }}
      />
    );
  }
  return (
    <section aria-label={label} className="min-w-0 grid grid-cols-1 border border-border bg-card xl:grid-cols-7">
      {days.map((day) => (
        <section
          key={day.date}
          aria-label={day.label}
          className="min-w-0 border-b border-border p-[var(--space-standard)] last:border-b-0 xl:border-b-0 xl:border-e xl:last:border-e-0"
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
            {entries.filter((entry) => onDay(entry, day.date)).length === 0 ? (
              <Typography as="p" variant="caption" tone="muted">
                {strings.schedule.nothingScheduled}
              </Typography>
            ) : (
              <ul className="space-y-[var(--space-compact)]">
                {entries
                  .filter((entry) => onDay(entry, day.date))
                  .map((entry) => (
                    <li key={entry.id} className="min-w-0 border border-border bg-muted/30 p-[var(--space-compact)]">
                      <Stack gap="compact">
                        <Typography variant="caption" tone="muted">
                          {activityText(strings.activity, entry.activity, entry.timeLabel)}
                          {entry.sourceLabel ? " · " + entry.sourceLabel : ""}
                        </Typography>
                        <CalendarEventPreview
                          variant="ghost"
                          size="sm"
                          className="h-auto justify-start px-1 text-start [overflow-wrap:anywhere]"
                          entry={entry}
                          preview={preview}
                          onOpen={onEntryOpen}
                        >
                          {entry.activity && <ActivityIcon type={entry.activity} />}
                          <span className="min-w-0">{entry.title}</span>
                        </CalendarEventPreview>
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
