import { useId, type ComponentProps, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ActivityIcon, ActivityLabel, activityText, type ActivityType } from "../ui/activity";
import { Tooltip } from "../ui/tooltip";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Link } from "../ui/link";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { MonthCalendar, WeekCalendar } from "./calendar-views";
import { ContentTabs } from "./content-tabs";
import { DirectoryTable, type DirectoryRowAction } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { RecordFacts, type RecordFact } from "./record-layout";
import { WeeklyAgenda, type ScheduleEntry } from "./schedule-week";
import { useBrentwood } from "../ui/provider";
import { Avatar, Panel, StatusBadge, type StatusTone } from "./workspace-panel";

type Status = { label: string; tone: StatusTone };
type Row = {
  id: string;
  title: string;
  href?: string;
  detail?: string;
  person: string;
  personHref?: string;
  photoSrc?: string;
  date: string;
  context: string;
  status: Status;
  participation?: string;
  openAllowed?: boolean;
};
type WindowState<T> =
  | { kind: "ready"; rows: readonly T[]; partial?: string }
  | { kind: "loading" }
  | { kind: "restricted" | "error"; message: string };

export type CollaborationDirectoryPageProps = {
  kind: "events" | "groups" | "conferences";
  state: WindowState<Row>;
  context: string;
  query: string;
  onQueryChange: (value: string) => void;
  filters?: ReactNode;
  actions?: ReactNode;
  pagination?: ReactNode;
  summary?: readonly RecordFact[];
  supportingContent?: ReactNode;
  onRetry?: () => void;
  onOpen?: (id: string) => void;
  rowActions?: readonly DirectoryRowAction<Row>[];
};
const views = {
  events: {
    title: "Interest events",
    eyebrow: "Administration",
    date: "Date and time",
    person: "Organizer",
    context: "Location",
    participation: "Registration",
    status: "Event status",
    icon: "calendar",
  },
  groups: {
    title: "Study groups",
    eyebrow: "Collaboration",
    date: "Next session",
    person: "Facilitator",
    context: "Subject",
    participation: "Members",
    status: "Membership",
    icon: "people",
  },
  conferences: {
    title: "Parent-teacher conferences",
    eyebrow: "Family and staff",
    date: "Scheduled time",
    person: "Participant",
    context: "Learner / Class",
    participation: "Attendance outcome",
    status: "Booking status",
    icon: "calendar",
  },
} as const;

