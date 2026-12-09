import { useId, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ContentTabs, type ContentTab } from "./content-tabs";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import type { StatusTone } from "./workspace-panel";
import { EnrolledClassCard } from "./enrolled-class-card";
import { CardCollection } from "./record-layout";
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
  /** Optional owner-controlled section for shareable navigation and history. */
  section?: string;
  onSectionChange?: (section: string) => void;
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
  section,
  onSectionChange,
  learnerName,
  onRetry,
  onOpen,
}: MyLearningPageProps) {
  const titleId = useId();
  const [localSection, setLocalSection] = useState("overview");
  const requestedSection = section ?? localSection;
  const selected = ["overview", "classes", ...(sections ?? []).map((tab) => tab.id)].includes(requestedSection)
    ? requestedSection
    : "overview";
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const completed = classes.filter((item) => item.status.label === "Completed");
  const active = classes.filter((item) => item.status.label === "In progress");
  const visible = filter === "all" ? classes : filter === "active" ? active : completed;
  const featured =
    resume?.openAllowed && resume.next && active.some((item) => item.id === resume.id && item.openAllowed)
      ? resume
      : undefined;
  const otherActive = active.filter((item) => item.id !== featured?.id && item.openAllowed && item.next);
  const collection = (
    <Stack gap="relaxed">
      <Inline>
        {(["all", "active", "completed"] as const).map((value) => (
          <Button
            key={value}
            variant={filter === value ? "selection-chip-selected" : "selection-chip"}
            size="chip-standard"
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
        <CardCollection size="lg">
          {visible.map((item) => (
            <EnrolledClassCard key={item.id} item={item} onOpen={onOpen} presentation="history" headingLevel="h2" />
          ))}
        </CardCollection>
      </QueryState>
    </Stack>
  );
  const summary = (
    <Stack gap="relaxed">
      {!loading && !error && featured && <LearnerResumeHero item={featured} onOpen={onOpen} />}
      {!loading && !error && sections && otherActive.length > 0 && (
        <Stack gap="standard">
          <Typography as="h2" variant="section">
            Other classes in progress
          </Typography>
          <CardCollection size="lg" mobilePaging="Classes in progress cards">
            {otherActive.map((item) => (
              <EnrolledClassCard key={item.id} item={item} onOpen={onOpen} />
            ))}
          </CardCollection>
        </Stack>
      )}
      {!loading && !error && (
        <>
          <h2 className="sr-only">Learning progress and achievements</h2>
          <Grid columns={3}>
            {[
              { label: "Total classes", value: classes.length },
              { label: "In progress", value: active.length },
              { label: "Completed", value: completed.length },
            ].map((metric) => (
              <Surface key={metric.label} tone="panel" padding="standard">
                <Stack gap="compact">
                  <Typography as="p" variant="metric">
                    {metric.value}
                  </Typography>
                  <Typography as="p" tone="muted">
                    {metric.label}
                  </Typography>
                </Stack>
              </Surface>
            ))}
          </Grid>
          {achievements}
        </>
      )}
      {overview}
    </Stack>
  );
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="My Learning"
        subtitle={
          learnerName
            ? `${learnerName} · Your learning journey, progress and accomplishments.`
            : "Your learning journey, progress and accomplishments."
        }
        actions={actions}
      />
      <Stack gap="relaxed" className="mt-3 sm:mt-6">
        {relatedNavigation}
        {sections && !loading && !error ? (
          <ContentTabs
            label="My Learning sections"
            selected={selected}
            onChange={onSectionChange ?? setLocalSection}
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
