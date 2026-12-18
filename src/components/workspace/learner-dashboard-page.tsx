import { Link } from "../ui/link";
import { useId, type ReactNode } from "react";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { ProductIcon, type ProductIconName } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { DashboardLayout, DashboardPanel } from "./dashboard-layout";
import { PageSection } from "./page-section";
import { DashboardPreviewList, type DashboardPreviewItem } from "./dashboard-widgets";
import { AgendaList } from "./schedule-week";
import type { ScheduleEntry } from "./schedule-week";
import { DashboardTaskQueue, type DashboardTask } from "./dashboard-actions";
import { EmptyState } from "./empty-state";
import { CredentialCard, type CredentialCardRecord } from "./credential-card";
import { CardCollection, EntityCard } from "./record-layout";
import { EnrolledClassCard } from "./enrolled-class-card";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { LearnerResumeHero } from "./learner-resume-hero";
import { RecordList, RecordRow } from "./record-list";
import { recordTarget } from "./record-command";
import { Avatar } from "./workspace-panel";

type Progress = { value: number; max: number; description?: string };

export type LearnerDashboardClass = {
  id: string;
  title: string;
  description: string;
  next?: string;
  activityLabel?: string;
  activityDescription?: string;
  activityMeta?: string;
  resumeLabel?: string;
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
  coverImageSrc?: string;
  coverImageFit?: "cover" | "contain";
};

type LearnerMomentumProps = {
  learningHref: string;
  achievementsHref?: string;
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
  const metrics: { label: string; value: number; detail?: string; icon: ProductIconName }[] = [
    { label: "Activities completed", value: momentum.completedActivities, icon: "assessment" },
    { label: "Badges earned", value: badges.length, icon: "evidence" },
    {
      label: "Classes completed",
      value: momentum.completedClasses,
      icon: "program",
      detail: "Required activities finished",
    },
    ...(momentum.streak
      ? [
          {
            label: "Session streak",
            value: momentum.streak.current,
            icon: "calendar" as const,
            detail: "Best: " + momentum.streak.best + " · " + momentum.streak.context,
          },
        ]
      : []),
  ];
  const upcoming = momentum.upcoming.slice(0, 2);
  const recognition = badges[0];
  return (
    <DashboardPanel
      title="Learning momentum"
      description="Your accomplishments and the milestones ahead."
      action={<Link href={momentum.achievementsHref ?? momentum.learningHref}>View all achievements</Link>}
    >
      <Stack gap="relaxed">
        <Surface tone="subtle" padding="standard">
          <div className="grid grid-cols-2 gap-[var(--space-relaxed)] sm:grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))]">
            {metrics.map((metric) => (
              <Stack key={metric.label} gap="compact">
                <Inline>
                  <ProductIcon name={metric.icon} size="emphasis" className="text-primary" />
                  <Typography as="p" variant="metric">
                    {metric.value}
                  </Typography>
                </Inline>
                <Typography as="p" variant="caption" weight="strong">
                  {metric.label}
                </Typography>
                {metric.detail && (
                  <Typography as="p" variant="caption" tone="muted">
                    {metric.detail}
                  </Typography>
                )}
              </Stack>
            ))}
          </div>
        </Surface>
        <Grid columns={2} gap="relaxed">
          <PageSection title="Earned badges" headingLevel="h3">
            {recognition ? (
              <>
                <CredentialCard
                  record={recognition}
                  href={recognition.href}
                  presentation="featured"
                  headingLevel="h4"
                />
                {badges.length > 1 && (
                  <Typography as="p" variant="caption" tone="muted">
                    {badges.length - 1} more {badges.length === 2 ? "badge" : "badges"} in your achievements.
                  </Typography>
                )}
              </>
            ) : (
              <Surface tone="subtle" padding="standard">
                <Stack gap="compact">
                  <ProductIcon name="evidence" size="prominent" className="text-muted-foreground" />
                  <Typography as="h4" variant="subheading">
                    Build your collection
                  </Typography>
                  <Typography as="p" variant="body" tone="muted">
                    Your issued badges will appear here as you earn them.
                  </Typography>
                </Stack>
              </Surface>
            )}
          </PageSection>
          <PageSection title="Next milestones" headingLevel="h3">
            {upcoming.length ? (
              <Stack gap="compact">
                {upcoming.map((entry) => (
                  <EntityCard
                    key={entry.id}
                    size="sm"
                    headingLevel="h4"
                    navigation="card"
                    openLabel="View"
                    href={entry.href}
                    eyebrow={entry.kind === "badge" ? "Badge · not issued" : "Learning milestone"}
                    title={entry.title}
                    leading={
                      <ProductIcon
                        name={entry.kind === "badge" ? "evidence" : "class"}
                        size="emphasis"
                        className="text-primary"
                      />
                    }
                  >
                    <Typography as="p" variant="caption" tone="muted">
                      {entry.context}
                    </Typography>
                  </EntityCard>
                ))}
                {momentum.upcoming.length > upcoming.length && (
                  <Link href={momentum.learningHref}>View learning progress</Link>
                )}
              </Stack>
            ) : (
              <Surface tone="subtle" padding="standard">
                <Typography as="p" variant="body" tone="muted">
                  Your next milestones will appear as you progress through your learning.
                </Typography>
              </Surface>
            )}
          </PageSection>
        </Grid>
      </Stack>
    </DashboardPanel>
  );
}

