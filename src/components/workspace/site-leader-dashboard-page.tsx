import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { DashboardLayout, DashboardPanel } from "./dashboard-layout";
import { PageSection } from "./page-section";
import { DashboardProgress } from "./dashboard-widgets";
import { AgendaList, type ScheduleEntry } from "./schedule-week";
import { OperationalMetricCard } from "./metric-card-layout";
import { RecordFacts } from "./record-layout";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { StatusBadge, type StatusTone } from "./workspace-panel";

export type SiteLeaderSnapshot = {
  name: string;
  snapshotLabel?: string;
  enrollment?: { label: string; tone: StatusTone };
  website?: { label: string; tone: StatusTone };
  readiness?: { value: number; max: number };
  review?: { title: string; description?: string; status: { label: string; tone: StatusTone } };
  learners?: number;
  learnerComparison?: string;
  programs?: number;
  sessions?: number;
  attendanceCoverage?: { value: number; max: number; description?: string };
  schedule: readonly ScheduleEntry[];
};

export type SiteLeaderDashboardPageProps = PageFrameOptions & {
  snapshot?: SiteLeaderSnapshot;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  onReview?: () => void;
  notice?: ReactNode;
  overlays?: ReactNode;
  related?: ReactNode;
  tasks?: ReactNode;
};

/** Readiness evidence and operational approval remain separately supplied facts. */
export function SiteLeaderDashboardPage({
  snapshot,
  loading,
  error,
  onRetry,
  onReview,
  notice,
  overlays,
  related,
  tasks,
  frameId = "site-overview",
}: SiteLeaderDashboardPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width="dashboard" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Site leader command center"
        subtitle={snapshot && [snapshot.name, snapshot.snapshotLabel].filter(Boolean).join(" · ")}
        actions={
          snapshot?.enrollment && <StatusBadge tone={snapshot.enrollment.tone}>{snapshot.enrollment.label}</StatusBadge>
        }
      />
      <QueryState {...pageQueryProps(loading, error, "Loading site overview…", "record", onRetry)}>
        {snapshot && (
          <DashboardLayout
            featured={
              snapshot.readiness && (
                <Surface tone="panel" padding="relaxed">
                  <PageSection
                    title="Operational readiness"
                    description="Recorded milestones are not an operational approval or publication decision."
                  >
                    <DashboardProgress label="Readiness milestones" {...snapshot.readiness} />
                    {onReview && (
                      <Inline justify="end">
                        <Button onClick={onReview}>Review readiness</Button>
                      </Inline>
                    )}
                  </PageSection>
                </Surface>
              )
            }
            primary={
              <Stack gap="relaxed">
                {notice}
                <Grid columns={3}>
                  {snapshot.learners !== undefined && (
                    <OperationalMetricCard
                      surface="plain"
                      emphasis="hero"
                      label="Active learners"
                      value={snapshot.learners}
                      comparison={snapshot.learnerComparison ? { label: snapshot.learnerComparison } : undefined}
                    />
                  )}
                  {snapshot.programs !== undefined && (
                    <OperationalMetricCard surface="plain" label="Programs configured" value={snapshot.programs} />
                  )}
                  {snapshot.sessions !== undefined && (
                    <OperationalMetricCard surface="plain" label="Today's sessions" value={snapshot.sessions} />
                  )}
                </Grid>
                <DashboardPanel id="delivery" title="Learning delivery">
                  <Stack>
                    {snapshot.attendanceCoverage ? (
                      <DashboardProgress label="Attendance records submitted" {...snapshot.attendanceCoverage} />
                    ) : (
                      <Typography as="p" variant="body" tone="muted">
                        No attendance coverage information supplied.
                      </Typography>
                    )}
                    <Typography as="p" variant="body" tone="muted">
                      Attendance record coverage is separate from learner attendance rates.
                    </Typography>
                  </Stack>
                </DashboardPanel>
                <DashboardPanel id="site-status" title="Site status">
                  <RecordFacts
                    items={[
                      ...(snapshot.website
                        ? [
                            {
                              label: "Website",
                              value: <StatusBadge tone={snapshot.website.tone}>{snapshot.website.label}</StatusBadge>,
                            },
                          ]
                        : []),
                      ...(snapshot.enrollment
                        ? [
                            {
                              label: "Enrollment",
                              value: (
                                <StatusBadge tone={snapshot.enrollment.tone}>{snapshot.enrollment.label}</StatusBadge>
                              ),
                            },
                          ]
                        : []),
                    ]}
                  />
                </DashboardPanel>
                {related}
              </Stack>
            }
            tasks={
              tasks || snapshot.review ? (
                <Stack gap="standard">
                  {tasks}
                  {snapshot.review && (
                    <DashboardPanel id="readiness" title="Attention and readiness">
                      <Inline justify="between">
                        <Stack gap="compact">
                          <Typography as="h3" variant="subheading">
                            {snapshot.review.title}
                          </Typography>
                          {snapshot.review.description && (
                            <Typography as="p" tone="muted">
                              {snapshot.review.description}
                            </Typography>
                          )}
                        </Stack>
                        <StatusBadge tone={snapshot.review.status.tone}>{snapshot.review.status.label}</StatusBadge>
                        {onReview && (
                          <Button variant="outline" onClick={onReview}>
                            View readiness details
                          </Button>
                        )}
                      </Inline>
                    </DashboardPanel>
                  )}
                </Stack>
              ) : undefined
            }
            rail={
              <DashboardPanel title="Today's schedule">
                <AgendaList entries={snapshot.schedule} />
              </DashboardPanel>
            }
          />
        )}
      </QueryState>
      {snapshot && overlays}
    </PageFrame>
  );
}
