import { useState } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline } from "../ui/layout";
import { Link } from "../ui/link";
import { SegmentedControl } from "../ui/segmented-control";
import { Select } from "../ui/select";
import { ActionDialog } from "./action-dialog";
import { MonthCalendar, WeekCalendar } from "./calendar-views";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import type { PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { AgendaList, type ScheduleDay, type ScheduleEntry } from "./schedule-week";
import { Panel } from "./workspace-panel";

export type PersonalCalendarView = "month" | "week";

export type PersonalCalendarSource =
  "all" | "learning" | "teaching" | "conference" | "supervision" | "event" | "personal" | "due" | "closure" | "family";

const sourceOptions: readonly { value: PersonalCalendarSource; label: string }[] = [
  { value: "all", label: "All activities" },
  { value: "learning", label: "Class sessions" },
  { value: "teaching", label: "Teaching" },
  { value: "conference", label: "Conferences" },
  { value: "supervision", label: "Supervision duties" },
  { value: "event", label: "Community events" },
  { value: "personal", label: "Personal appointments" },
  { value: "due", label: "Due dates" },
  { value: "closure", label: "No-class days" },
  { value: "family", label: "Family" },
];

/** The private subscription address for external calendar apps, as the caller observed it. */
export type PersonalCalendarFeed = {
  /** True while the current subscription state is loading. */
  loading: boolean;
  /** Message when the subscription state could not be read. */
  error?: string;
  active: boolean;
  /** When the active address was created, already formatted. */
  createdLabel?: string;
  /** Absolute address, present only right after it was created: it is shown once. */
  address?: string;
  create: PageCommandState;
  revoke: PageCommandState;
};

export type PersonalCalendarPageProps = {
  frameId?: string;
  /** False when the person is acting in another account's context; the calendar is then withheld. */
  personalContext: boolean;
  /** Shown as the New appointment action in the person's own context. */
  newAppointmentHref?: string;
  /** Present when the person also has a workspace calendar for the current organization. */
  workspaceCalendarHref?: string;
  view: PersonalCalendarView;
  onViewChange: (view: PersonalCalendarView) => void;
  /** Label of the visible month or week. */
  rangeLabel: string;
  onPrevious: () => void;
  onNext: () => void;
  /** Return to the current month or week. */
  onCurrent: () => void;
  onRefresh: () => void;
  canDownload: boolean;
  onDownload: () => void;
  source: PersonalCalendarSource;
  onSourceChange: (source: PersonalCalendarSource) => void;
  weekdays: readonly string[];
  /** Month cells in calendar order, including leading and trailing blanks. */
  monthCells: readonly (ScheduleDay | null)[];
  weekDays: readonly ScheduleDay[];
  /** Entries already filtered by source and ordered. */
  entries: readonly ScheduleEntry[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  /** Entries with a record href open as links; others call this. */
  onEntryOpen?: (entry: ScheduleEntry) => void;
  calendar: QueryViewState;
  /** True when the server returned only part of the range. */
  incomplete?: boolean;
  onRetry?: () => void;
  feed: PersonalCalendarFeed;
  onCreateFeed: () => void;
  onCopyFeedAddress: (address: string) => void;
  /** Called after the person confirms. */
  onTurnOffFeed: () => void;
};

/** My Calendar: the person's own activities across organizations, with month and week views. */
export function PersonalCalendarPage({
  frameId,
  personalContext,
  newAppointmentHref,
  workspaceCalendarHref,
  feed,
  onCreateFeed,
  onCopyFeedAddress,
  onTurnOffFeed,
  ...agenda
}: PersonalCalendarPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="My Calendar"
        subtitle="Class sessions, teaching, conferences, supervision duties, community events, personal appointments on your account and, for guardians, your children’s classes and due dates. Shown in local time."
        actions={
          personalContext && newAppointmentHref ? (
            <Button asChild actionId="me.calendar.new-appointment">
              <a href={newAppointmentHref}>New appointment</a>
            </Button>
          ) : undefined
        }
      />
      {workspaceCalendarHref && (
        <Notice tone="info">
          Facilitation and the full schedule of this workspace stay on the workspace calendar.{" "}
          <Link href={workspaceCalendarHref}>Open the workspace calendar</Link>
        </Notice>
      )}
      {personalContext ? (
        <>
          <PersonalCalendarAgenda {...agenda} />
          <CalendarFeedPanel feed={feed} onCreate={onCreateFeed} onCopy={onCopyFeedAddress} onTurnOff={onTurnOffFeed} />
        </>
      ) : (
        <Notice tone="info">Switch to your own account context to see My Calendar.</Notice>
      )}
    </PageFrame>
  );
}

function PersonalCalendarAgenda({
  view,
  onViewChange,
  rangeLabel,
  onPrevious,
  onNext,
  onCurrent,
  onRefresh,
  canDownload,
  onDownload,
  source,
  onSourceChange,
  weekdays,
  monthCells,
  weekDays,
  entries,
  selectedDate,
  onDateChange,
  onEntryOpen = () => {},
  calendar,
  incomplete,
  onRetry,
}: Omit<
  PersonalCalendarPageProps,
  | "frameId"
  | "personalContext"
  | "newAppointmentHref"
  | "workspaceCalendarHref"
  | "feed"
  | "onCreateFeed"
  | "onCopyFeedAddress"
  | "onTurnOffFeed"
>) {
  const unit = view === "week" ? "week" : "month";
  const agendaDays = view === "week" ? weekDays : monthCells.filter((cell): cell is ScheduleDay => cell !== null);
  return (
    <>
      <SegmentedControl
        label="Calendar view"
        value={view}
        options={[
          { value: "month", label: "Month" },
          { value: "week", label: "Week" },
        ]}
        onValueChange={(value) => {
          if (value === "month" || value === "week") onViewChange(value);
        }}
      />
      <Inline role="group" aria-label={`Calendar ${unit}`}>
        <Button type="button" variant="outline" actionId="me.calendar.previous" onClick={onPrevious}>
          Previous {unit}
        </Button>
        <strong>{rangeLabel}</strong>
        <Button type="button" variant="outline" actionId="me.calendar.next" onClick={onNext}>
          Next {unit}
        </Button>
        <Button type="button" variant="secondary" actionId="me.calendar.today" onClick={onCurrent}>
          This {unit}
        </Button>
        <Button type="button" variant="secondary" actionId="me.calendar.refresh" onClick={onRefresh}>
          Refresh
        </Button>
        <Button
          type="button"
          variant="secondary"
          actionId="me.calendar.download"
          disabled={!canDownload}
          onClick={onDownload}
        >
          Download {unit} (.ics)
        </Button>
      </Inline>
      <Field label="Activity type">
        <Select
          value={source}
          onChange={(event) => {
            const match = sourceOptions.find((option) => option.value === event.target.value);
            if (match) onSourceChange(match.value);
          }}
        >
          {sourceOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </Field>
      {view === "week" ? (
        <WeekCalendar
          label={rangeLabel}
          days={weekDays}
          entries={entries}
          selectedDate={selectedDate}
          onDateChange={onDateChange}
          onEntryOpen={onEntryOpen}
          presentation="time-grid"
        />
      ) : (
        <MonthCalendar
          label={rangeLabel}
          weekdays={weekdays}
          cells={monthCells}
          entries={entries}
          selectedDate={selectedDate}
          onDateChange={onDateChange}
          onEntryOpen={onEntryOpen}
          showSelectedAgenda
          hideHeading
        />
      )}
      <QueryState
        state={calendar.kind === "ready" ? { ...calendar, isEmpty: !incomplete && entries.length === 0 } : calendar}
        empty={<EmptyState title="No scheduled activities in this range" />}
        onRetry={onRetry}
      >
        {incomplete && (
          <Notice tone="attention">This calendar range is incomplete. Additional activities may exist.</Notice>
        )}
        <AgendaList entries={entries} days={agendaDays} showDate headingLevel="h3" onEntryOpen={onEntryOpen} />
      </QueryState>
    </>
  );
}

function CalendarFeedPanel({
  feed,
  onCreate,
  onCopy,
  onTurnOff,
}: {
  feed: PersonalCalendarFeed;
  onCreate: () => void;
  onCopy: (address: string) => void;
  onTurnOff: () => void;
}) {
  const [confirmOff, setConfirmOff] = useState(false);
  const { revoke, create } = feed;
  const busy = create.kind === "pending" || revoke.kind === "pending";
  const [observed, setObserved] = useState(revoke.kind);
  if (observed !== revoke.kind) {
    setObserved(revoke.kind);
    if (revoke.kind === "accepted") setConfirmOff(false);
  }
  return (
    <Panel
      title="Subscribe in another calendar"
      description="Add your Becomuna calendar to Google Calendar, Apple Calendar or Outlook with a private address. Those apps refresh it on their own schedule, often every few hours. Anyone with the address can see your event titles and times."
    >
      {feed.error && <Notice tone="attention">{feed.error}</Notice>}
      {create.kind === "failed" && <Notice tone="danger">{create.detail}</Notice>}
      {feed.address ? (
        <>
          <Field
            label="Subscription address"
            description="Copy it now: it is shown only once. Add it in your calendar app as a calendar from a URL."
          >
            <Input readOnly value={feed.address} onFocus={(event) => event.currentTarget.select()} />
          </Field>
          <Inline>
            <Button type="button" variant="secondary" onClick={() => feed.address && onCopy(feed.address)}>
              Copy address
            </Button>
          </Inline>
        </>
      ) : feed.active && feed.createdLabel ? (
        <Notice tone="info">
          Subscription address created {feed.createdLabel}. To see it again, create a new address; the old one stops
          working.
        </Notice>
      ) : null}
      <Inline>
        <Button
          type="button"
          variant={feed.active ? "outline" : "default"}
          disabled={feed.loading || busy}
          onClick={onCreate}
        >
          {feed.active ? "Create a new address" : "Create subscription address"}
        </Button>
        {feed.active && (
          <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirmOff(true)}>
            Turn off
          </Button>
        )}
      </Inline>
      <ActionDialog
        open={confirmOff}
        title="Turn off the subscription address?"
        description="Calendar apps using it stop receiving updates. You can create a new address later."
        confirmLabel="Turn off"
        destructive
        pending={revoke.kind === "pending"}
        onConfirm={onTurnOff}
        onClose={() => setConfirmOff(false)}
      >
        {revoke.kind === "failed" && <Notice tone="danger">{revoke.detail}</Notice>}
      </ActionDialog>
    </Panel>
  );
}
