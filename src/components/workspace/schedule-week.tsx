import { useId, type ReactNode } from "react";
import { ActivityIcon, type ActivityColor, type ActivityType } from "../ui/activity";
import { Button, type ButtonProps } from "../ui/button";
import { Link } from "../ui/link";
import { Popover } from "../ui/popover";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { EmptyState } from "./empty-state";
import { useBrentwood } from "../ui/full-context";
import { RecordList, RecordRow } from "./record-list";
import { onDay } from "./calendar-span";

/** Calendar dates and localized display labels are supplied by the owner. */
export type ScheduleDay = {
  date: string;
  label: string;
  shortLabel: string;
  today?: boolean;
};
export type ScheduleColor = ActivityColor;

/** Source identity is independent of the calendar occurrence and presentation. */
export type CalendarRecordReference = {
  kind: "session" | "assignment" | "event" | "study-group" | "conference" | "appointment" | "personal" | "observance";
  id: string;
  occurrenceId: string;
};

export type ScheduleEntry = {
  id: string;
  date: string;
  title: string;
  timeLabel: string;
  /** Caller-formatted date, shown when an agenda shows dates. Takes precedence over the agenda's `days`. */
  dateLabel?: string;
  description?: string;
  sourceLabel?: string;
  record?: CalendarRecordReference;
  recordHref?: string;
  /** What the entry is. Selects the canonical icon and names it; never inferred from the record. */
  activity?: ActivityType;
  /** Source calendar color. Defaults to the activity's color; never changes its icon. */
  color?: ScheduleColor;
  startMinute?: number;
  endMinute?: number;
  allDay?: boolean;
  /** Last day (`YYYY-MM-DD`, inclusive) of an entry that spans several days; it shows on each day through it. */
  endDate?: string;
  status?: ReactNode;
};

/** Quick preview reuses the anchored, non-modal popover and its focus/dismissal contract. */
export function CalendarEventPreview({
  entry,
  preview,
  onOpen,
  ...button
}: ButtonProps & {
  entry: ScheduleEntry;
  preview?: (entry: ScheduleEntry) => ReactNode;
  onOpen: (entry: ScheduleEntry) => void;
}) {
  if (!preview && entry.recordHref)
    return (
      <Link
        variant="entity"
        href={entry.recordHref}
        aria-label={button["aria-label"]}
        title={button.title}
        className={button.className}
        style={button.style}
      >
        {button.children}
      </Link>
    );
  if (!preview) return <Button {...button} onClick={() => onOpen(entry)} />;
  return (
    <Popover label={entry.title} trigger={(props) => <Button {...button} {...props} />}>
      {preview(entry)}
    </Popover>
  );
}

