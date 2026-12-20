import { Grid, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { EvidencePeriodControls } from "./evidence-period-controls";
import { Notice } from "./notice";
import type { QueryViewState } from "./query-state";
import { ReportChart } from "./report-chart";
import type { ReportMeasureContext } from "./report-measure-context";
import { MetricCard } from "./stat-card";
import { Panel } from "./workspace-panel";

export type PersonalPeriodCounts = {
  /** Class sessions and community events; personal appointments are omitted. */
  total: number;
  learning: number;
  events: number;
  personal: number;
};

export type PersonalPeriodEntry = {
  id: string;
  title: string;
  /** Absent for a person's own appointment. */
  organization?: string;
  organizationHref?: string;
  /** Calendar source label, such as "Class session". */
  type: string;
  state: string;
  /** Already formatted in the viewer's local time. */
  starts: string;
};

export type PersonalPeriodSummaryPageProps = {
  periodLabel: string;
  previousPeriodLabel: string;
  /** The viewer's time zone name. */
  timezone: string;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  compare: boolean;
  onCompareChange: (compare: boolean) => void;
  calendar: QueryViewState;
  /** Rereads the calendar; used by retry and Refresh. */
  onRefresh: () => void;
  /** Present once the calendar read has succeeded. */
  summary?: {
    /** Null when the read is incomplete or contains duplicate records. */
    counts: PersonalPeriodCounts | null;
    /** Previous month counts while comparing; null when that read is unavailable. */
    prior?: PersonalPeriodCounts | null;
    /** Calendar occurrence measure; the class, community and personal cards reuse it with their own definitions. */
    measure: ReportMeasureContext;
  };
  /** Ordered by start. */
  entries: readonly PersonalPeriodEntry[];
  calendarHref: string;
};

/** The viewer's own calendar occurrences for one month, with optional previous-month comparison.
 * A report section rendered inside the owning report page. */
export function PersonalPeriodSummaryPage({
  periodLabel,
  previousPeriodLabel,
  timezone,
  onPreviousMonth,
  onNextMonth,
  compare,
  onCompareChange,
  calendar,
  onRefresh,
  summary,
  entries,
  calendarHref,
}: PersonalPeriodSummaryPageProps) {
  const current = summary?.counts ?? null;
  const prior = compare ? (summary?.prior ?? null) : null;
  const measure = summary?.measure;
  return (
    <Panel title="Personal calendar period report">
      <Stack>
        <EvidencePeriodControls
          label="Reporting month"
          periodLabel={periodLabel}
          onPrevious={onPreviousMonth}
          onNext={onNextMonth}
          compare={compare}
          onCompareChange={onCompareChange}
          onRefresh={onRefresh}
        />
        <Typography as="p">
          Calendar month in {timezone}. Entries overlapping a boundary can appear in both months. These are current
          schedule records, not proof of attendance or learning hours.
        </Typography>
        {summary && !current && (
          <Notice tone="attention">
            The source read is incomplete or contains duplicate records. Period counts are unavailable.
          </Notice>
        )}
        {current && current.personal > 0 && (
          <Notice tone="info">
            Personal appointments are listed in the evidence table and omitted from the class and community counts.
          </Notice>
        )}
        {summary && compare && !prior && (
          <Notice tone="attention">
            Prior-month comparison is unavailable. Current-month evidence remains independent of the comparison.
          </Notice>
        )}
        {summary && measure && (
          <>
            <Grid columns={4}>
              <MetricCard
                label="Calendar occurrences"
                value={current?.total ?? "Unavailable"}
                measureContext={measure}
                {...(current && prior
                  ? {
                      comparison: {
                        current: current.total,
                        prior: prior.total,
                        basis: previousPeriodLabel,
                        format: "count" as const,
                      },
                    }
                  : {})}
              />
              <MetricCard
                label="Class sessions"
                value={current?.learning ?? "Unavailable"}
                measureContext={{
                  ...measure,
                  id: "personal-calendar.class-sessions",
                  definition: "Calendar occurrences classified as Class sessions.",
                }}
              />
              <MetricCard
                label="Community events"
                value={current?.events ?? "Unavailable"}
                measureContext={{
                  ...measure,
                  id: "personal-calendar.community-events",
                  definition:
                    "Calendar occurrences classified as community events. Personal appointments are excluded.",
                }}
              />
              <MetricCard
                label="Personal appointments"
                value={current?.personal ?? "Unavailable"}
                measureContext={{
                  ...measure,
                  id: "personal-calendar.personal-appointments",
                  definition:
                    "Owner-calendar appointments where the actor is a participant. Omitted from the class and community counts.",
                }}
              />
            </Grid>
            {compare && (
              <ReportChart
                spec={{
                  kind: "comparison",
                  title: "Calendar occurrences by month",
                  description: "Independent current schedule projections; months can overlap in event membership.",
                  valueLabel: "Occurrences",
                  format: "count",
                  points: [
                    { id: "prior", label: previousPeriodLabel, value: prior?.total ?? null },
                    { id: "current", label: periodLabel, value: current?.total ?? null },
                  ],
                }}
                measureContext={measure}
              />
            )}
          </>
        )}
        <DirectoryTable
          label="Calendar occurrence evidence"
          caption="Events overlapping the selected month; source timestamps shown in local time."
          rows={entries}
          rowKey={(row) => row.id}
          columns={[
            { id: "title", title: "Event", render: (row) => row.title },
            {
              id: "organization",
              title: "Organization",
              render: (row) =>
                row.organizationHref ? (
                  <Link href={row.organizationHref}>{row.organization}</Link>
                ) : (
                  (row.organization ?? "None")
                ),
            },
            { id: "source", title: "Type", render: (row) => row.type },
            { id: "state", title: "State", render: (row) => row.state },
            { id: "start", title: "Starts", render: (row) => row.starts },
          ]}
          state={calendar}
          onRetry={onRefresh}
          empty={<EmptyState title="No records returned" />}
        />
        <div>
          <Link href={calendarHref}>Open personal calendar</Link>
        </div>
      </Stack>
    </Panel>
  );
}
