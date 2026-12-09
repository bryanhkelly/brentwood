import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { DashboardLayout, DashboardPanel } from "./dashboard-layout";
import { DashboardProgress, DashboardTimeline, type TimelineEntry } from "./dashboard-widgets";
import { OperationalMetricCard } from "./metric-card-layout";
import { Notice } from "./notice";
import { CardCollection, PersonCard, RecordHeader } from "./record-layout";
import { EmptyState } from "./empty-state";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";

export type GuardianDashboardSnapshot = {
  name: string;
  /** Authorized person context, such as grade level; not inferred from attendance. */
  detail?: string;
  photoSrc?: string;
  update?: string;
  status?: { label: string; tone: StatusTone };
  classes?: number;
  progress?: { value: number; max: number; description?: string };
  attendance?: string;
  currentLearning?: string;
  upcoming: readonly TimelineEntry[];
};

type GuardianLearnerCardRecord = GuardianDashboardSnapshot & { id: string; href: string };

export type GuardianDashboardPageProps = {
  welcome?: { title: string; context: string };
  quickActions?: ReactNode;
  contextRail?: ReactNode;
  tasks?: ReactNode;
  metricsAction?: ReactNode;
  /** Only learners already authorized by the owning application. */
  learners?: readonly GuardianLearnerCardRecord[];
  directory?: boolean;
  /** Use the canonical entity-first profile header for an individual learner record. */
  profile?: boolean;
  heading?: string;
  navigation?: ReactNode;
  state:
    | { kind: "loading" }
    | { kind: "restricted" | "error"; message: string }
    | { kind: "ready"; learner: GuardianDashboardSnapshot };
  onViewDetails?: () => void;
  onRetry?: () => void;
  related?: ReactNode;
  overlays?: ReactNode;
};

