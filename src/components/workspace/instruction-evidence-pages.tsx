import { useState } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { EvidencePeriodControls } from "./evidence-period-controls";
import { Notice } from "./notice";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { ReportChart } from "./report-chart";
import type { ReportChartPoint } from "./report-chart-data";
import type { ReportMeasureContext } from "./report-measure-context";
import { MetricCard } from "./stat-card";
import { Panel } from "./workspace-panel";

/** Focus on one chart category, remembered only for the scope it was chosen in. */
function useScopedFocus(scope: string, points: readonly ReportChartPoint[] | undefined) {
  const [focus, setFocus] = useState<{ scope: string; id: string | null }>({ scope, id: null });
  const selected = focus.scope === scope && points?.some((point) => point.id === focus.id) ? focus.id : null;
  return [selected, (id: string | null) => setFocus({ scope, id })] as const;
}

// Instructor submission review

export type InstructorReviewClass = {
  id: string;
  title: string;
  /** Destination that selects this Class for review. */
  href: string;
  selected: boolean;
};

export type InstructorSubmissionRow = {
  id: string;
  learner: string;
  state: string;
  /** Evaluation head classification; matches a summary point id. */
  stage: string;
  revision: string | number;
  /** Release time already formatted, or "Not recorded". */
  released: string;
};

export type InstructorSubmissionReview = {
  classId: string;
  submissions: QueryViewState;
  /** Rereads the Class's submissions; used by retry and Refresh. */
  onRefresh: () => void;
  /** Present when a complete, unique read supports counts. */
  summary?: { total: number; points: readonly ReportChartPoint[]; measure: ReportMeasureContext };
  /** The read finished but coverage is incomplete or inconsistent. */
  summaryUnavailable?: boolean;
  rows: readonly InstructorSubmissionRow[];
  assignmentsHref: string;
};

export type InstructorReviewPageProps = {
  classes: QueryViewState;
  classItems: readonly InstructorReviewClass[];
  onRetryClasses?: () => void;
  /** Additional Classes may exist or the collection changed during read. */
  classesIncomplete?: boolean;
  /** A Class was requested that is not in the returned authorized list. */
  requestedClassUnavailable?: boolean;
  /** The selected Class's submission evidence. */
  review?: InstructorSubmissionReview;
};

function SubmissionReview({ review }: { review: InstructorSubmissionReview }) {
  const { summary } = review;
  const [selected, setSelected] = useScopedFocus(review.classId, summary?.points);
  return (
    <Panel title="Submission review and release evidence">
      <Stack>
        <Typography as="p">
          Review current evaluation heads for this Class. These are submissions, not all assignment recipients. An
          unreleased head does not prove that a learner has never received a grade.
        </Typography>
        {review.summaryUnavailable && !summary && (
          <Notice tone="attention">
            Source coverage is incomplete or inconsistent. Summary counts are unavailable; returned evidence remains
            visible.
          </Notice>
        )}
        {summary && (
          <>
            <MetricCard label="Submission records" value={summary.total} measureContext={summary.measure} />
            <ReportChart
              spec={{
                kind: "comparison",
                title: "Evaluation review stages",
                description: "Mutually exclusive current evaluation head classifications.",
                valueLabel: "Submissions",
                format: "count",
                points: summary.points,
              }}
              measureContext={summary.measure}
              interaction={{ selectedId: selected, onSelectionChange: setSelected }}
            />
          </>
        )}
        <DirectoryTable
          label="Submission review evidence"
          caption="Current submission and evaluation revision evidence; no learner ranking."
          rows={review.rows.filter((row) => !selected || row.stage === selected)}
          rowKey={(row) => row.id}
          columns={[
            { id: "learner", title: "Learner", render: (row) => row.learner },
            { id: "state", title: "Submission state", render: (row) => row.state },
            { id: "stage", title: "Evaluation head", render: (row) => row.stage },
            { id: "revision", title: "Submission revision", render: (row) => row.revision },
            { id: "release", title: "Head released", render: (row) => row.released },
          ]}
          state={review.submissions}
          onRetry={review.onRefresh}
          empty={<EmptyState title="No matching submission records" />}
        />
        <Inline>
          <Button type="button" variant="outline" onClick={review.onRefresh}>
            Refresh
          </Button>
          <Link href={review.assignmentsHref}>Open assignment review workspace</Link>
        </Inline>
      </Stack>
    </Panel>
  );
}

/** Instructor review of current submission evaluation heads for one assigned Class.
 * A report section rendered inside the owning report page. */
