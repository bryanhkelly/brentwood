import { Link } from "../ui/link";
import { useId, type ReactNode } from "react";
import { Grid, Inline, SettingsList, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { DashboardLayout, DashboardPanel } from "./dashboard-layout";
import {
  DashboardPreviewList,
  DashboardProgress,
  DashboardTimeline,
  type DashboardPreviewItem,
  type TimelineEntry,
} from "./dashboard-widgets";
import { DashboardTaskQueue, type DashboardTask } from "./dashboard-actions";
import { EmptyState } from "./empty-state";
import { CredentialCollection, type CredentialCardRecord } from "./credential-card";
import { EnrolledClassCard } from "./enrolled-class-card";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { LearnerResumeHero } from "./learner-resume-hero";

type Progress = { value: number; max: number; description?: string };

export type LearnerDashboardClass = {
  id: string;
  title: string;
  description: string;
  next?: string;
  progress?: Progress;
  openAllowed: boolean;
  href?: string;
  /** Owner-supplied destination for the next activity, distinct from class details. */
  resumeHref?: string;
  organization?: string;
  instructors?: readonly string[];
  instructorProfiles?: readonly { name: string; photoSrc?: string; href?: string }[];
  delivery?: string;
  scheduledDate?: string;
  imageSrc?: string;
};

type LearnerMomentumProps = {
  learningHref: string;
  streak?: { current: number; best: number; context: string };
  completedActivities: number;
  completedClasses: number;
  earnedBadges: readonly (CredentialCardRecord & { href: string })[];
  upcoming: readonly {
    id: string;
    title: string;
    context: string;
    value: number;
    max: number;
    href: string;
    kind: "badge" | "milestone";
  }[];
};

function LearningMomentum({ momentum }: { momentum: LearnerMomentumProps }) {
  const badges = momentum.earnedBadges.filter(
    (badge) =>
      badge.openAllowed &&
      badge.kind === "digital_badge" &&
      (badge.status?.label === "Confirmed" || badge.status?.label === "Issued"),
  );
  const metrics = [
    ...(momentum.streak
      ? [
          {
            label: "Participation streak",
            value: momentum.streak.current + (momentum.streak.current === 1 ? " session" : " sessions"),
            detail: "Best recorded: " + momentum.streak.best + " · " + momentum.streak.context,
          },
        ]
      : [
          {
            label: "Learning activities",
            value: momentum.completedActivities,
            detail: "Completed activities",
          },
        ]),
    { label: "Badges earned", value: badges.length, detail: "Issued digital badges" },
    { label: "Classes completed", value: momentum.completedClasses, detail: "All required activities finished" },
  ];
  return (
    <DashboardPanel title="Learning momentum" action={<Link href={momentum.learningHref}>My Learning</Link>}>
      <Stack gap="relaxed">
        <Grid columns={3}>
          {metrics.map((metric) => (
            <Stack key={metric.label} gap="compact">
              <Typography as="p" variant="caption" tone="muted">
                {metric.label}
              </Typography>
              <Typography as="p" variant="metric">
                {metric.value}
              </Typography>
              <Typography as="p" variant="caption" tone="muted">
                {metric.detail}
              </Typography>
            </Stack>
          ))}
        </Grid>
        {badges.length > 0 && (
          <Stack>
            <Inline justify="between">
              <Typography as="h3" variant="subheading">
                Earned badges
              </Typography>
              <Link href={momentum.learningHref}>View all achievements</Link>
            </Inline>
            <CredentialCollection
              records={badges.slice(0, 3)}
              recordHref={(id) => badges.find((badge) => badge.id === id)?.href}
            />
          </Stack>
        )}
        <Stack>
          <Typography as="h3" variant="subheading">
            Upcoming achievements
          </Typography>
          {momentum.upcoming.length ? (
            <SettingsList>
              {momentum.upcoming.slice(0, 4).map((entry) => (
                <Stack key={entry.id} gap="compact">
                  <Inline justify="between">
                    <Link variant="entity" href={entry.href}>
                      {entry.title}
                    </Link>
                    <Typography as="span" variant="caption" tone="muted">
                      {entry.kind === "badge" ? "Badge · not issued" : "Learning milestone"}
                    </Typography>
                  </Inline>
                  <DashboardProgress
                    label={entry.title + " progress"}
                    value={entry.value}
                    max={entry.max}
                    description={entry.context}
                  />
                </Stack>
              ))}
            </SettingsList>
          ) : (
            <Typography as="p" variant="body" tone="muted">
              Your next milestones will appear as you progress through your learning.
            </Typography>
          )}
          {!badges.length && (
            <Typography as="p" variant="caption" tone="muted">
              Issued badges will appear here and in your learning portfolio.
            </Typography>
          )}
        </Stack>
      </Stack>
    </DashboardPanel>
  );
}

export type LearnerDashboardPageProps = {
  welcome?: { title: string; context: string };
  tasks?: readonly DashboardTask[];
  onTaskOpen?: (id: string) => void;
  tasksHref?: string;
  releasedGrades?: readonly DashboardPreviewItem[];
  community?: readonly DashboardPreviewItem[];
  contextRail?: ReactNode;
  highlights?: ReactNode;
  /** Recommended learning follows enrolled classes, not the task/calendar rail. */
  discovery?: ReactNode;
  momentum?: LearnerMomentumProps;
  classes: readonly LearnerDashboardClass[];
  resume?: LearnerDashboardClass;
  overallProgress?: Progress & { status?: { label: string; tone: StatusTone } };
  upcoming?: readonly TimelineEntry[];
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
  welcome,
  tasks,
  onTaskOpen,
  tasksHref,
  releasedGrades,
  community,
  contextRail,
  highlights,
  discovery,
  momentum,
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
  const featured = resume?.openAllowed ? resume : undefined;
  const otherClasses = featured ? classes.filter((item) => item.id !== featured.id) : classes;
  return (
    <PageFrame width="dashboard" aria-labelledby={titleId} id="home">
      {announcement && <div className="mb-6">{announcement}</div>}
      <PageHeader
        titleId={titleId}
        appearance={welcome ? "dashboard" : "standard"}
        eyebrow={welcome?.context}
        title={welcome?.title ?? "Your learning"}
        subtitle="Make progress at your pace. Find your next step and stay connected."
      />
      <QueryState loading={loading && "Loading your learning…"} error={error} onRetry={onRetry}>
        <DashboardLayout
          quickActions={quickActions}
          featured={featured && <LearnerResumeHero item={featured} onOpen={onOpen} />}
          tasks={
            tasks && (
              <DashboardTaskQueue
                title="Your next steps"
                items={tasksHref ? tasks.slice(0, 5) : tasks}
                onOpen={onTaskOpen}
                action={tasksHref && <Link href={tasksHref}>View all</Link>}
              />
            )
          }
          primary={
            <Stack gap="relaxed">
              {momentum && <LearningMomentum momentum={momentum} />}
              {(releasedGrades || community) && (
                <Grid columns={2}>
                  {releasedGrades && (
                    <DashboardPanel title="Released grades">
                      <DashboardPreviewList items={releasedGrades} />
                    </DashboardPanel>
                  )}
                  {community && (
                    <DashboardPanel title="Community life">
                      <DashboardPreviewList items={community} />
                    </DashboardPanel>
                  )}
                </Grid>
              )}
              {highlights}
              {(!featured || otherClasses.length > 0) && (
                <section id="classes" aria-labelledby={classesId}>
                  <Stack>
                    <Typography id={classesId} as="h2" variant="section">
                      {featured ? "Other classes" : "My classes"}
                    </Typography>
                    {otherClasses.length ? (
                      <Grid columns={2}>
                        {otherClasses.map((item) => (
                          <EnrolledClassCard
                            key={item.id}
                            item={item}
                            onOpen={onOpen}
                            openLabel={item.next && item.resumeHref ? undefined : "View class"}
                          />
                        ))}
                      </Grid>
                    ) : (
                      <EmptyState title="No classes yet" description="Confirmed enrollments will appear here." />
                    )}
                  </Stack>
                </section>
              )}
              {discovery}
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
            contextRail || upcoming ? (
              <>
                {contextRail}
                {upcoming && (
                  <DashboardPanel id="schedule" title="Coming up">
                    <DashboardTimeline entries={upcoming} />
                  </DashboardPanel>
                )}
              </>
            ) : undefined
          }
        />
      </QueryState>
      {overlays}
    </PageFrame>
  );
}
