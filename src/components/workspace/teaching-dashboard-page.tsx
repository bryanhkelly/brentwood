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
import { pageQueryProps } from "./window-state";
import { OperationalMetricCard } from "./metric-card-layout";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";
import { ActivityHeroFrame } from "./activity-hero-frame";
import { Link } from "../ui/link";

type LabelStatus = { label: string; tone: StatusTone };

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
  schedule: readonly ScheduleEntry[];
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
};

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
  frameId = "staff-home",
}: TeachingDashboardPageProps) {
  const titleId = useId();
  const sessionTitleId = useId();
  const facilitator = mode === "facilitator";
  return (
    <PageFrame id={frameId} ref={frameRef} width="dashboard" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        appearance={welcome ? "dashboard" : "standard"}
        title={welcome?.title ?? (facilitator ? "Facilitator command center" : "Teaching command center")}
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
            </Stack>
          }
          tasks={tasks}
          rail={
            <>
              {contextRail}
              <DashboardPanel title={roomSupervision ? "Room schedule" : "Today's schedule"}>
                <AgendaList entries={schedule} />
              </DashboardPanel>
            </>
          }
        />
        {overlays}
      </QueryState>
    </PageFrame>
  );
}
