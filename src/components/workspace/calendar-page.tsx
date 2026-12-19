import { useId, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ActivityType } from "../ui/activity";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { DropdownMenu } from "../ui/menu";
import { ProductIcon } from "../ui/product-icon";
import { Select } from "../ui/select";
import { Tooltip } from "../ui/tooltip";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import {
  CalendarCreateFields,
  calendarCreateDescription,
  calendarCreateTitles,
  type CalendarCreateForm,
} from "./calendar-create-forms";
import { CalendarSourceFilter, MonthCalendar, WeekCalendar } from "./calendar-views";
import { CalendarEventDetails } from "./collaboration-pages";
import { ContentTabs } from "./content-tabs";
import { Drawer } from "./drawer";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { PageSection } from "./page-section";
import { QueryState, type QueryViewState } from "./query-state";
import type { RecordFact } from "./record-layout";
import { WeeklyAgenda, type ScheduleColor, type ScheduleDay, type ScheduleEntry } from "./schedule-week";
import { Panel } from "./workspace-panel";

export type {
  AcademicTermDraft,
  AcademicYearDraft,
  CalendarCreateForm,
  CalendarForm,
  OrganizationEventDraft,
  SchoolClosureDraft,
  SchoolClosureKind,
} from "./calendar-create-forms";

export type CalendarView = "month" | "week" | "day" | "agenda";

/** One calendar the person can show or hide, such as Classes or Personal. Text always accompanies the color. */
export type CalendarSource = {
  id: string;
  label: string;
  color: ScheduleColor;
  activity?: ActivityType;
  checked: boolean;
};

/** A caller-owned choice that narrows the calendar, such as a class or site scope. */
export type CalendarFilter = {
  id: string;
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
};

/** A kind of event the person may create. An `href` opens its creation page; otherwise `onCreate` receives the id. */
export type CalendarCreateOption = { id: string; label: string; href?: string };

/** A command on one calendar entry, offered only when the person may perform it. */
export type CalendarEntryAction = {
  id: string;
  label: string;
  variant?: "default" | "outline";
  /** Present for one of a set of choices, such as an invitation reply. */
  pressed?: boolean;
  href?: string;
  onSelect?: () => void;
  /** Asks before `onSelect` runs. */
  confirm?: { title: string; description: string; confirmLabel: string; destructive?: boolean };
  disabled?: boolean;
};

/** What the calendar shows about the opened entry beyond its date, time, calendar and description. */
export type CalendarEntryDetail = {
  /** The entry's own record. Defaults to the entry's `recordHref`. */
  primaryLink?: { href: string; label: string };
  facts?: readonly RecordFact[];
  relatedLinks?: readonly { href: string; label: string }[];
  /** Names the action group, such as "Your invitation". */
  actionsLabel?: string;
  actions?: readonly CalendarEntryAction[];
  /** The result of the last entry action. */
  command?: PageCommandState;
};

/** The private subscription address for external calendar apps, as the caller observed it. */
export type CalendarSubscription = {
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
  onCreate: () => void;
  onCopy: (address: string) => void;
  /** Called after the person confirms. */
  onTurnOff: () => void;
};

