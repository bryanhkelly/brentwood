import { useId, type ReactNode } from "react";
import { ActivityLabel, type ActivityType } from "../ui/activity";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Link } from "../ui/link";
import { Inline, Stack } from "../ui/layout";
import { ProductIcon, type ProductIconName } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { DirectoryTable, type DirectoryRowAction } from "./directory-table";
import { EmptyState } from "./empty-state";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { EntityIdentity } from "./record-list";
import { RecordFacts, type RecordFact } from "./record-layout";
import { AgendaList, type ScheduleEntry } from "./schedule-week";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";
import { queryProps, type WindowState } from "./window-state";
import { recordTarget } from "./record-command";
import { EventPeopleList, type CalendarEventPerson } from "./calendar-event-people";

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
    date: "Date and time",
    person: "Organizer",
    context: "Location",
    participation: "Registration",
    status: "Event status",
    kind: "event",
  },
  groups: {
    title: "Study groups",
    date: "Next session",
    person: "Facilitator",
    context: "Subject",
    participation: "Members",
    status: "Membership",
    kind: "study-group",
  },
  conferences: {
    title: "Parent-teacher conferences",
    date: "Scheduled time",
    person: "Participant",
    context: "Learner / Class",
    participation: "Attendance outcome",
    status: "Booking status",
    kind: "event",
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
        subtitle={props.context}
        actions={ready ? props.actions : undefined}
      />
      <Stack gap="relaxed" className="mt-[var(--space-section)]">
        <QueryState {...queryProps(props.state, "Loading records…", false, props.onRetry)}>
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
              <DirectoryTable
                label={view.title}
                caption="Authorized records in the current view"
                rows={props.state.rows}
                rowKey={(row) => row.id}
                columns={[
                  {
                    id: "title",
                    title: "Name",
                    render: (row) => {
                      const identity = {
                        name: row.title,
                        kind: view.kind,
                        imageSrc: row.photoSrc,
                        detail: row.detail,
                      };
                      return (
                        <EntityIdentity
                          {...identity}
                          {...recordTarget(
                            row.openAllowed ? row.href : undefined,
                            row.openAllowed && props.onOpen ? () => props.onOpen?.(row.id) : undefined,
                          )}
                        />
                      );
                    },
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
                rowLabel={(row) => row.title}
                empty={<EmptyState kind="matches" title="No matching records" />}
              />
              {props.supportingContent}
            </>
          )}
        </QueryState>
      </Stack>
    </PageFrame>
  );
}
function DetailRow({ icon, children }: { icon: ProductIconName; children: ReactNode }) {
  return (
    <Inline gap="standard" align="start" wrap={false}>
      <span className="text-muted-foreground">
        <ProductIcon name={icon} />
      </span>
      <Stack gap="none">{children}</Stack>
    </Inline>
  );
}

/**
 * The calendar's event panel: what the event is, when it happens, who is coming and what the viewer can do,
 * in the order a person reads an event in any calendar. Callers own every link and command.
 */
export function CalendarEventDetails({
  activity,
  when,
  facts = [],
  people,
  relatedLinks = [],
  toolbar,
  children,
}: {
  /** Names the kind of event ahead of its facts. */
  activity?: ActivityType;
  /** Commands on the event, such as Edit, shown at the end of the first row. */
  toolbar?: ReactNode;
  /** The date and time, already formatted. */
  when?: { date: string; time?: string; timezone?: string; repeat?: string };
  facts?: readonly RecordFact[];
  people?: { title?: string; summary?: string; items: readonly CalendarEventPerson[] };
  relatedLinks?: readonly { href: string; label: string }[];
  /** Commands, such as joining an online meeting. */
  children?: ReactNode;
}) {
  const peopleId = useId();
  return (
    <Stack gap="relaxed">
      {(activity || toolbar) && (
        <Inline justify="between" wrap={false}>
          {activity ? <ActivityLabel type={activity} /> : <span />}
          {toolbar}
        </Inline>
      )}
      {when && (
        <DetailRow icon="session">
          <Typography variant="label">{when.date}</Typography>
          {when.time && <Typography variant="body">{when.time}</Typography>}
          {(when.timezone || when.repeat) && (
            <Typography variant="caption" tone="muted">
              {[when.repeat, when.timezone].filter(Boolean).join(" · ")}
            </Typography>
          )}
        </DetailRow>
      )}
      {facts.length > 0 && <RecordFacts items={facts} columns={1} density="compact" />}
      {children}
      {people && people.items.length > 0 && (
        <section aria-labelledby={peopleId}>
          <Stack gap="compact">
            <DetailRow icon="people">
              <Typography as="h3" id={peopleId} variant="label">
                {people.title ?? "Guests"}
              </Typography>
              {people.summary && (
                <Typography variant="caption" tone="muted">
                  {people.summary}
                </Typography>
              )}
            </DetailRow>
            <EventPeopleList people={people.items} />
          </Stack>
        </section>
      )}
      {relatedLinks.length > 0 && (
        <DetailRow icon="document">
          <Typography variant="label">Related records</Typography>
          {relatedLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </DetailRow>
      )}
    </Stack>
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
  return (
    <Panel title={title} actions={<Link href={calendarHref}>View calendar</Link>}>
      <AgendaList
        entries={entries}
        showDate
        onEntryOpen={onEntryOpen}
        empty={<EmptyState title="No upcoming events" />}
      />
    </Panel>
  );
}