export function InstructorReviewPage({
  classes,
  classItems,
  onRetryClasses,
  classesIncomplete,
  requestedClassUnavailable,
  review,
}: InstructorReviewPageProps) {
  return (
    <>
      <Panel title="Select an assigned teaching Class">
        <Stack>
          <QueryState
            state={classes.kind === "ready" ? { ...classes, isEmpty: classItems.length === 0 } : classes}
            onRetry={onRetryClasses}
            empty={<EmptyState title="No assigned Classes" />}
          >
            <RecordList label="Assigned teaching Classes" presentation="plain">
              {classItems.map((item) => (
                <RecordRow
                  key={item.id}
                  title={item.title}
                  href={item.href}
                  detail={item.selected ? "Selected" : undefined}
                />
              ))}
            </RecordList>
          </QueryState>
          {classesIncomplete && (
            <Notice tone="attention">Additional Classes may exist or the collection changed during read.</Notice>
          )}
        </Stack>
      </Panel>
      {review ? (
        <SubmissionReview key={review.classId} review={review} />
      ) : requestedClassUnavailable ? (
        <Notice tone="info">The requested Class is not in the returned authorized teaching list.</Notice>
      ) : null}
    </>
  );
}

// Facilitator period summary

export type FacilitatorSessionEvidenceRow = {
  id: string;
  title: string;
  href: string;
  state: string;
  /** Already formatted for the viewer. */
  scheduledStart: string;
  /** Actual timestamp classification; matches a summary point id. */
  evidence: string;
};

export type FacilitatorPeriodSummary = {
  total: number;
  points: readonly ReportChartPoint[];
  /** Assigned session occurrence measure; the timestamp chart reuses it with its own definition. */
  measure: ReportMeasureContext;
  /** Present while the previous-month comparison is on. */
  prior?: { label: string; total: number; points: readonly ReportChartPoint[] };
};

export type ClassroomEvidenceDraft = { start: string; site: string };

export type ClassroomEvidenceRunRow = {
  id: string;
  title: string;
  href: string;
  scheduledStart: string;
  releases: number | string;
  closed: number | string;
  responses: number | string;
  coverage: string;
};

/** The outcome of the last requested classroom evidence period. */
export type ClassroomEvidenceOutcome =
  | { kind: "incomplete" }
  | { kind: "inconsistent" }
  | { kind: "too-many" }
  | {
      kind: "evidence";
      /** Period bounds already formatted; the end is exclusive. */
      periodStart: string;
      periodEnd: string;
      /** Formatted read time and coverage once run evidence has been read. */
      coverage?: { readAt: string; readable: number; total: number };
      runs: QueryViewState;
      rows: readonly ClassroomEvidenceRunRow[];
      onRefresh: () => void;
    };

export type ClassroomEvidenceProps = {
  draft: ClassroomEvidenceDraft;
  onDraftChange: (draft: ClassroomEvidenceDraft) => void;
  siteOptions: readonly { value: string; label: string }[];
  /** The assigned session collection is complete and the start date is valid. */
  canLoad: boolean;
  onLoad: () => void;
  outcome?: ClassroomEvidenceOutcome;
};

export type FacilitatorPeriodSummaryPageProps = {
  periodLabel: string;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  compare: boolean;
  onCompareChange: (compare: boolean) => void;
  sessions: QueryViewState;
  /** Rereads assigned sessions; used by retry and Refresh. */
  onRefresh: () => void;
  /** Present when the read supports period counts. */
  summary?: FacilitatorPeriodSummary;
  /** The read finished but is incomplete or inconsistent. */
  summaryUnavailable?: boolean;
  /** Sessions in the selected month. */
  rows: readonly FacilitatorSessionEvidenceRow[];
  sourceReportHref: string;
  /** Shown once assigned sessions have been read. */
  classroomEvidence?: ClassroomEvidenceProps;
};