export type CalendarPageProps = PageFrameOptions & {
  /** The read of the visible range. Sources and controls stay available while it loads or fails. */
  calendar: QueryViewState;
  onRetry?: () => void;
  /** Entries of the checked sources that match the search, ordered by date and time. */
  entries: readonly ScheduleEntry[];
  /** True when only part of the range could be read; the calendar never shows a partial range as empty. */
  incomplete?: boolean;
  /** Names a narrowed calendar, such as a class calendar. */
  context?: string;
  /** Label of the visible month, week or day. */
  period: string;
  timezone: string;
  weekdays: readonly string[];
  /** Month cells in calendar order, including leading and trailing blanks. */
  cells: readonly (ScheduleDay | null)[];
  weekDays: readonly ScheduleDay[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  onPrevious?: () => void;
  onNext?: () => void;
  onToday?: () => void;
  /** Week and day views place timed entries on an hour grid. */
  timeGrid?: boolean;
  /** An empty time slot was chosen, for example to create an event there. */
  onSlotSelect?: (date: string, startMinute: number) => void;
  /** The person's calendars: only sources the person may read. */
  sources: readonly CalendarSource[];
  onSourceChange: (id: string, checked: boolean) => void;
  onShowAllSources?: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  filters?: readonly CalendarFilter[];
  /** The kinds of event the person may create. "Create event" is a menu when there is more than one. */
  createOptions?: readonly CalendarCreateOption[];
  onCreate?: (id: string) => void;
  /** The open create form; the drawer closes when it is undefined. */
  createForm?: CalendarCreateForm;
  onCreateClose?: () => void;
  /** Opens an entry, normally by recording it in the address so the drawer survives a reload. */
  onEntryOpen: (entry: ScheduleEntry) => void;
  /** The opened entry, or "unavailable" when the requested entry is not one the person may read. */
  opened?: ScheduleEntry | "unavailable";
  onEntryClose?: () => void;
  entryDetail?: (entry: ScheduleEntry) => CalendarEntryDetail;
  /** Downloads the visible range as an .ics file. */
  onExport?: () => void;
  subscription?: CalendarSubscription;
};

function dayLabel(cells: CalendarPageProps["cells"], weekDays: CalendarPageProps["weekDays"], date: string) {
  return [...cells, ...weekDays].find((day) => day?.date === date)?.label ?? date;
}

function EntryActions({ detail }: { detail: CalendarEntryDetail }) {
  const [confirming, setConfirming] = useState<CalendarEntryAction>();
  const actions = detail.actions ?? [];
  if (!actions.length && !detail.command) return null;
  const buttons = (
    <Inline role={detail.actionsLabel ? "group" : undefined} aria-label={detail.actionsLabel}>
      {actions.map((action) =>
        action.href ? (
          <Button key={action.id} asChild variant={action.variant ?? "outline"}>
            <Link href={action.href}>{action.label}</Link>
          </Button>
        ) : (
          <Button
            key={action.id}
            type="button"
            variant={action.pressed ? "outline-selected" : (action.variant ?? "outline")}
            aria-pressed={action.pressed}
            disabled={action.disabled || detail.command?.kind === "pending"}
            onClick={() => (action.confirm ? setConfirming(action) : action.onSelect?.())}
          >
            {action.label}
          </Button>
        ),
      )}
    </Inline>
  );
  return (
    <>
      {actions.length > 0 && (detail.actionsLabel ? <Panel title={detail.actionsLabel}>{buttons}</Panel> : buttons)}
      {detail.command && <PageCommandNotice state={detail.command} />}
      <ActionDialog
        open={!!confirming}
        title={confirming?.confirm?.title ?? ""}
        description={confirming?.confirm?.description ?? ""}
        confirmLabel={confirming?.confirm?.confirmLabel ?? ""}
        destructive={confirming?.confirm?.destructive}
        onConfirm={() => {
          confirming?.onSelect?.();
          setConfirming(undefined);
        }}
        onClose={() => setConfirming(undefined)}
      />
    </>
  );
}

/**
 * The private subscription address controls on their own, for hosting in another page such as the Calendar & scheduling
 * section of AccountSettingsPage. CalendarPage shows the same controls in its Subscribe drawer.
 */
export function CalendarSubscriptionPanel({ subscription }: { subscription: CalendarSubscription }) {
  const [confirmOff, setConfirmOff] = useState(false);
  const { revoke, create } = subscription;
  const busy = create.kind === "pending" || revoke.kind === "pending";
  const [observed, setObserved] = useState(revoke.kind);
  if (observed !== revoke.kind) {
    setObserved(revoke.kind);
    if (revoke.kind === "accepted") setConfirmOff(false);
  }
  return (
    <Stack>
      <Typography as="p" tone="muted">
        Add your calendar to Google Calendar, Apple Calendar or Outlook with a private address. Those apps refresh it on
        their own schedule, often every few hours. Anyone with the address can see your event titles and times.
      </Typography>
      {subscription.error && <Notice tone="attention">{subscription.error}</Notice>}
      <PageCommandNotice state={create} />
      {revoke.kind === "accepted" && <PageCommandNotice state={revoke} />}
      {subscription.address ? (
        <>
          <Field
            label="Subscription address"
            description="Copy it now: it is shown only once. Add it in your calendar app as a calendar from a URL."
          >
            <Input readOnly value={subscription.address} onFocus={(event) => event.currentTarget.select()} />
          </Field>
          <Inline>
            <Button
              type="button"
              variant="secondary"
              onClick={() => subscription.address && subscription.onCopy(subscription.address)}
            >
              Copy address
            </Button>
          </Inline>
        </>
      ) : subscription.active && subscription.createdLabel ? (
        <Notice tone="info">
          Subscription address created {subscription.createdLabel}. To see it again, create a new address; the old one
          stops working.
        </Notice>
      ) : null}
      <Inline>
        <Button
          type="button"
          variant={subscription.active ? "outline" : "default"}
          disabled={subscription.loading || busy}
          onClick={subscription.onCreate}
        >
          {subscription.active ? "Create a new address" : "Create subscription address"}
        </Button>
        {subscription.active && (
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
        onConfirm={subscription.onTurnOff}
        onClose={() => setConfirmOff(false)}
      >
        {revoke.kind === "failed" && <Notice tone="danger">{revoke.detail}</Notice>}
      </ActionDialog>
    </Stack>
  );
}

function CreateAction({
  options,
  onCreate,
}: {
  options: readonly CalendarCreateOption[];
  onCreate?: (id: string) => void;
}) {
  const [only] = options;
  if (!only) return null;
  if (options.length > 1)
    return (
      <DropdownMenu
        label="Create event"
        appearance="outline"
        items={options.map((option) => ({ id: option.id, label: option.label }))}
        onSelect={(id) => {
          const option = options.find((item) => item.id === id);
          if (option?.href) window.location.assign(option.href);
          else if (option) onCreate?.(option.id);
        }}
      />
    );
  const content = (
    <>
      <ProductIcon name="add" />
      Create event
    </>
  );
  return only.href ? (
    <Button asChild>
      <Link variant="standalone" href={only.href}>
        {content}
      </Link>
    </Button>
  ) : (
    <Button type="button" onClick={() => onCreate?.(only.id)}>
      {content}
    </Button>
  );
}

/**
 * The one calendar: every event scheduled, planned or available to the person, from each source they may
 * read, with month, week, day and agenda views, a mini month, search and "Create event". Range, sources,
 * time zone, entries and their record destinations are caller-owned.
 */
export function CalendarPage(props: CalendarPageProps) {
  const id = useId();
  const [searchOpen, setSearchOpen] = useState(Boolean(props.query));
  const [subscribing, setSubscribing] = useState(false);
  const ready = props.calendar.kind === "ready";
  // Grid entries open the calendar's detail drawer; the drawer and the selected date link to each record.
  const gridEntries = props.entries.map(({ recordHref: _recordHref, ...entry }) => entry);
  const shared = {
    entries: ready ? gridEntries : [],
    selectedDate: props.selectedDate,
    onDateChange: props.onDateChange,
    onEntryOpen: props.onEntryOpen,
  };
  const body = (content: ReactNode) => (
    <QueryState state={props.calendar} onRetry={props.onRetry}>
      <Stack gap="standard">
        {props.incomplete && (
          <Notice tone="attention">This calendar range is incomplete. Additional events may exist.</Notice>
        )}
        {!props.incomplete && props.entries.length === 0 && (
          <Typography as="p" tone="muted">
            Nothing scheduled in the calendars you selected.
          </Typography>
        )}
        {content}
      </Stack>
    </QueryState>
  );
  const opened = props.opened;
  const openedEntry = opened && opened !== "unavailable" ? opened : undefined;
  const detail = openedEntry ? (props.entryDetail?.(openedEntry) ?? {}) : undefined;
  const primaryLink =
    detail?.primaryLink ??
    (openedEntry?.recordHref ? { href: openedEntry.recordHref, label: "Open record" } : undefined);
  const selectedEntries = ready ? props.entries.filter((entry) => entry.date === props.selectedDate) : [];
  const optionItems = [
    ...(props.onExport ? [{ id: "export", label: "Export calendar" }] : []),
    ...(props.subscription ? [{ id: "subscribe", label: "Subscribe in another calendar" }] : []),
  ];
  const hasActions = (props.createOptions?.length ?? 0) > 0 || optionItems.length > 0;
  return (
    <PageFrame width="dashboard" id={props.frameId ?? "main-content"} aria-labelledby={id}>
      <PageHeader
        title="Calendar"
        titleId={id}
        subtitle={props.context || undefined}
        actions={
          hasActions ? (
            <Inline>
              {props.createOptions && <CreateAction options={props.createOptions} onCreate={props.onCreate} />}
              {optionItems.length > 0 && (
                <DropdownMenu
                  label="Calendar options"
                  appearance="ghost"
                  iconOnly
                  items={optionItems}
                  onSelect={(item) => {
                    if (item === "export") props.onExport?.();
                    if (item === "subscribe") setSubscribing(true);
                  }}
                />
              )}
            </Inline>
          ) : undefined
        }
      />
      <Stack gap="standard" className="mt-[var(--space-standard)]">
        <ContentTabs
          label="Calendar view"
          selected={props.view}
          onChange={(value) => {
            if (value === "month" || value === "week" || value === "day" || value === "agenda")
              props.onViewChange(value);
          }}
          leading={
            <Inline align="center" gap="compact">
              {props.onToday && (
                <Button variant="outline" onClick={props.onToday}>
                  Today
                </Button>
              )}
              <Tooltip content="Previous period" describe={false}>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Previous"
                  disabled={!props.onPrevious}
                  onClick={props.onPrevious}
                >
                  <ChevronLeft aria-hidden="true" className="rtl:-scale-x-100" />
                </Button>
              </Tooltip>
              <Tooltip content="Next period" describe={false}>
                <Button variant="ghost" size="icon" aria-label="Next" disabled={!props.onNext} onClick={props.onNext}>
                  <ChevronRight aria-hidden="true" className="rtl:-scale-x-100" />
                </Button>
              </Tooltip>
              <Typography as="h2" variant="subheading">
                {props.period}
              </Typography>
            </Inline>
          }
          trailing={
            <Inline align="center">
              {props.filters?.map((filter) => (
                <Field key={filter.id} label={filter.label} visuallyHiddenLabel>
                  <Select value={filter.value} onChange={(event) => filter.onChange(event.target.value)}>
                    {filter.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              ))}
              <Tooltip content="Search events" describe={false}>
                <Button
                  variant={searchOpen ? "secondary" : "ghost"}
                  size="icon"
                  aria-label="Search events"
                  aria-expanded={searchOpen}
                  onClick={() => {
                    if (searchOpen) props.onQueryChange("");
                    setSearchOpen(!searchOpen);
                  }}
                >
                  <ProductIcon name="search" />
                </Button>
              </Tooltip>
              {searchOpen && (
                <Field label="Search events" visuallyHiddenLabel>
                  <Input
                    value={props.query}
                    onChange={(event) => props.onQueryChange(event.target.value)}
                    placeholder="Search calendar"
                  />
                </Field>
              )}
            </Inline>
          }
          sidebarDisclosure={{ label: "Calendars", summary: dayLabel(props.cells, props.weekDays, props.selectedDate) }}
          sidebar={
            <aside aria-label="Calendar sources">
              <Stack>
                <MonthCalendar
                  {...shared}
                  density="compact"
                  showSelectedAgenda={false}
                  label={props.period}
                  weekdays={props.weekdays}
                  cells={props.cells}
                />
                <PageSection title="My calendars" gap="compact">
                  <Stack gap="compact">
                    <CalendarSourceFilter sources={props.sources} onChange={props.onSourceChange} />
                    {props.onShowAllSources && (
                      <Button variant="ghost" onClick={props.onShowAllSources}>
                        Show all
                      </Button>
                    )}
                  </Stack>
                </PageSection>
                <PageSection title="Selected date" gap="compact">
                  <Stack gap="compact">
                    <Typography variant="caption">
                      {dayLabel(props.cells, props.weekDays, props.selectedDate)}
                    </Typography>
                    {selectedEntries.map((entry) => (
                      <Inline key={entry.id} justify="between">
                        {entry.recordHref ? (
                          <Link variant="entity" href={entry.recordHref}>
                            {entry.title}
                          </Link>
                        ) : (
                          <Typography>{entry.title}</Typography>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          aria-label={"Preview " + entry.title}
                          onClick={() => props.onEntryOpen(entry)}
                        >
                          Preview
                        </Button>
                      </Inline>
                    ))}
                    {ready && !selectedEntries.length && (
                      <Typography variant="caption" tone="muted">
                        Nothing scheduled.
                      </Typography>
                    )}
                  </Stack>
                </PageSection>
              </Stack>
            </aside>
          }
          tabs={[
            {
              id: "month",
              label: "Month",
              content: body(
                <MonthCalendar
                  {...shared}
                  label="Month calendar"
                  hideHeading
                  weekdays={props.weekdays}
                  cells={props.cells}
                  onDayOverflow={(date) => {
                    props.onDateChange(date);
                    props.onViewChange("day");
                  }}
                />,
              ),
            },
            {
              id: "week",
              label: "Week",
              content: body(
                <WeekCalendar
                  {...shared}
                  label="Week calendar"
                  days={props.weekDays}
                  presentation={props.timeGrid ? "time-grid" : "overview"}
                  onSlotSelect={props.onSlotSelect}
                />,
              ),
            },
            {
              id: "day",
              label: "Day",
              content: body(
                <WeekCalendar
                  {...shared}
                  label="Day calendar"
                  days={props.weekDays.filter((day) => day.date === props.selectedDate)}
                  presentation={props.timeGrid ? "time-grid" : "overview"}
                  onSlotSelect={props.onSlotSelect}
                />,
              ),
            },
            {
              id: "agenda",
              label: "Agenda",
              content: body(
                <WeeklyAgenda {...shared} label="Weekly agenda" days={props.weekDays} range={props.timeGrid} />,
              ),
            },
          ]}
        />
        <Typography variant="caption" tone="muted">
          {props.timezone}
        </Typography>
      </Stack>
      <Drawer open={!!opened} title={openedEntry?.title ?? "Event details"} onClose={() => props.onEntryClose?.()}>
        {opened === "unavailable" && (
          <Typography as="p" tone="muted">
            This event is unavailable in your current workspace.
          </Typography>
        )}
        {openedEntry && detail && (
          <CalendarEventDetails
            activity={openedEntry.activity}
            primaryLink={primaryLink}
            relatedLinks={detail.relatedLinks}
            facts={[
              {
                label: "Date",
                value: openedEntry.dateLabel ?? dayLabel(props.cells, props.weekDays, openedEntry.date),
              },
              { label: "Time", value: openedEntry.timeLabel },
              ...(openedEntry.sourceLabel ? [{ label: "Calendar", value: openedEntry.sourceLabel }] : []),
              ...(openedEntry.description ? [{ label: "Details", value: openedEntry.description }] : []),
              ...(detail.facts ?? []),
            ]}
          >
            <EntryActions key={openedEntry.id} detail={detail} />
          </CalendarEventDetails>
        )}
      </Drawer>
      {props.createForm && (
        <Drawer
          open
          title={calendarCreateTitles[props.createForm.kind]}
          description={calendarCreateDescription(props.createForm)}
          onClose={() => props.onCreateClose?.()}
          pending={props.createForm.form.command.kind === "pending"}
        >
          <CalendarCreateFields create={props.createForm} />
        </Drawer>
      )}
      {props.subscription && (
        <Drawer open={subscribing} title="Subscribe in another calendar" onClose={() => setSubscribing(false)}>
          <CalendarSubscriptionPanel subscription={props.subscription} />
        </Drawer>
      )}
    </PageFrame>
  );
}