export type LearnerDashboardPageProps = PageFrameOptions & {
  welcome?: { title: string; context: string };
  tasks?: readonly DashboardTask[];
  onTaskOpen?: (id: string) => void;
  tasksHref?: string;
  releasedGrades?: readonly DashboardPreviewItem[];
  community?: readonly DashboardPreviewItem[];
  contextRail?: ReactNode;
  agenda?: ReactNode;
  highlights?: ReactNode;
  /** Recommended learning follows enrolled classes, not the task/calendar rail. */
  discovery?: ReactNode;
  momentum?: LearnerMomentumProps;
  classes: readonly LearnerDashboardClass[];
  resume?: LearnerDashboardClass;
  overallProgress?: Progress & { status?: { label: string; tone: StatusTone } };
  upcoming?: readonly ScheduleEntry[];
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
  agenda,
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
  frameId = "home",
}: LearnerDashboardPageProps) {
  const titleId = useId();
  const featured = resume?.openAllowed ? resume : undefined;
  const otherClasses = featured ? classes.filter((item) => item.id !== featured.id) : classes;
  return (
    <PageFrame id={frameId} width="dashboard" aria-labelledby={titleId}>
      {announcement && <div className="mb-[var(--space-section)]">{announcement}</div>}
      <PageHeader
        titleId={titleId}
        appearance={welcome ? "dashboard" : "standard"}
        title={welcome?.title ?? "Your learning"}
        subtitle="Make progress at your pace. Find your next step and stay connected."
      />
      <QueryState {...pageQueryProps(loading, error, "Loading your learning…", "record", onRetry)}>
        <DashboardLayout
          quickActions={quickActions}
          featured={featured && <LearnerResumeHero item={featured} onOpen={onOpen} compact />}
          next={
            featured && (
              <DashboardPanel
                title="Up next"
                id="classes"
                action={momentum && <Link href={momentum.learningHref}>My learning</Link>}
              >
                <RecordList
                  presentation="plain"
                  empty={
                    <Typography as="p" variant="caption" tone="muted">
                      No other active classes.
                    </Typography>
                  }
                >
                  {otherClasses.slice(0, 3).map((item) => {
                    const destination = item.openAllowed ? (item.resumeHref ?? item.href) : undefined;
                    return (
                      <RecordRow
                        key={item.id}
                        title={item.next ?? item.title}
                        context={item.next ? item.title : undefined}
                        detail={item.scheduledDate ?? item.activityMeta ?? item.progress?.description}
                        leading={
                          <Avatar name={item.title} photoSrc={item.imageSrc} shape="square" fallbackIcon="class" />
                        }
                        {...recordTarget(destination, item.openAllowed ? () => onOpen(item.id) : undefined)}
                      />
                    );
                  })}
                </RecordList>
              </DashboardPanel>
            )
          }
          agenda={
            agenda ??
            (upcoming && (
              <DashboardPanel id="schedule" title="Your agenda">
                <AgendaList entries={upcoming} />
              </DashboardPanel>
            ))
          }
          tasks={
            !!tasks?.length && (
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
              {(!featured || (!momentum && otherClasses.length > 3)) && (
                <PageSection
                  title={featured ? "All other classes" : "My classes"}
                  id={featured ? undefined : "classes"}
                >
                  {otherClasses.length ? (
                    <CardCollection size="lg" mobilePaging="Active class cards">
                      {otherClasses.map((item) => (
                        <EnrolledClassCard
                          key={item.id}
                          item={item}
                          onOpen={onOpen}
                          openLabel={item.next && item.resumeHref ? undefined : "View class"}
                        />
                      ))}
                    </CardCollection>
                  ) : (
                    <EmptyState
                      kind="first-use"
                      title="No classes yet"
                      description="Confirmed enrollments will appear here."
                    />
                  )}
                </PageSection>
              )}
              {momentum && <LearningMomentum momentum={momentum} />}
              {discovery}
              {overallProgress && (
                <DashboardPanel title="Your progress" id="progress">
                  <Stack>
                    {overallProgress.description && (
                      <Typography as="p" variant="body">
                        {overallProgress.description}
                      </Typography>
                    )}
                    {Number.isFinite(overallProgress.value) &&
                      Number.isFinite(overallProgress.max) &&
                      overallProgress.max > 0 &&
                      overallProgress.value >= 0 &&
                      overallProgress.value <= overallProgress.max && (
                        <Typography as="p" variant="body" weight="strong">
                          {overallProgress.value} of {overallProgress.max} activities completed
                        </Typography>
                      )}
                    {overallProgress.status && (
                      <StatusBadge tone={overallProgress.status.tone}>{overallProgress.status.label}</StatusBadge>
                    )}
                  </Stack>
                </DashboardPanel>
              )}
            </Stack>
          }
          rail={contextRail}
        />
      </QueryState>
      {overlays}
    </PageFrame>
  );
}