function ClassroomEvidence({ draft, onDraftChange, siteOptions, canLoad, onLoad, outcome }: ClassroomEvidenceProps) {
  return (
    <Panel
      title="Four-week Classroom Connect evidence"
      description="Assigned sessions, released activities and recorded participant responses in an authorized workspace."
    >
      <Stack>
        <Typography as="p">
          Choose a local start date. The period covers 28 calendar days, using scheduled session start. Responses are
          formative evidence, not attendance, completion, unique learners across sessions or grades.
        </Typography>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (canLoad) onLoad();
          }}
        >
          <Stack>
            <Field label="Period start" required>
              <Input
                type="date"
                required
                value={draft.start}
                onChange={(event) => onDraftChange({ ...draft, start: event.target.value })}
              />
            </Field>
            <Field label="Site">
              <Select value={draft.site} onChange={(event) => onDraftChange({ ...draft, site: event.target.value })}>
                <option value="">All assigned sites and unassigned locations</option>
                {siteOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
            <div>
              <Button type="submit" disabled={!canLoad}>
                Load classroom evidence
              </Button>
            </div>
          </Stack>
        </form>
        {outcome?.kind === "incomplete" ? (
          <Notice tone="attention">The assigned session collection is incomplete. Evidence counts are withheld.</Notice>
        ) : outcome?.kind === "inconsistent" ? (
          <Notice tone="attention">The selected period or session collection is inconsistent.</Notice>
        ) : outcome?.kind === "too-many" ? (
          <Notice tone="attention">
            More than 100 sessions match. Select a specific site; no partial totals will be presented.
          </Notice>
        ) : outcome?.kind === "evidence" ? (
          <>
            <Typography as="p">
              Period: {outcome.periodStart} to {outcome.periodEnd} (exclusive).
            </Typography>
            {outcome.coverage && (
              <Typography as="p">
                Read at {outcome.coverage.readAt}. {outcome.coverage.readable} of {outcome.coverage.total} assigned
                occurrences have readable run evidence.
              </Typography>
            )}
            <Notice tone="info">
              The classroom source returns at most 50 releases per run. Counts are withheld at that limit or when source
              validation fails. Response counts include assisted and direct responses; historical device counts and
              unique learners are not available in this projection.
            </Notice>
            <DirectoryTable
              label="Classroom Connect session evidence"
              caption="One row per assigned session occurrence; no cross-session learner totals."
              rows={outcome.rows}
              rowKey={(row) => row.id}
              columns={[
                { id: "session", title: "Session", render: (row) => <Link href={row.href}>{row.title}</Link> },
                { id: "date", title: "Scheduled start", render: (row) => row.scheduledStart },
                { id: "releases", title: "Released activities", render: (row) => row.releases },
                { id: "closed", title: "Closed activities", render: (row) => row.closed },
                { id: "responses", title: "Participant-activity responses", render: (row) => row.responses },
                { id: "coverage", title: "Coverage", render: (row) => row.coverage },
              ]}
              state={outcome.runs}
              empty={<EmptyState title="No matching assigned sessions" />}
              onRetry={outcome.onRefresh}
            />
            <div>
              <Button type="button" variant="outline" onClick={outcome.onRefresh}>
                Refresh classroom evidence
              </Button>
            </div>
          </>
        ) : null}
      </Stack>
    </Panel>
  );
}

/** A facilitator's monthly assigned-session evidence and four-week classroom evidence.
 * A report section rendered inside the owning report page. */
export function FacilitatorPeriodSummaryPage({
  periodLabel,
  onPreviousMonth,
  onNextMonth,
  compare,
  onCompareChange,
  sessions,
  onRefresh,
  summary,
  summaryUnavailable,
  rows,
  sourceReportHref,
  classroomEvidence,
}: FacilitatorPeriodSummaryPageProps) {
  const [selected, setSelected] = useScopedFocus(periodLabel, summary?.points);
  const prior = compare ? summary?.prior : undefined;
  return (
    <>
      <Panel title="My monthly facilitated session evidence">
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
            Month membership uses scheduled start, not actual delivery time. Actual timestamp presence is evidence only,
            not proof of attendance, completion, or individual facilitator working hours.
          </Typography>
          {summaryUnavailable && !summary && (
            <Notice tone="attention">
              The assigned-session read is incomplete or inconsistent. Period analysis is unavailable.
            </Notice>
          )}
          {summary && (
            <>
              <MetricCard
                label="Assigned session occurrences"
                value={summary.total}
                measureContext={summary.measure}
                {...(prior
                  ? {
                      comparison: {
                        current: summary.total,
                        prior: prior.total,
                        basis: prior.label,
                        format: "count" as const,
                      },
                    }
                  : {})}
              />
              <ReportChart
                spec={{
                  kind: "comparison",
                  title: "Actual timestamp evidence",
                  description: "Assigned occurrences classified by recorded actual start and end.",
                  valueLabel: "Sessions",
                  format: "count",
                  points: summary.points,
                  ...(prior ? { comparisonSeries: [{ id: "prior", label: prior.label, points: prior.points }] } : {}),
                }}
                measureContext={{
                  ...summary.measure,
                  id: "instruction.session-timestamp-coverage",
                  definition: "Count of assigned sessions by actual timestamp completeness.",
                }}
                interaction={{ selectedId: selected, onSelectionChange: setSelected }}
              />
            </>
          )}
          <DirectoryTable
            label="Assigned session evidence"
            caption="Only sessions in the validated selected month. Open the source report for unfiltered evidence."
            rows={rows.filter((row) => !selected || row.evidence === selected)}
            rowKey={(row) => row.id}
            columns={[
              { id: "title", title: "Session", render: (row) => <Link href={row.href}>{row.title}</Link> },
              { id: "state", title: "State", render: (row) => row.state },
              { id: "start", title: "Scheduled start", render: (row) => row.scheduledStart },
              { id: "evidence", title: "Actual timestamp evidence", render: (row) => row.evidence },
            ]}
            state={sessions}
            onRetry={onRefresh}
            empty={<EmptyState title={summary ? "No matching sessions" : "Period evidence unavailable"} />}
          />
          <div>
            <Link href={sourceReportHref}>Open assigned session source report</Link>
          </div>
        </Stack>
      </Panel>
      {classroomEvidence && <ClassroomEvidence {...classroomEvidence} />}
    </>
  );
}