/** The owner selects and authorizes the represented learner before supplying a snapshot. */
export function GuardianDashboardPage({
  welcome,
  quickActions,
  contextRail,
  tasks,
  metricsAction,
  learners,
  directory = false,
  profile = false,
  heading,
  navigation,
  state,
  onViewDetails,
  onRetry,
  related,
  overlays,
}: GuardianDashboardPageProps) {
  const titleId = useId();
  const learner = state.kind === "ready" ? state.learner : undefined;
  const profileLearner = profile && !learners && !directory ? learner : undefined;
  return (
    <PageFrame width="dashboard" aria-labelledby={titleId} id="overview">
      {profileLearner ? (
        <RecordHeader
          presentation="profile"
          titleId={titleId}
          title={profileLearner.name}
          eyebrow="Student"
          identity={{ kind: "person", imageSrc: profileLearner.photoSrc }}
          subtitle={profileLearner.detail ?? profileLearner.currentLearning}
          metadata={
            profileLearner.detail && profileLearner.currentLearning
              ? [{ label: "Current class", value: profileLearner.currentLearning }]
              : undefined
          }
          breadcrumbs={navigation}
          status={
            profileLearner.status && (
              <StatusBadge tone={profileLearner.status.tone}>{profileLearner.status.label}</StatusBadge>
            )
          }
          actions={
            onViewDetails && (
              <Button variant="outline" onClick={onViewDetails}>
                View learning details
              </Button>
            )
          }
        />
      ) : (
        <PageHeader
          titleId={titleId}
          appearance={welcome ? "dashboard" : "standard"}
          eyebrow={welcome?.context}
          title={heading ?? welcome?.title ?? "Family overview"}
          breadcrumbs={navigation}
          subtitle={
            learners
              ? "See learning progress and upcoming activities for the students in your family."
              : "See learning progress, upcoming activities and updates for your selected learner."
          }
        />
      )}
      {state.kind === "restricted" ? (
        <Notice tone="attention">{state.message}</Notice>
      ) : (
        <QueryState
          loading={state.kind === "loading" && "Loading family overview…"}
          error={state.kind === "error" ? state.message : undefined}
          onRetry={onRetry}
        >
          {learner && (
            <DashboardLayout
              quickActions={quickActions}
              featured={
                profileLearner ? undefined : learners ? (
                  <DashboardPanel title="Your students">
                    {learners.length ? (
                      <CardCollection
                        size="lg"
                        mobilePaging={learners.length > 1 ? "Student learning cards" : undefined}
                      >
                        {learners.map((student) => (
                          <PersonCard
                            key={student.id}
                            navigation="card"
                            href={student.href}
                            openLabel="View learning overview"
                            name={student.name}
                            detail={student.detail ?? "Student"}
                            photoSrc={student.photoSrc}
                            size="lg"
                            status={
                              student.status && (
                                <StatusBadge tone={student.status.tone}>{student.status.label}</StatusBadge>
                              )
                            }
                          >
                            <Stack gap="compact">
                              {student.currentLearning && (
                                <Typography as="p" variant="body">
                                  {student.currentLearning}
                                </Typography>
                              )}
                              {student.progress && (
                                <DashboardProgress label={student.name + " learning progress"} {...student.progress} />
                              )}
                              {student.attendance !== undefined && (
                                <Typography as="p" variant="caption" tone="muted">
                                  Sessions attended: {student.attendance}
                                </Typography>
                              )}
                              {student.upcoming[0] && (
                                <Typography as="p" variant="caption" tone="muted">
                                  Next: {student.upcoming[0].title} · {student.upcoming[0].time}
                                </Typography>
                              )}
                            </Stack>
                          </PersonCard>
                        ))}
                      </CardCollection>
                    ) : (
                      <EmptyState title="No students to display" description="Authorized students will appear here." />
                    )}
                  </DashboardPanel>
                ) : (
                  <Surface tone="editorial" padding="relaxed">
                    <Stack gap="standard">
                      <Inline wrap={false}>
                        <Avatar name={learner.name} photoSrc={learner.photoSrc} size="profile" />
                        <Typography as="h2" variant="section">
                          {learner.name}
                        </Typography>
                      </Inline>
                      {learner.currentLearning && (
                        <Typography as="p" variant="reading">
                          {learner.currentLearning}
                        </Typography>
                      )}
                      <Inline justify="between">
                        {learner.status && <StatusBadge tone={learner.status.tone}>{learner.status.label}</StatusBadge>}
                        {onViewDetails && (
                          <Button variant="outline" size="lg" onClick={onViewDetails}>
                            View learning details
                          </Button>
                        )}
                      </Inline>
                    </Stack>
                  </Surface>
                )
              }
              primary={
                directory ? null : (
                  <Stack gap="relaxed">
                    <DashboardPanel
                      title={profileLearner ? "Student intelligence" : "Family intelligence"}
                      action={metricsAction}
                    >
                      <Grid columns={3}>
                        {learners && <OperationalMetricCard surface="plain" label="Students" value={learners.length} />}
                        {learner.classes !== undefined && (
                          <OperationalMetricCard
                            surface="plain"
                            label={learners ? "Active enrollments" : "Active classes"}
                            value={learner.classes}
                          />
                        )}
                        {learner.progress && (
                          <OperationalMetricCard
                            surface="plain"
                            label="Lessons completed"
                            value={learner.progress.value + " of " + learner.progress.max}
                          />
                        )}
                        {learner.attendance !== undefined && (
                          <OperationalMetricCard
                            surface="plain"
                            label="Sessions attended"
                            value={learner.attendance}
                            hint="Of recorded sessions"
                          />
                        )}
                      </Grid>
                    </DashboardPanel>
                    {!learners && learner.progress && (
                      <DashboardPanel id="learning" title="Learning progress">
                        <Stack gap="standard">
                          <DashboardProgress label="Learner lesson progress" {...learner.progress} />
                        </Stack>
                      </DashboardPanel>
                    )}
                    {!learners && learner.update && (
                      <DashboardPanel id="updates" title="Latest learning update">
                        <Typography as="p" variant="reading">
                          {learner.update}
                        </Typography>
                      </DashboardPanel>
                    )}
                    {related}
                  </Stack>
                )
              }
              tasks={tasks}
              rail={
                <>
                  {contextRail}
                  {!directory && (
                    <DashboardPanel id="schedule" title="Upcoming session">
                      <DashboardTimeline entries={learner.upcoming} />
                    </DashboardPanel>
                  )}
                </>
              }
            />
          )}
        </QueryState>
      )}
      {learner && overlays}
    </PageFrame>
  );
}
