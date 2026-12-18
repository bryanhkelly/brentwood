import { useId, type ReactNode, type Ref } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { DashboardLayout, DashboardPanel } from "./dashboard-layout";
import { DashboardProgress } from "./dashboard-widgets";
import { AgendaList, type ScheduleEntry } from "./schedule-week";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState } from "./query-state";
import { pageQueryProps, queryProps, type WindowState } from "./window-state";
import { EmptyState } from "./empty-state";
import { PageSection } from "./page-section";
import { Notice } from "./notice";
import { RelatedNavigation } from "./workspace-link-navigation";
import { OperationalMetricCard } from "./metric-card-layout";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";
import { ActivityHeroFrame } from "./activity-hero-frame";
import { Link } from "../ui/link";

type LabelStatus = { label: string; tone: StatusTone };
type Destination = { label: string; href: string };
type AssignmentCollection<T> = { state: WindowState<T>; onRetry?: () => void };
type FacilitatedSessionRow = {
  id: string;
  title: string;
  href?: string;
  status: LabelStatus;
  /** Start and end, already formatted. */
  when: string;
  scheduleHref?: string;
};
type SupervisionDutyRow = {
  id: string;
  role: string;
  space: string;
  starts: string;
  through: string;
  /** Assignment state, such as "Active assignment" or "Released assignment". */
  assignment: string;
  /** Caller-owned duty and handoff commands. */
  actions?: ReactNode;
  /** Caller-owned room presence for an active assignment. */
  presence?: ReactNode;
};
type TeachingClassRow = {
  id: string;
  title: string;
  href?: string;
  status: LabelStatus;
  delivery: string;
  starts: string;
  links?: readonly Destination[];
};
type GradingQueueClass = {
  id: string;
  title: string;
  /** Caller-owned review queue for this class. */
  queue: ReactNode;
};

export type TeachingDashboardPageProps = PageFrameOptions & {
  welcome?: { title: string; context: string };
  quickActions?: ReactNode;
  roomSupervision?: boolean;
  contextRail?: ReactNode;
  tasks?: ReactNode;
  mode: "instructor" | "facilitator";
  subtitle?: string;
  session?: {
    title: string;
    detail: string;
    objective?: string;
    organization?: string;
    imageSrc?: string;
    metrics?: readonly { label: string; value: number | string }[];
    detailsHref?: string;
    heading: string;
    status: LabelStatus;
    actionLabel: string;
  };
  metrics: readonly { label: string; value: number | string }[];
  metricsAction?: ReactNode;
  attendance?: { value: number; max: number; status: LabelStatus };
  review?: { title: string; detail: string; status: LabelStatus };
  /** Today's agenda in the rail; omit when the page shows assignments instead. */
  schedule?: readonly ScheduleEntry[];
  onOpenSession?: () => void;
  onOpenAttendance?: () => void;
  onReview?: () => void;
  profileAction?: ReactNode;
  related?: ReactNode;
  notice?: ReactNode;
  overlays?: ReactNode;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  frameRef?: Ref<HTMLElement>;
  /** Page title when there is no welcome; defaults to the mode's command center. */
  title?: string;
  /** Facilitated sessions assigned to the actor, for today or all upcoming. */
  facilitatedSessions?: AssignmentCollection<FacilitatedSessionRow> & { scope: "today" | "all" };
  /** Room supervision duties assigned to the actor, for today or all upcoming. */
  supervisionDuties?: AssignmentCollection<SupervisionDutyRow> & { scope: "today" | "all" };
  /** Per-class review queues; `truncated` explains a bounded list of classes. */
  gradingQueue?: AssignmentCollection<GradingQueueClass> & { truncated?: string };
  /** Classes the actor teaches; `gradebooks` presents them as gradebook destinations. */
  teachingClasses?: AssignmentCollection<TeachingClassRow> & { presentation?: "classes" | "gradebooks" };
  /** Workspace highlights returned for the current staff context. */
  highlights?: AssignmentCollection<{ id: string; title: string; href?: string }>;
  /** Destination listing every session and room duty. */
  allSessionsHref?: string;
  /** Destination for maintaining the actor's professional profile. */
  professionalProfileHref?: string;
  /** Contextual report destinations. */
  relatedReports?: readonly Destination[];
};

