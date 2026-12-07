import { useId, type ReactNode, type Ref } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { DashboardLayout, DashboardPanel } from "./dashboard-layout";
import { DashboardProgress, DashboardTimeline, type TimelineEntry } from "./dashboard-widgets";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { OperationalMetricCard } from "./metric-card-layout";
import { StatusBadge, type StatusTone } from "./workspace-panel";

type LabelStatus = { label: string; tone: StatusTone };

export type TeachingDashboardPageProps = {
  welcome?: { title: string; context: string };
  quickActions?: ReactNode;
  roomSupervision?: boolean;
  contextRail?: ReactNode;
  mode: "instructor" | "facilitator";
  subtitle?: string;
  session?: {
    title: string;
    detail: string;
    objective?: string;
    heading: string;
    status: LabelStatus;
    actionLabel: string;
  };
  metrics: readonly { label: string; value: number | string }[];
  attendance?: { value: number; max: number; status: LabelStatus };
  review?: { title: string; detail: string; status: LabelStatus };
  schedule: readonly TimelineEntry[];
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
  mode,
  subtitle,
  session,
  metrics,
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
}: TeachingDashboardPageProps) {
  const titleId = useId();
  const facilitator = mode === "facilitator";
  return (
    <PageFrame ref={frameRef} id="staff-home" width="dashboard" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        appearance={welcome ? "dashboard" : "standard"}
        eyebrow={welcome?.context}
        title={welcome?.title ?? (facilitator ? "Facilitator command center" : "Teaching command center")}
        subtitle={subtitle}
        actions={profileAction}
      />
      <QueryState loading={loading && "Loading assignments…"} error={error} onRetry={onRetry}>
        <DashboardLayout
          quickActions={quickActions}
          wallpaper={
            session && (
              <Surface tone="panel" padding="relaxed">
                <Stack gap="standard">
                  <Inline justify="between">
                    <Typography as="p" variant="caption" tone="muted">
                      {session.heading}
                    </Typography>
                    <StatusBadge tone={session.status.tone}>{session.status.label}</StatusBadge>
                  </Inline>
                  <Typography as="h2" variant="section">
                    {session.title}
                  </Typography>
                  <Typography as="p" variant="reading">
                    {session.detail}
                  </Typography>
                  {session.objective && (
                    <Typography as="p" tone="muted">
                      {session.objective}
                    </Typography>
                  )}
                  {onOpenSession && (
                    <Inline>
                      <Button size="lg" onClick={onOpenSession}>
                        {session.actionLabel} <ProductIcon name="session" />
                      </Button>
                    </Inline>
                  )}
                </Stack>
              </Surface>
            )
          }
          primary={
            <Stack gap="relaxed">
              {notice}
              {!!metrics.length && (
                <Grid columns={3}>
                  {metrics.map((metric) => (
                    <OperationalMetricCard key={metric.label} surface="plain" {...metric} />
                  ))}
                </Grid>
              )}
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
            </Stack>
          }
          rail={
            <>
              {contextRail}
              <DashboardPanel title={roomSupervision ? "Room schedule" : "Today's schedule"}>
                <DashboardTimeline entries={schedule} />
              </DashboardPanel>
            </>
          }
        />
        {overlays}
      </QueryState>
    </PageFrame>
  );
}