/** A calendar date (YYYY-MM-DD) in the provider locale; other values are shown as supplied. */
function agendaDateLabel(date: string, locale: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return date;
  const instant = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (Number.isNaN(instant.getTime())) return date;
  const options = { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" } as const;
  try {
    return new Intl.DateTimeFormat(locale, options).format(instant);
  } catch {
    return new Intl.DateTimeFormat("en-US", options).format(instant);
  }
}

/** One chronological activity row architecture for full agendas and compact dashboard previews. */
export function AgendaList({
  entries,
  onEntryOpen,
  preview,
  days,
  showDate = false,
  headingLevel = "h3",
  empty,
  emptyMessage,
  className,
}: {
  entries: readonly ScheduleEntry[];
  onEntryOpen?: (entry: ScheduleEntry) => void;
  preview?: (entry: ScheduleEntry) => ReactNode;
  /** Localized date labels used when showDate is enabled. */
  days?: readonly ScheduleDay[];
  /**
   * Show each entry's date. The label is the entry's `dateLabel`, else the matching `days` label,
   * else the calendar date formatted in the provider locale.
   */
  showDate?: boolean;
  headingLevel?: "h3" | "h4";
  empty?: ReactNode;
  emptyMessage?: string;
  className?: string;
}) {
  const { strings, locale } = useBrentwood();
  if (!entries.length) {
    return (
      empty ?? (
        <Typography as="p" role="status" variant="caption" tone="muted">
          {emptyMessage ?? strings.schedule.nothingScheduled}
        </Typography>
      )
    );
  }
  return (
    <div className={className}>
      <RecordList ordered presentation="plain">
        {entries.map((entry) => {
          const dateLabel = showDate
            ? (entry.dateLabel ??
              days?.find((day) => day.date === entry.date)?.label ??
              agendaDateLabel(entry.date, locale))
            : undefined;
          const context = [dateLabel, entry.activity && strings.activity[entry.activity], entry.sourceLabel]
            .filter(Boolean)
            .join(" · ");
          return (
            <RecordRow
              key={entry.id}
              title={entry.title}
              href={entry.recordHref}
              headingLevel={headingLevel}
              lead={<time>{entry.timeLabel}</time>}
              leading={entry.activity && <ActivityIcon type={entry.activity} size="emphasis" />}
              context={context || undefined}
              detail={entry.description}
              status={entry.status}
              actions={
                onEntryOpen && (
                  <CalendarEventPreview
                    entry={entry}
                    preview={preview}
                    onOpen={onEntryOpen}
                    variant="outline"
                    aria-label={strings.schedule.viewDetailsFor(entry.title)}
                  >
                    {strings.schedule.viewDetails}
                  </CalendarEventPreview>
                )
              }
            />
          );
        })}
      </RecordList>
    </div>
  );
}

/** A date selector and chronological agenda, not a recurrence or booking engine. */
export function WeeklyAgenda({
  days,
  selectedDate,
  onDateChange,
  entries,
  onEntryOpen,
  preview,
  label: labelProp,
  range = false,
}: {
  days: readonly ScheduleDay[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  entries: readonly ScheduleEntry[];
  onEntryOpen: (entry: ScheduleEntry) => void;
  preview?: (entry: ScheduleEntry) => ReactNode;
  label?: string;
  range?: boolean;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.schedule.schedule;
  const headingId = useId();
  const selected = days.find((day) => day.date === selectedDate);
  const visible = entries.filter((entry) =>
    range ? days.some((day) => onDay(entry, day.date)) : onDay(entry, selectedDate),
  );
  const empty = <EmptyState title={strings.schedule.noEvents} description={strings.schedule.noEventsHint} />;
  return (
    <Stack gap="relaxed">
      {!range && (
        <div
          role="group"
          aria-label={label + " dates"}
          className="grid grid-cols-2 gap-[var(--space-compact)] sm:grid-cols-4 lg:grid-cols-7"
        >
          {days.map((day) => {
            const count = entries.filter((entry) => onDay(entry, day.date)).length;
            return (
              <Button
                key={day.date}
                variant={day.date === selectedDate ? "outline-selected" : "outline"}
                aria-pressed={day.date === selectedDate}
                aria-current={day.today ? "date" : undefined}
                title={day.label}
                className="min-h-14 w-full flex-col gap-1 px-[var(--space-compact)] py-[var(--space-compact)]"
                onClick={() => onDateChange(day.date)}
              >
                <span>{day.shortLabel}</span>
                <Typography variant="caption" tone="inherit">
                  {`${count} ${count === 1 ? "event" : "events"}`}
                </Typography>
              </Button>
            );
          })}
        </div>
      )}
      <section aria-labelledby={headingId} className="min-w-0">
        <Stack gap="standard">
          <Typography as="h2" id={headingId} variant="section">
            {range ? label : (selected?.label ?? strings.schedule.selectedDate)}
          </Typography>
          {visible.length ? (
            range ? (
              <Stack gap="relaxed">
                {days
                  .filter((day) => visible.some((entry) => onDay(entry, day.date)))
                  .map((day) => (
                    <section key={day.date} aria-label={day.label}>
                      <Stack gap="compact">
                        <Typography as="h3" variant="subheading">
                          {day.label}
                        </Typography>
                        <AgendaList
                          entries={visible.filter((entry) => onDay(entry, day.date))}
                          onEntryOpen={onEntryOpen}
                          preview={preview}
                          headingLevel="h4"
                        />
                      </Stack>
                    </section>
                  ))}
              </Stack>
            ) : (
              <AgendaList entries={visible} onEntryOpen={onEntryOpen} preview={preview} />
            )
          ) : (
            empty
          )}
        </Stack>
      </section>
    </Stack>
  );
}