function AssignmentPanel<T>({
  title,
  description,
  collection,
  loading,
  empty,
  children,
}: {
  title: string;
  description: string;
  collection: AssignmentCollection<T>;
  loading: string;
  empty: string;
  children: (rows: readonly T[]) => ReactNode;
}) {
  const { state, onRetry } = collection;
  const rows = state.kind === "ready" ? state.rows : [];
  return (
    <DashboardPanel title={title} description={description}>
      <QueryState
        {...queryProps(state, loading, state.kind === "ready" && !rows.length && !state.partial, onRetry)}
        empty={<EmptyState title={empty} />}
      >
        {children(rows)}
      </QueryState>
    </DashboardPanel>
  );
}

function DestinationGroup({ label, links }: { label: string; links: readonly Destination[] }) {
  return (
    <RelatedNavigation surface="plain" label={label}>
      {links.map((link) => (
        <Link key={link.href} href={link.href} variant="standalone">
          {link.label}
        </Link>
      ))}
    </RelatedNavigation>
  );
}

/** Role variants share the same page. The owner supplies authorized assignments
 * and independent attendance, session, review and scoring permissions. */
export function TeachingDashboardPage({
  welcome,
  quickActions,
  roomSupervision = false,
  contextRail,
  tasks,
  mode,
  subtitle,
  session,
  metrics,
  metricsAction,
  attendance,
  review,
  schedule,
  onOpenSession,
  onOpenAttendance,
  onReview,
  profileAction,
  related,
  notice,
  overlays,
  loading,
  error,
  onRetry,
  frameRef,
  title,
  facilitatedSessions,
  supervisionDuties,
  gradingQueue,
  teachingClasses,
  highlights,
  allSessionsHref,
  professionalProfileHref,
  relatedReports,
  frameId = "staff-home",
}: TeachingDashboardPageProps) {
  const titleId = useId();
  const sessionTitleId = useId();
  const facilitator = mode === "facilitator";
  const assignments = (facilitatedSessions || supervisionDuties || gradingQueue || teachingClasses || highlights) && (
    <Grid columns={2}>
      {facilitatedSessions && (
        <AssignmentPanel
          title={facilitatedSessions.scope === "today" ? "Today's facilitated sessions" : "Facilitated sessions"}
          description={
            facilitatedSessions.scope === "today"
              ? "Sessions assigned to you today, in local time."
              : "Scheduled and active runs where you have facilitation authority."
          }
          collection={facilitatedSessions}
          loading="Loading facilitated sessions…"
          empty={facilitatedSessions.scope === "today" ? "No facilitated sessions today" : "No facilitated sessions"}
        >
          {(rows) => (
            <ul className="space-y-[var(--space-standard)]">
              {rows.map((row) => (
                <li key={row.id}>
                  <Stack gap="compact">
                    <Inline>
                      <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>
                      {row.href ? (
                        <Link href={row.href} variant="standalone">
                          {row.title}
                        </Link>
                      ) : (
                        <Typography as="span" weight="strong">
                          {row.title}
                        </Typography>
                      )}
                    </Inline>
                    <Typography as="p" variant="caption" tone="muted">
                      {row.when}
                    </Typography>
                    {row.scheduleHref && (
                      <Link href={row.scheduleHref} variant="inline">
                        Open Class schedule<span className="sr-only">: {row.title}</span>
                      </Link>
                    )}
                  </Stack>
                </li>
              ))}
            </ul>
          )}
        </AssignmentPanel>
      )}
      {supervisionDuties && (
        <AssignmentPanel
          title={supervisionDuties.scope === "today" ? "Today's room supervision" : "Room supervision"}
          description={
            supervisionDuties.scope === "today"
              ? "Room assignments that overlap today, in local time."
              : "Scheduled room assignments. Duty or handoff acceptance is recorded separately."
          }
          collection={supervisionDuties}
          loading="Loading supervision assignments…"
          empty={
            supervisionDuties.scope === "today" ? "No supervision assignments today" : "No supervision assignments"
          }
        >
          {(rows) => (
            <ul className="space-y-[var(--space-relaxed)]">
              {rows.map((row) => (
                <li key={row.id}>
                  <Stack gap="compact">
                    <Inline>
                      <StatusBadge tone="neutral">{row.role}</StatusBadge>
                      <Typography as="span" weight="strong">
                        {row.space}
                      </Typography>
                    </Inline>
                    <Typography as="p">{row.starts}</Typography>
                    <Typography as="p" variant="caption" tone="muted">
                      Through {row.through} · {row.assignment}
                    </Typography>
                    {row.actions}
                    {row.presence}
                  </Stack>
                </li>
              ))}
            </ul>
          )}
        </AssignmentPanel>
      )}
      {gradingQueue && (
        <AssignmentPanel
          title="Grading queue"
          description="Submitted work and grades ready to release in your authorized Classes."
          collection={gradingQueue}
          loading="Loading teaching Classes…"
          empty="No teaching Classes"
        >
          {(rows) => (
            <Stack>
              {rows.map((row) => (
                <PageSection key={row.id} title={row.title} headingLevel="h3" gap="compact">
                  {row.queue}
                </PageSection>
              ))}
              {gradingQueue.truncated && <Notice tone="attention">{gradingQueue.truncated}</Notice>}
            </Stack>
          )}
        </AssignmentPanel>
      )}
      {teachingClasses && (
        <AssignmentPanel
          title={teachingClasses.presentation === "gradebooks" ? "Class gradebooks" : "Teaching Classes"}
          description="Classes you teach."
          collection={teachingClasses}
          loading="Loading teaching Classes…"
          empty="No teaching Classes"
        >
          {(rows) => (
            <ul className="space-y-[var(--space-relaxed)]">
              {rows.map((row) => (
                <li key={row.id}>
                  <Stack gap="compact">
                    <Inline>
                      <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>
                      {row.href ? (
                        <Link href={row.href} variant="standalone">
                          {row.title}
                        </Link>
                      ) : (
                        <Typography as="span" weight="strong">
                          {row.title}
                        </Typography>
                      )}
                    </Inline>
                    <Typography as="p" variant="caption" tone="muted">
                      {row.delivery} · {row.starts}
                    </Typography>
                    {!!row.links?.length && <DestinationGroup label={row.title + " destinations"} links={row.links} />}
                  </Stack>
                </li>
              ))}
            </ul>
          )}
        </AssignmentPanel>
      )}
      {highlights && (
        <AssignmentPanel
          title="Authorized highlights"
          description="Workspace highlights returned for the current staff context."
          collection={highlights}
          loading="Loading highlights…"
          empty="No current highlights"
        >
          {(rows) => (
            <ul className="space-y-[var(--space-standard)]">
              {rows.map((row) => (
                <li key={row.id}>
                  <Inline justify="between">
                    <Typography as="span" weight="strong">
                      {row.title}
                    </Typography>
                    {row.href && (
                      <Link href={row.href} variant="inline">
                        Open highlight<span className="sr-only">: {row.title}</span>
                      </Link>
                    )}
                  </Inline>
                </li>
              ))}
            </ul>
          )}
        </AssignmentPanel>
      )}
    </Grid>
  );
  const destinations = (allSessionsHref || professionalProfileHref || !!relatedReports?.length) && (
    <Stack gap="relaxed">
      {allSessionsHref && (
        <Link href={allSessionsHref} variant="standalone">
          View all sessions and room duties
        </Link>
      )}
      {professionalProfileHref && (
        <DashboardPanel
          title="Professional profile"
          description="Maintain your biography and areas of expertise for approved institutional use."
        >
          <Link href={professionalProfileHref} variant="standalone">
            Manage my professional profile
          </Link>
        </DashboardPanel>
      )}
      {!!relatedReports?.length && <DestinationGroup label="Related reports" links={relatedReports} />}
    </Stack>
  );
  return (
    <PageFrame id={frameId} ref={frameRef} width="dashboard" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        appearance={welcome ? "dashboard" : "standard"}
        title={welcome?.title ?? title ?? (facilitator ? "Facilitator command center" : "Teaching command center")}
        subtitle={subtitle}
        actions={profileAction}
      />
      <QueryState {...pageQueryProps(loading, error, "Loading assignments…", "record", onRetry)}>
        <DashboardLayout
          quickActions={quickActions}
          featured={
            session && (
              <ActivityHeroFrame
                titleId={sessionTitleId}
                kind="teaching"
                primary={
                  <>
                    <Stack gap="standard">
                      <Inline justify="between" align="start">
                        <Typography as="p" variant="caption" weight="strong" tone="muted">
                          {session.heading}
                        </Typography>
                        {session.status.label !== "Scheduled" && (
                          <StatusBadge tone={session.status.tone}>{session.status.label}</StatusBadge>
                        )}
                      </Inline>
                      <Inline align="center">
                        {session.imageSrc && (
                          <Avatar
                            name={session.title}
                            photoSrc={session.imageSrc}
                            shape="square"
                            size="profile"
                            photoFit="contain"
                          />
                        )}
                        <Stack gap="compact">
                          <Typography id={sessionTitleId} as="h2" variant="page">
                            {session.title}
                          </Typography>
                          {session.organization && (
                            <Typography as="p" tone="muted">
                              {session.organization}
                            </Typography>
                          )}
                        </Stack>
                      </Inline>
                    </Stack>
                    {session.objective && (
                      <div className="border-l-2 border-primary ps-[var(--space-relaxed)]">
                        <Typography as="p" variant="caption" tone="muted">
                          Session focus
                        </Typography>
                        <Typography as="p" variant="subheading">
                          {session.objective}
                        </Typography>
                      </div>
                    )}
                    <Inline align="start" wrap={false}>
                      <ProductIcon name="calendar" />
                      <Typography as="p" variant="body">
                        {session.detail}
                      </Typography>
                    </Inline>
                    <Inline gap="standard" justify="end">
                      {session.detailsHref && (
                        <Link href={session.detailsHref} variant="standalone">
                          View session details
                        </Link>
                      )}
                      {onOpenSession && (
                        <Button size="lg" onClick={onOpenSession}>
                          {session.actionLabel} <span aria-hidden="true">→</span>
                        </Button>
                      )}
                    </Inline>
                  </>
                }
                context={
                  session.metrics?.length ? (
                    <Stack gap="standard">
                      <Typography as="h3" variant="caption" tone="muted">
                        {facilitator ? "Room at a glance" : "Class at a glance"}
                      </Typography>
                      {session.metrics.map((metric, index) => (
                        <div
                          key={metric.label}
                          className={index ? "border-t border-border pt-[var(--space-standard)]" : undefined}
                        >
                          <Typography as="p" variant={index ? "subheading" : "metric"}>
                            {metric.value}
                          </Typography>
                          <Typography as="p" variant="caption" tone="muted">
                            {metric.label}
                          </Typography>
                        </div>
                      ))}
                    </Stack>
                  ) : undefined
                }
              />
            )
          }
          primary={
            <Stack gap="relaxed">
              {notice}
              {!!metrics.length && (
                <DashboardPanel title={facilitator ? "Room intelligence" : "Teaching overview"} action={metricsAction}>
                  <Grid columns={3}>
                    {metrics.map((metric) => (
                      <OperationalMetricCard key={metric.label} surface="plain" {...metric} />
                    ))}
                  </Grid>
                </DashboardPanel>
              )}
              {(attendance || review || (facilitator && session && !roomSupervision) || related) && (
                <DashboardPanel title={facilitator ? "Room responsibilities" : "Work requiring attention"}>
                  <Stack gap="standard">
                    {attendance && (
                      <>
                        <Inline justify="between">
                          <Stack gap="compact">
                            <Typography as="h3" variant="subheading">
                              Session attendance
                            </Typography>
                            <Typography as="p" tone="muted">
                              Record individual attendance separately from playback.
                            </Typography>
                          </Stack>
                          <StatusBadge tone={attendance.status.tone}>{attendance.status.label}</StatusBadge>
                        </Inline>
                        <DashboardProgress
                          label="Attendance recording progress"
                          value={attendance.value}
                          max={attendance.max}
                          showLabel={false}
                          description={attendance.value + " of " + attendance.max + " attendance outcomes recorded"}
                        />
                        {onOpenAttendance && (
                          <Inline>
                            <Button variant="outline" onClick={onOpenAttendance}>
                              View attendance
                            </Button>
                          </Inline>
                        )}
                      </>
                    )}
                    {review && (
                      <Surface tone="subtle" padding="standard">
                        <Inline justify="between">
                          <Stack gap="compact">
                            <Typography as="h3" variant="subheading">
                              {review.title}
                            </Typography>
                            <Typography as="p" tone="muted">
                              {review.detail}
                            </Typography>
                          </Stack>
                          <StatusBadge tone={review.status.tone}>{review.status.label}</StatusBadge>
                          {onReview && (
                            <Button variant="outline" onClick={onReview}>
                              Review submitted work
                            </Button>
                          )}
                        </Inline>
                      </Surface>
                    )}
                    {facilitator && session && !roomSupervision && (
                      <Stack gap="compact">
                        <Typography as="h3" variant="subheading">
                          Shared-screen instruction
                        </Typography>
                        <Typography as="p" tone="muted">
                          Open the assigned session to access instructional media and the room roster.
                        </Typography>
                      </Stack>
                    )}
                    {related}
                  </Stack>
                </DashboardPanel>
              )}
              {assignments}
              {destinations}
            </Stack>
          }
          tasks={tasks}
          rail={
            <>
              {contextRail}
              {schedule && (
                <DashboardPanel title={roomSupervision ? "Room schedule" : "Today's schedule"}>
                  <AgendaList entries={schedule} />
                </DashboardPanel>
              )}
            </>
          }
        />
        {overlays}
      </QueryState>
    </PageFrame>
  );
}
