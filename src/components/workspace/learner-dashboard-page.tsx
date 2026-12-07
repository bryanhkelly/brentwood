import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { DashboardLayout, DashboardPanel } from "./dashboard-layout";
import { DashboardProgress, DashboardTimeline, type TimelineEntry } from "./dashboard-widgets";
import { EmptyState } from "./empty-state";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { StatusBadge, type StatusTone } from "./workspace-panel";

type Progress = { value: number; max: number; description?: string };

export type LearnerDashboardClass = {
  id: string;
  title: string;
  description: string;
  next?: string;
  progress?: Progress;
  openAllowed: boolean;
};

export type LearnerDashboardPageProps = {
  classes: readonly LearnerDashboardClass[];
  resume?: LearnerDashboardClass;
  overallProgress?: Progress & { status?: { label: string; tone: StatusTone } };
  upcoming: readonly TimelineEntry[];
  announcement?: ReactNode;
  quickActions?: ReactNode;
  overlays?: ReactNode;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  onOpen: (id: string) => void;
};

/** Learner home uses only caller-confirmed class, resume and progress projections. */
export function LearnerDashboardPage({
  classes,
  resume,
  overallProgress,
  upcoming,
  announcement,
  quickActions,
  overlays,
  loading,
  error,
  onRetry,
  onOpen,
}: LearnerDashboardPageProps) {
  const titleId = useId();
  const classesId = useId();
  return (
    <PageFrame width="wide" aria-labelledby={titleId} id="home">
      {announcement && <div className="mb-6">{announcement}</div>}
      <PageHeader
        titleId={titleId}
        title="Your learning"
        subtitle="Make progress at your pace. Find your next step and stay connected."
      />
      <QueryState loading={loading && "Loading your learning…"} error={error} onRetry={onRetry}>
        <DashboardLayout
          quickActions={quickActions}
          wallpaper={
            resume?.openAllowed && (
              <Surface tone="editorial" padding="relaxed">
                <Stack gap="standard">
                  <Typography as="p" variant="caption" tone="muted">
                    CONTINUE YOUR CLASS
                  </Typography>
                  <Typography as="h2" variant="section">
                    {resume.title}
                  </Typography>
                  {resume.next && (
                    <Typography as="p" variant="reading">
                      Next lesson: {resume.next}
                    </Typography>
                  )}
                  {resume.progress && (
                    <div className="max-w-md">
                      <DashboardProgress label={resume.title + " progress"} {...resume.progress} />
                    </div>
                  )}
                  <Inline>
                    <Button size="lg" onClick={() => onOpen(resume.id)}>
                      Continue learning <ProductIcon name="class" />
                    </Button>
                  </Inline>
                </Stack>
              </Surface>
            )
          }
          primary={
            <Stack gap="relaxed">
              <section id="classes" aria-labelledby={classesId}>
                <Stack>
                  <Typography id={classesId} as="h2" variant="section">
                    My classes
                  </Typography>
                  {classes.length ? (
                    <Grid columns={2}>
                      {classes.map((item) => (
                        <Surface key={item.id} tone="panel" padding="relaxed">
                          <Stack>
                            <ProductIcon name="class" size="prominent" />
                            <Typography as="h3" variant="subheading">
                              {item.title}
                            </Typography>
                            <Typography as="p" variant="body" tone="muted">
                              {item.description}
                            </Typography>
                            {item.progress && (
                              <DashboardProgress label={item.title + " completion"} {...item.progress} />
                            )}
                            {item.openAllowed && (
                              <Inline>
                                <Button variant="outline" size="lg" onClick={() => onOpen(item.id)}>
                                  View class<span className="sr-only"> {item.title}</span>
                                </Button>
                              </Inline>
                            )}
                          </Stack>
                        </Surface>
                      ))}
                    </Grid>
                  ) : (
                    <EmptyState title="No classes yet" description="Confirmed enrollments will appear here." />
                  )}
                </Stack>
              </section>
              {overallProgress && (
                <DashboardPanel title="Your progress" id="progress">
                  <Stack>
                    {overallProgress.description && (
                      <Typography as="p" variant="body">
                        {overallProgress.description}
                      </Typography>
                    )}
                    <DashboardProgress
                      label="Overall lesson progress"
                      value={overallProgress.value}
                      max={overallProgress.max}
                    />
                    {overallProgress.status && (
                      <StatusBadge tone={overallProgress.status.tone}>{overallProgress.status.label}</StatusBadge>
                    )}
                  </Stack>
                </DashboardPanel>
              )}
            </Stack>
          }
          rail={
            <DashboardPanel id="schedule" title="Coming up">
              <DashboardTimeline entries={upcoming} />
            </DashboardPanel>
          }
        />
      </QueryState>
      {overlays}
    </PageFrame>
  );
}
