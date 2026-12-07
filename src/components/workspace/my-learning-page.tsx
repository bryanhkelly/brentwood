import { useId, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ContentTabs, type ContentTab } from "./content-tabs";
import { DashboardProgress } from "./dashboard-widgets";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";
import { EntityCard, RecordAttribution } from "./record-layout";
import { LearnerResumeHero } from "./learner-resume-hero";
import type { LearnerDashboardClass } from "./learner-dashboard-page";

export type MyLearningClass = {
  id: string;
  title: string;
  description?: string;
  organization?: string;
  organizationHref?: string;
  organizationImageSrc?: string;
  imageSrc?: string;
  participation?: string;
  dates: string;
  delivery: string;
  status: { label: string; tone: StatusTone };
  progress?: { value: number; max: number; description?: string };
  openAllowed: boolean;
  href?: string;
  relatedActions?: ReactNode;
} & Pick<LearnerDashboardClass, "next" | "resumeHref" | "instructors" | "instructorProfiles" | "scheduledDate">;

export type MyLearningPageProps = {
  classes: readonly MyLearningClass[];
  resume?: Omit<LearnerDashboardClass, "description">;
  loading?: boolean;
  error?: string;
  partial?: boolean;
  actions?: ReactNode;
  relatedNavigation?: ReactNode;
  overview?: ReactNode;
  achievements?: ReactNode;
  sections?: readonly ContentTab[];
  learnerName?: string;
  onRetry?: () => void;
  onOpen: (id: string) => void;
};

/** One learner placement list for credit and noncredit. Progress is optional and owner-reported. */
export function MyLearningPage({
  classes,
  resume,
  loading,
  error,
  partial,
  actions,
  relatedNavigation,
  overview,
  achievements,
  sections,
  learnerName,
  onRetry,
  onOpen,
}: MyLearningPageProps) {
  const titleId = useId();
  const [selected, setSelected] = useState("overview");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const completed = classes.filter((item) => item.status.label === "Completed");
  const active = classes.filter((item) => item.status.label === "In progress");
  const visible = filter === "all" ? classes : filter === "active" ? active : completed;
  const featured = resume?.openAllowed && resume.next && active.some((item) => item.id === resume.id && item.openAllowed) ? resume : undefined;
  const otherActive = active.filter((item) => item.id !== featured?.id && item.openAllowed && item.next);
  const collection = (
    <Stack gap="relaxed">
      <Inline>
        {(["all", "active", "completed"] as const).map((value) => (
          <Button
            key={value}
            variant={filter === value ? undefined : "outline"}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {value === "all" ? "All classes" : value === "active" ? "In progress" : "Completed"}
          </Button>
        ))}
      </Inline>
      <QueryState
        loading={loading && "Loading your classes…"}
        error={error}
        onRetry={onRetry}
        isEmpty={visible.length === 0}
        empty={<EmptyState title="No matching classes" description="Confirmed enrollments will appear here." />}
      >
        {partial && (
          <Notice tone="attention">Additional classes are available. Refine your workspace or load more.</Notice>
        )}
        <Grid columns={3}>
          {visible.map((item) => (
            <EntityCard
              key={item.id}
              presentation="rich"
              headingLevel="h2"
              title={item.title}
              href={item.openAllowed ? item.href : undefined}
              leading={<Avatar name={item.title} photoSrc={item.imageSrc} shape="square" fallbackIcon="class" />}
              subtitle={item.organization && <RecordAttribution name={item.organization} href={item.organizationHref} imageSrc={item.organizationImageSrc} />}
              status={<StatusBadge tone={item.status.tone}>{item.status.label}</StatusBadge>}
              meta={item.delivery + " · " + item.dates}
              actions={item.openAllowed || item.relatedActions ? (
                <>
                  {item.openAllowed && <Button onClick={() => onOpen(item.id)}>Open class<span className="sr-only"> {item.title}</span></Button>}
                  {item.relatedActions}
                </>
              ) : undefined}
            >
              <Stack gap="compact">
                {item.participation && <Typography as="p" variant="caption">{item.participation}</Typography>}
                {item.description && <Typography as="p">{item.description}</Typography>}
                {item.progress && <DashboardProgress label={item.title + " progress"} {...item.progress} />}
              </Stack>
            </EntityCard>
          ))}
        </Grid>
      </QueryState>
    </Stack>
  );
  const summary = (
    <Stack gap="relaxed">
      {!loading && !error && featured && <LearnerResumeHero item={featured} onOpen={onOpen} />}
      {!loading && !error && sections && otherActive.length > 0 && (
        <Stack gap="standard">
          <Typography as="h2" variant="section">Other classes in progress</Typography>
          <Grid columns={3}>
            {otherActive.map((item) => (
              <EntityCard
                key={item.id}
                presentation="rich"
                navigation={item.resumeHref || item.href ? "card" : undefined}
                title={item.title}
                href={item.resumeHref ?? item.href}
                openLabel="Continue"
                leading={<Avatar name={item.title} photoSrc={item.imageSrc} shape="square" fallbackIcon="class" />}
                subtitle={item.organization}
                meta={[item.delivery, item.scheduledDate].filter(Boolean).join(" · ")}
                actions={!item.resumeHref && !item.href ? <Button onClick={() => onOpen(item.id)}>Continue learning</Button> : undefined}
              >
                <Stack gap="standard">
                  {!!item.instructors?.length && <Typography as="p" variant="caption" tone="muted">{item.instructors.join(", ")}</Typography>}
                  <Stack gap="compact">
                    <Typography as="p" variant="caption" tone="muted">Next activity</Typography>
                    <Typography as="p" variant="subheading">{item.next}</Typography>
                  </Stack>
                  {item.progress && <DashboardProgress label={item.title + " progress"} {...item.progress} showLabel={false} />}
                </Stack>
              </EntityCard>
            ))}
          </Grid>
        </Stack>
      )}
      {!loading && !error && (
        <Grid columns={3}>
          {[
            { label: "Total classes", value: classes.length },
            { label: "In progress", value: active.length },
            { label: "Completed", value: completed.length },
          ].map((metric) => (
            <Surface key={metric.label} tone="panel" padding="relaxed">
              <Stack>
                <Typography as="h2" variant="subheading">
                  {metric.value}
                </Typography>
                <Typography as="p" tone="muted">
                  {metric.label}
                </Typography>
              </Stack>
            </Surface>
          ))}
        </Grid>
      )}
      {!loading && !error && achievements}
      {overview}
    </Stack>
  );
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        eyebrow="Learning"
        title="My Learning"
        subtitle={
          learnerName
            ? `${learnerName} · Your learning journey, progress and accomplishments.`
            : "Your learning journey, progress and accomplishments."
        }
        actions={actions}
      />
      <Stack gap="relaxed" className="mt-6">
        {relatedNavigation}
        {sections && !loading && !error ? (
          <ContentTabs
            label="My Learning sections"
            selected={selected}
            onChange={setSelected}
            tabs={[
              { id: "overview", label: "Overview", content: summary },
              { id: "classes", label: "Classes", content: collection },
              ...sections,
            ]}
          />
        ) : (
          <>
            {summary}
            {collection}
          </>
        )}
      </Stack>
    </PageFrame>
  );
}
