import { Link } from "../ui/link";
import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, SettingsList, Stack, Surface } from "../ui/layout";
import { ProductIcon } from "../ui/product-icon";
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
import { CredentialArtwork, type CredentialCardRecord } from "./credential-card";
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
  href?: string;
  /** Owner-supplied destination for the next activity, distinct from class details. */
  resumeHref?: string;
  organization?: string;
  instructors?: readonly string[];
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
    (badge) => badge.openAllowed && badge.kind === "digital_badge" &&
      (badge.status?.label === "Confirmed" || badge.status?.label === "Issued"),
  );
  const metrics = [
    ...(momentum.streak
      ? [{
          label: "Participation streak",
          value: momentum.streak.current + (momentum.streak.current === 1 ? " session" : " sessions"),
          detail: "Best recorded: " + momentum.streak.best + " · " + momentum.streak.context,
        }]
      : [{
          label: "Learning activities",
          value: momentum.completedActivities,
          detail: "Completed activities",
        }]),
    { label: "Badges earned", value: badges.length, detail: "Confirmed digital badges" },
    { label: "Classes completed", value: momentum.completedClasses, detail: "All required activities finished" },
  ];
  return (
    <DashboardPanel
      title="Learning momentum"
      action={<Link href={momentum.learningHref}>My Learning</Link>}
    >
      <Stack gap="relaxed">
        <Grid columns={3}>
          {metrics.map((metric) => (
            <Stack key={metric.label} gap="compact">
              <Typography as="p" variant="caption" tone="muted">{metric.label}</Typography>
              <Typography as="p" variant="metric">{metric.value}</Typography>
              <Typography as="p" variant="caption" tone="muted">{metric.detail}</Typography>
            </Stack>
          ))}
        </Grid>
        {badges.length > 0 && (
          <Stack>
            <Inline justify="between">
              <Typography as="h3" variant="subheading">Earned badges</Typography>
              <Link href={momentum.learningHref}>View all achievements</Link>
            </Inline>
            <Grid columns={3}>
              {badges.slice(0, 3).map((badge) => (
                <Surface key={badge.id} tone="subtle" padding="standard">
                  <Stack align="center" gap="compact">
                    <CredentialArtwork kind="digital_badge" motif={badge.motif} imageSrc={badge.artworkSrc} size="record" />
                    <Link variant="entity" href={badge.href}>{badge.title}</Link>
                    {badge.issuer && <Typography as="p" variant="caption" tone="muted">{badge.issuer}</Typography>}
                    <Typography as="p" variant="caption" tone="muted">{badge.period}</Typography>
                  </Stack>
                </Surface>
              ))}
            </Grid>
          </Stack>
        )}
        <Stack>
          <Typography as="h3" variant="subheading">Upcoming achievements</Typography>
          {momentum.upcoming.length ? (
            <SettingsList>
              {momentum.upcoming.slice(0, 4).map((entry) => (
                <Stack key={entry.id} gap="compact">
                  <Inline justify="between">
                    <Link variant="entity" href={entry.href}>{entry.title}</Link>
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
  releasedGrades?: readonly DashboardPreviewItem[];
  community?: readonly DashboardPreviewItem[];
  contextRail?: ReactNode;
  highlights?: ReactNode;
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

/** Featured current class. The owning route supplies all learning context and navigation. */
function LearnerResumeHero({ item, onOpen }: { item: LearnerDashboardClass; onOpen: (id: string) => void }) {
  const titleId = useId();
  const context = [item.organization, item.instructors?.join(", "), item.delivery].filter(Boolean).join(" · ");
  return (
    <section
      aria-labelledby={titleId}
      data-learner-resume-hero=""
      className="relative isolate min-w-0 overflow-hidden border border-editorial-border border-t-4 border-t-primary bg-editorial-surface p-5 sm:p-8"
    >
      <div className="flex min-w-0 flex-wrap items-stretch gap-6">
        <div className="flex min-w-0 flex-[2_1_20rem] flex-col gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
              <ProductIcon name="class" size="standard" />
              Continue your class
            </div>
            <Typography id={titleId} as="h2" variant="page">{item.title}</Typography>
            {context && <Typography as="p" variant="body" tone="muted">{context}</Typography>}
          </div>
          {item.next && (
            <div className="border-l-2 border-primary pl-4">
              <Typography as="p" variant="caption" tone="muted">Next activity</Typography>
              <Typography as="p" variant="subheading" className="mt-1">{item.next}</Typography>
            </div>
          )}
          {item.scheduledDate && (
            <Inline align="start" wrap={false}>
              <ProductIcon name="calendar" />
              <Typography as="p" variant="caption">Scheduled class: {item.scheduledDate}</Typography>
            </Inline>
          )}
          <Inline gap="standard">
            {item.resumeHref ? (
              <Button size="lg" asChild>
                <a href={item.resumeHref}>Continue learning <span aria-hidden="true">→</span></a>
              </Button>
            ) : (
              <Button size="lg" onClick={() => onOpen(item.id)}>Continue learning <span aria-hidden="true">→</span></Button>
            )}
            {item.href && <Link href={item.href} variant="standalone">View class details</Link>}
          </Inline>
        </div>
        {(item.progress || item.imageSrc) && (
          <div className="flex min-w-0 flex-[1_1_13rem] flex-col justify-center gap-4 border border-editorial-border bg-card p-4 sm:p-5">
            {item.imageSrc ? (
              <img src={item.imageSrc} alt="" className="h-24 w-full object-contain" />
            ) : (
              <div aria-hidden="true" className="flex size-12 items-center justify-center border border-editorial-border bg-editorial-surface text-primary">
                <ProductIcon name="class" size="prominent" />
              </div>
            )}
            {item.progress && (
              <Stack gap="compact">
                <Typography as="h3" variant="subheading">Your progress</Typography>
                <DashboardProgress label={item.title + " progress"} {...item.progress} showLabel={false} />
              </Stack>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Learner home uses only caller-confirmed class, resume and progress projections. */
export function LearnerDashboardPage({
  welcome,
  tasks,
  onTaskOpen,
  releasedGrades,
  community,
  contextRail,
  highlights,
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
          primary={
            <Stack gap="relaxed">
              {resume?.openAllowed && <LearnerResumeHero item={resume} onOpen={onOpen} />}
              {momentum && <LearningMomentum momentum={momentum} />}
              {tasks && <DashboardTaskQueue title="Your next steps" items={tasks} onOpen={onTaskOpen} />}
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
                              {item.openAllowed && item.href ? (
                                <Link variant="entity" href={item.href}>
                                  {item.title}
                                </Link>
                              ) : (
                                item.title
                              )}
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
            <>
              {contextRail}
              {upcoming && (
                <DashboardPanel id="schedule" title="Coming up">
                  <DashboardTimeline entries={upcoming} />
                </DashboardPanel>
              )}
            </>
          }
        />
      </QueryState>
      {overlays}
    </PageFrame>
  );
}
