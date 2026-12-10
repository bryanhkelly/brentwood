import { useId, type ReactNode } from "react";
import { ActivityIcon, activityText, type ActivityColor, type ActivityType } from "../ui/activity";
import { Button, type ButtonProps } from "../ui/button";
import { Link } from "../ui/link";
import { Popover } from "../ui/popover";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { EmptyState } from "./empty-state";
import { useBrentwood } from "../ui/provider";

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
    range ? days.some((day) => day.date === entry.date) : entry.date === selectedDate,
  );
  return (
    <Stack gap="relaxed">
      {!range && (
        <div
          role="group"
          aria-label={label + " dates"}
          className="grid grid-cols-2 gap-[var(--space-compact)] sm:grid-cols-4 lg:grid-cols-7"
        >
          {days.map((day) => {
            const count = entries.filter((entry) => entry.date === day.date).length;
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
            <ul className="divide-y divide-border border border-border bg-card">
              {visible.map((entry) => (
                <li key={entry.id} className="p-[var(--space-standard)]">
                  <Inline align="start" justify="between" gap="standard">
                    {entry.activity && <ActivityIcon type={entry.activity} size="emphasis" />}
                    <Stack gap="compact" className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      <Typography variant="caption" tone="muted">
                        {range ? (days.find((day) => day.date === entry.date)?.label ?? entry.date) + " · " : ""}
                        {activityText(strings.activity, entry.activity, entry.timeLabel)}
                        {entry.sourceLabel ? " · " + entry.sourceLabel : ""}
                      </Typography>
                      <Typography as="h3" variant="subheading">
                        {entry.recordHref ? (
                          <Link variant="entity" href={entry.recordHref}>
                            {entry.title}
                          </Link>
                        ) : (
                          entry.title
                        )}
                      </Typography>
                      {entry.description && (
                        <Typography as="p" variant="body" tone="muted">
                          {entry.description}
                        </Typography>
                      )}
                      {entry.status}
                    </Stack>
                    <CalendarEventPreview
                      entry={entry}
                      preview={preview}
                      onOpen={onEntryOpen}
                      variant="outline"
                      aria-label={strings.schedule.viewDetailsFor(entry.title)}
                    >
                      {strings.schedule.viewDetails}
                    </CalendarEventPreview>
                  </Inline>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={strings.schedule.noEvents} description={strings.schedule.noEventsHint} />
          )}
        </Stack>
      </section>
    </Stack>
  );
}

/** @deprecated Use WeeklyAgenda. Same canonical implementation; retained for V1 migration. */
export const ScheduleWeek = WeeklyAgenda;