/** Caller-owned, permission-filtered directory. Registration, membership, booking and actual participation remain independent. */
export function CollaborationDirectoryPage(props: CollaborationDirectoryPageProps) {
  const id = useId();
  const view = views[props.kind];
  const ready = props.state.kind === "ready";
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={id}>
      <PageHeader
        title={view.title}
        titleId={id}
        eyebrow={view.eyebrow}
        subtitle={props.context}
        actions={ready ? props.actions : undefined}
      />
      <Stack gap="relaxed" className="mt-6">
        {props.state.kind === "restricted" ? (
          <Notice tone="attention">{props.state.message}</Notice>
        ) : (
          <QueryState
            loading={props.state.kind === "loading" && "Loading records…"}
            error={props.state.kind === "error" ? props.state.message : undefined}
            onRetry={props.onRetry}
          >
            {props.state.kind === "ready" && (
              <>
                {props.summary && (
                  <Panel title="Overview">
                    <RecordFacts items={props.summary} />
                  </Panel>
                )}
                <Inline align="end">
                  <Field label={"Search " + view.title.toLowerCase()}>
                    <Input value={props.query} onChange={(event) => props.onQueryChange(event.target.value)} />
                  </Field>
                  {props.filters}
                </Inline>
                {props.state.partial && <Notice tone="attention">{props.state.partial}</Notice>}
                <DirectoryTable
                  label={view.title}
                  caption="Authorized records in the current view"
                  rows={props.state.rows}
                  rowKey={(row) => row.id}
                  columns={[
                    {
                      id: "title",
                      title: "Name",
                      render: (row) => (
                        <Inline wrap={false} gap="standard">
                          <Avatar name={row.title} photoSrc={row.photoSrc} shape="square" fallbackIcon={view.icon} />
                          <Stack gap="none">
                            {row.openAllowed && row.href ? (
                              <Link variant="entity" href={row.href}>
                                {row.title}
                              </Link>
                            ) : row.openAllowed && props.onOpen ? (
                              <Button
                                variant="ghost"
                                className="justify-start px-0 text-primary"
                                onClick={() => props.onOpen?.(row.id)}
                              >
                                {row.title}
                              </Button>
                            ) : (
                              <Typography weight="strong">{row.title}</Typography>
                            )}
                            {row.detail && (
                              <Typography variant="caption" tone="muted">
                                {row.detail}
                              </Typography>
                            )}
                          </Stack>
                        </Inline>
                      ),
                    },
                    {
                      id: "person",
                      title: view.person,
                      render: (row) =>
                        row.personHref ? (
                          <Link variant="entity" href={row.personHref}>
                            {row.person}
                          </Link>
                        ) : (
                          row.person
                        ),
                    },
                    { id: "date", title: view.date, render: (row) => row.date },
                    { id: "context", title: view.context, render: (row) => row.context },
                    { id: "participation", title: view.participation, render: (row) => row.participation ?? "—" },
                    {
                      id: "status",
                      title: view.status,
                      render: (row) => <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
                    },
                  ]}
                  pagination={props.pagination}
                  rowActions={props.rowActions}
                  rowActionsPresentation="menu"
                  rowActionLabel={(row) => "Actions for " + row.title}
                  empty={<EmptyState title="No matching records" />}
                />
                {props.supportingContent}
              </>
            )}
          </QueryState>
        )}
      </Stack>
    </PageFrame>
  );
}
/** Calendar previews use the owner-supplied, authorized canonical destinations. */
export function CalendarEventDetails({
  activity,
  facts,
  primaryLink,
  relatedLinks = [],
  children,
}: {
  /** Names the kind of event ahead of its facts. */
  activity?: ActivityType;
  facts: readonly RecordFact[];
  primaryLink?: { href: string; label: string };
  relatedLinks?: readonly { href: string; label: string }[];
  children?: ReactNode;
}) {
  return (
    <Stack gap="relaxed">
      {activity && <ActivityLabel type={activity} size="emphasis" />}
      {primaryLink && <SurfaceLink href={primaryLink.href} label={primaryLink.label} />}
      <RecordFacts items={facts} />
      {relatedLinks.length > 0 && (
        <Panel title="Related records">
          <Stack gap="compact">
            {relatedLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </Stack>
        </Panel>
      )}
      {children}
    </Stack>
  );
}

function SurfaceLink({ href, label }: { href: string; label: string }) {
  return (
    <div className="border border-border bg-muted/30 p-3">
      <Link href={href}>{label}</Link>
    </div>
  );
}

/** Compact schedule surface shared by dashboards and contextual record tabs. */
export function UpcomingEvents({
  entries,
  title = "Upcoming events",
  calendarHref,
  onEntryOpen,
}: {
  entries: readonly ScheduleEntry[];
  title?: string;
  calendarHref: string;
  onEntryOpen: (entry: ScheduleEntry) => void;
}) {
  const { strings } = useBrentwood();
  return (
    <Panel title={title} actions={<Link href={calendarHref}>View calendar</Link>}>
      {entries.length ? (
        <ul className="divide-y divide-border">
          {entries.map((entry) => (
            <li key={entry.id} className="py-[var(--space-compact)]">
              <Inline align="start" wrap={false} gap="standard">
                {entry.activity && <ActivityIcon type={entry.activity} size="emphasis" />}
                <Stack gap="compact" className="min-w-0 flex-1">
                  <Typography variant="caption" tone="muted">
                    {activityText(strings.activity, entry.activity, entry.date)} · {entry.timeLabel} ·{" "}
                    {entry.sourceLabel}
                  </Typography>
                  {entry.recordHref ? (
                    <Link variant="entity" href={entry.recordHref}>
                      {entry.title}
                    </Link>
                  ) : (
                    <Button
                      variant="ghost"
                      className="h-auto justify-start px-0 text-start whitespace-normal"
                      onClick={() => onEntryOpen(entry)}
                    >
                      {entry.title}
                    </Button>
                  )}
                  {entry.description && (
                    <Typography variant="caption" tone="muted">
                      {entry.description}
                    </Typography>
                  )}
                </Stack>
              </Inline>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No upcoming events" />
      )}
    </Panel>
  );
}

type CalendarView = "month" | "week" | "day" | "agenda";
type MonthProps = ComponentProps<typeof MonthCalendar>;
export type CalendarPageProps = Omit<MonthProps, "label" | "entries"> & {
  state: WindowState<MonthProps["entries"][number]>;
  context: string;
  period: string;
  timezone: string;
  weekDays: ComponentProps<typeof WeekCalendar>["days"];
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  onPrevious?: () => void;
  onNext?: () => void;
  onToday?: () => void;
  onRetry?: () => void;
  filters?: ReactNode;
  sidebar?: ReactNode;
  timeGrid?: boolean;
  onSlotSelect?: (date: string, startMinute: number) => void;
  actions?: ReactNode;
  detail?: ReactNode;
};
/** Range, time zone, source filters, and event navigation are owner-controlled. */
export function CalendarPage(props: CalendarPageProps) {
  const id = useId();
  const ready = props.state.kind === "ready";
  const shared = {
    entries: props.state.kind === "ready" ? props.state.rows : [],
    selectedDate: props.selectedDate,
    onDateChange: props.onDateChange,
    onEntryOpen: props.onEntryOpen,
    preview: props.preview,
  };
  return (
    <PageFrame width="dashboard" id="main-content" aria-labelledby={id}>
      <PageHeader title="Calendar" titleId={id} actions={ready ? props.actions : undefined} />
      <Stack gap="standard" className="mt-3">
        {props.state.kind === "restricted" ? (
          <Notice tone="attention">{props.state.message}</Notice>
        ) : (
          <QueryState
            loading={props.state.kind === "loading" && "Loading calendar…"}
            error={props.state.kind === "error" ? props.state.message : undefined}
            onRetry={props.onRetry}
          >
            {props.state.kind === "ready" && (
              <>
                {props.state.partial && <Notice tone="attention">{props.state.partial}</Notice>}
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
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Next"
                          disabled={!props.onNext}
                          onClick={props.onNext}
                        >
                          <ChevronRight aria-hidden="true" className="rtl:-scale-x-100" />
                        </Button>
                      </Tooltip>
                      <Typography as="h2" variant="subheading">
                        {props.period}
                      </Typography>
                    </Inline>
                  }
                  trailing={props.filters}
                  sidebar={props.sidebar && <aside aria-label="Calendar sources">{props.sidebar}</aside>}
                  tabs={[
                    {
                      id: "month",
                      label: "Month",
                      content: (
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
                        />
                      ),
                    },
                    {
                      id: "week",
                      label: "Week",
                      content: (
                        <WeekCalendar
                          {...shared}
                          label="Week calendar"
                          days={props.weekDays}
                          presentation={props.timeGrid ? "time-grid" : "overview"}
                          onSlotSelect={props.onSlotSelect}
                        />
                      ),
                    },
                    {
                      id: "day",
                      label: "Day",
                      content: (
                        <WeekCalendar
                          {...shared}
                          label="Day calendar"
                          days={props.weekDays.filter((day) => day.date === props.selectedDate)}
                          presentation={props.timeGrid ? "time-grid" : "overview"}
                          onSlotSelect={props.onSlotSelect}
                        />
                      ),
                    },
                    {
                      id: "agenda",
                      label: "Agenda",
                      content: (
                        <WeeklyAgenda {...shared} label="Weekly agenda" days={props.weekDays} range={props.timeGrid} />
                      ),
                    },
                  ]}
                />
                <Typography variant="caption" tone="muted">
                  {[props.timezone, props.context].filter(Boolean).join(" · ")}
                </Typography>
                {props.detail}
              </>
            )}
          </QueryState>
        )}
      </Stack>
    </PageFrame>
  );
}
