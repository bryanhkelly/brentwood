import { useId, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { SegmentedControl } from "../ui/segmented-control";
import { Typography } from "../ui/typography";
import { ContentTabs, type ContentTab } from "./content-tabs";
import { PageSection } from "./page-section";
import { EmptyState } from "./empty-state";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState } from "./query-state";
import { StatusBadge, type StatusTone } from "./workspace-panel";
import { EnrolledClassCard, learningStatusCategory } from "./enrolled-class-card";
import { Notice } from "./notice";
import { CardCollection } from "./record-layout";
import { OperationalMetricCard } from "./metric-card-layout";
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
  status: { label: string; tone: StatusTone; category?: "active" | "completed" | "other" };
  progress?: { value: number; max: number; description?: string };
  openAllowed: boolean;
  href?: string;
  relatedActions?: ReactNode;
  /** The class card's open command in the class list, such as "Continue learning"; defaults to "Open class". */
  openLabel?: string;
} & Pick<LearnerDashboardClass, "next" | "resumeHref" | "instructors" | "instructorProfiles" | "scheduledDate">;

/** The one thing to do next. The caller decides which comes first and opens the exact place it is done. */
export type MyLearningNextTask = {
  title: string;
  /** What it is, where it belongs and when it is due, such as "Quiz · Biology · Due today at 5:00 PM". */
  detail?: string;
  status?: { label: string; tone: StatusTone };
  action: { label: string; href: string };
};

export type MyLearningPageProps = PageFrameOptions & {
  classes: readonly MyLearningClass[];
  /** The next task, shown before everything else. */
  nextTask?: MyLearningNextTask;
  /** Counts for every class of the learner. Without them the page counts the classes it was given. */
  totals?: { classes: number; active: number; completed: number };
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
  nextTask,
  totals,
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
  frameId = "main-content",
}: MyLearningPageProps) {
  const titleId = useId();
  const [localSection, setLocalSection] = useState("overview");
  const requestedSection = section ?? localSection;
  const selected = ["overview", "classes", ...(sections ?? []).map((tab) => tab.id)].includes(requestedSection)
    ? requestedSection
    : "overview";
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const completed = classes.filter((item) => learningStatusCategory(item.status) === "completed");
  const active = classes.filter((item) => learningStatusCategory(item.status) === "active");
  const visible = filter === "all" ? classes : filter === "active" ? active : completed;
  const featured =
    resume?.openAllowed && resume.next && active.some((item) => item.id === resume.id && item.openAllowed)
      ? resume
      : undefined;
  const otherActive = active.filter((item) => item.id !== featured?.id && item.openAllowed && item.next);
  const collection = (
    <Stack gap="relaxed">
      <SegmentedControl
        label="Class status"
        hideLabel
        value={filter}
        options={[
          { value: "all", label: "All classes" },
          { value: "active", label: "In progress" },
          { value: "completed", label: "Completed" },
        ]}
        onValueChange={(value) => {
          if (value === "all" || value === "active" || value === "completed") setFilter(value);
        }}
      />
      <QueryState
        state={
          loading
            ? { kind: "loading", message: "Loading your classes…", skeleton: "list" }
            : error
              ? { kind: "error", message: error }
              : {
                  kind: "ready",
                  isEmpty: !partial && visible.length === 0,
                  retained: partial
                    ? {
                        kind: "partial",
                        detail: "Additional classes are available. Refine your workspace or load more.",
                      }
                    : undefined,
                }
        }
        onRetry={onRetry}
        empty={
          <EmptyState
            kind="matches"
            title="No matching classes"
            description="Confirmed enrollments will appear here."
          />
        }
      >
        <CardCollection size="lg">
          {visible.map((item) => (
            <EnrolledClassCard
              key={item.id}
              item={item}
              onOpen={onOpen}
              presentation="history"
              headingLevel="h2"
              openLabel={item.openLabel}
            />
          ))}
        </CardCollection>
      </QueryState>
    </Stack>
  );
  const summary = (
    <Stack gap="relaxed">
      {nextTask && <NextTask task={nextTask} />}
      {!loading && !error && (
        <>
          {featured && <LearnerResumeHero item={featured} onOpen={onOpen} />}
          <h2 className="sr-only">Learning progress and achievements</h2>
          {partial && !totals && (
            <Notice tone="attention">Counts are for the classes shown, not your full record.</Notice>
          )}
          {/* Three short counts share one row at every width, so the work below stays in view on a phone. */}
          <div
            role="group"
            aria-label="Learning progress"
            className="grid grid-cols-3 gap-[var(--space-compact)] sm:gap-[var(--space-standard)]"
          >
            {[
              {
                label: partial && !totals ? "Classes shown" : "Total classes",
                value: totals?.classes ?? classes.length,
              },
              { label: "In progress", value: totals?.active ?? active.length },
              { label: "Completed", value: totals?.completed ?? completed.length },
            ].map((metric) => (
              <OperationalMetricCard key={metric.label} label={metric.label} value={metric.value} emphasis="compact" />
            ))}
          </div>
        </>
      )}
      {overview}
      {!loading && !error && sections && otherActive.length > 0 && (
        <PageSection title="Other classes in progress">
          <CardCollection size="lg" mobilePaging="Classes in progress cards">
            {otherActive.map((item) => (
              <EnrolledClassCard key={item.id} item={item} onOpen={onOpen} />
            ))}
          </CardCollection>
        </PageSection>
      )}
      {!loading && !error && achievements}
    </Stack>
  );
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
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
      <Stack gap="relaxed" className="mt-[var(--space-section)]">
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

function NextTask({ task }: { task: MyLearningNextTask }) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="min-w-0 border border-border bg-card p-[var(--space-standard)] sm:p-[var(--space-relaxed)]"
    >
      <Inline justify="between" gap="standard">
        <Stack gap="compact" className="min-w-0">
          <Inline>
            <Typography as="p" variant="label" weight="strong">
              Next
            </Typography>
            {task.status && <StatusBadge tone={task.status.tone}>{task.status.label}</StatusBadge>}
          </Inline>
          <Typography id={titleId} as="h2" variant="section">
            {task.title}
          </Typography>
          {task.detail && (
            <Typography as="p" tone="muted">
              {task.detail}
            </Typography>
          )}
        </Stack>
        <Button asChild>
          <a href={task.action.href}>{task.action.label}</a>
        </Button>
      </Inline>
    </section>
  );
}
