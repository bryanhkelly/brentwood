import { useState } from "react";
import {
  ContextualReportPage,
  ExecutiveScorecardPage,
  FacilitatorPeriodSummaryPage,
  InstructorReviewPage,
  IntelligencePage,
  PersonalPeriodSummaryPage,
  ReportCenterPage,
  WorkspaceHomePage,
  type ClassroomEvidenceDraft,
  type ClassroomEvidenceOutcome,
  type ClassroomEvidenceRunRow,
  type DateRangePreset,
  type ExecutiveScorecardMeasure,
  type FacilitatorSessionEvidenceRow,
  type InstructorSubmissionRow,
  type OperationalReportRow,
  type PersonalPeriodCounts,
  type PersonalPeriodEntry,
  type ReportChartSpec,
  type ReportMeasureContext,
  type WorkspaceHomeClass,
  type WorkspaceHomeWorkItem,
} from "@becomuna/brentwood";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { learners } from "../../src/reference/fixtures/pilot-teaching";
import { assignmentSubmission } from "./assignment-state";
import { projectCalendar } from "./calendar";
import { homeEditorial } from "./home-editorial";
import {
  historicalReport,
  historyMonths,
  historyPrograms,
  historyRegistrations,
  historyTotals,
} from "./intelligence-history";
import { workspacePersona, type Persona, type Workspace } from "./persona";
import { primaryNavigation } from "./primary-navigation";
import { personalReferenceOfferings, referenceOfferings } from "./reference-offerings";
import { currentIntelligence } from "./reporting-state";
import { classPath, liveRoomPath, organizationPath, routes, staffClassPath, type resolveRoute } from "./routes";
import { storedPaths } from "./workspace-search";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

const kinds = new Set([
  "workspaceHome",
  "executiveDashboard",
  "reportCenter",
  "instructorReview",
  "facilitatorPeriod",
  "personalPeriod",
  "executiveScorecard",
]);

/** Becomuna's workspace home, intelligence dashboard, report center and the four contextual reports. */
export function ownsIntelligencePageRoute(route: Route) {
  return kinds.has(route.kind);
}

/** Every report the report center opens, in catalog order. */
export const reportCatalog = [
  routes.reports,
  routes.analysis,
  routes.instructorReview,
  routes.facilitatorPeriod,
  routes.personalPeriod,
  routes.executiveScorecard,
] as const;

export function renderIntelligencePageRoute({
  route,
  state,
  activeRole,
  dataKey,
  name,
  accountValues,
  saveAccountValues,
  destinations,
  path,
  asOf,
  epoch,
}: {
  route: Route;
  state: PilotState;
  activeRole: Persona;
  dataKey: Workspace;
  name: string;
  accountValues: Record<string, string>;
  saveAccountValues: (values: Record<string, string>) => void;
  /** Labeled workspace destinations; recently viewed entries are limited to these. */
  destinations: readonly { path: string; label: string; detail?: string }[];
  path: string;
  asOf: string;
  epoch: number;
}) {
  switch (route.kind) {
    case "workspaceHome":
      return (
        <ReferenceWorkspaceHome
          key={dataKey + ":" + epoch}
          state={state}
          activeRole={activeRole}
          dataKey={dataKey}
          name={name}
          accountValues={accountValues}
          saveAccountValues={saveAccountValues}
          destinations={destinations}
          path={path}
          asOf={asOf}
        />
      );
    case "executiveDashboard":
      return <ReferenceExecutiveDashboard key={epoch} state={state} />;
    case "reportCenter":
      return <ReferenceReportCenter key={epoch} />;
    case "instructorReview":
      return (
        <ReferenceInstructorReview
          key={epoch}
          state={state}
          classId={"classId" in route ? route.classId : undefined}
          asOf={asOf}
        />
      );
    case "facilitatorPeriod":
      return <ReferenceFacilitatorPeriod key={epoch} state={state} asOf={asOf} />;
    case "personalPeriod":
      return <ReferencePersonalPeriod key={dataKey + ":" + epoch} state={state} dataKey={dataKey} asOf={asOf} />;
    case "executiveScorecard":
      return <ReferenceExecutiveScorecard key={epoch} state={state} asOf={asOf} />;
  }
  return null;
}

function formatClock(value: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function monthLabel(month: string) {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(month + "-01T00:00:00Z"),
  );
}

function shiftMonth(month: string, offset: number) {
  const date = new Date(month + "-01T00:00:00Z");
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

function dateLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(date + "T00:00:00Z"),
  );
}

/** The report center each contextual report opens from; the four reports share Brentwood's report host. */
const reportCenterParent = { label: "Report center", href: "#" + routes.reportCenter.path };

// Workspace home

function ReferenceWorkspaceHome({
  state,
  activeRole,
  dataKey,
  name,
  accountValues,
  saveAccountValues,
  destinations,
  path,
  asOf,
}: {
  state: PilotState;
  activeRole: Persona;
  dataKey: Workspace;
  name: string;
  accountValues: Record<string, string>;
  saveAccountValues: (values: Record<string, string>) => void;
  destinations: readonly { path: string; label: string; detail?: string }[];
  path: string;
  asOf: string;
}) {
  const persona = workspacePersona(dataKey);
  const learningClasses: WorkspaceHomeClass[] = [];
  if (persona === "dashboard") {
    learningClasses.push({
      id: pilotClass.id,
      title: pilotClass.title,
      state: "Enrolled",
      creditMode: "Noncredit · " + pilotClass.dates,
      href: "#" + classPath(pilotClass.id),
    });
    for (const offering of referenceOfferings(state))
      if (Object.hasOwn(state.ecosystem, offering.id))
        learningClasses.push({
          id: offering.id,
          title: offering.title,
          state: "Registered",
          creditMode: "Noncredit",
          href: "#" + classPath(offering.id),
        });
  } else {
    const placements = state.personalLearning[dataKey] ?? {};
    for (const offering of personalReferenceOfferings(state))
      if (Object.hasOwn(placements, offering.id))
        learningClasses.push({
          id: offering.id,
          title: offering.title,
          state: "Registered",
          creditMode: "Direct admission · noncredit",
          href: "#/personal-learning/classes/" + offering.id,
        });
  }
  const otherWork: WorkspaceHomeWorkItem[] = [];
  if (persona === "teaching")
    otherWork.push({
      key: "teaching-" + pilotClass.id,
      title: pilotClass.title,
      state: "Teaching",
      kindLabel: "Teaching",
      action: { href: "#" + routes.instructorReview.path + "?class=" + pilotClass.id, label: "Review submissions" },
    });
  if (persona === "facilitation")
    otherWork.push({
      key: "facilitation-room",
      title: "Assigned room sessions",
      state: "Assigned",
      kindLabel: "Session",
      action: { href: "#" + routes.facilitatorPeriod.path, label: "Open period summary" },
    });
  if (persona === "family")
    otherWork.push({
      key: "family-alex",
      title: "Alex Morgan",
      state: "Authorized",
      kindLabel: "Family record",
      action: { href: "#" + routes.familyMembers.path, label: "Open family" },
    });
  if (persona === "registrar" || persona === "siteHome")
    otherWork.push({
      key: "applications",
      title: "Enrollment applications",
      state: state.applicantEnrolled ? "Reviewed" : "Awaiting review",
      kindLabel: "Application",
      action: { href: "#" + routes.enrollment.path, label: "Review applications" },
    });
  if (persona === "intelligence" || persona === "platform" || persona === "shcuExecutive")
    otherWork.push({
      key: "reports",
      title: "Report center",
      state: "Available",
      kindLabel: "Reporting",
      action: { href: "#" + routes.reportCenter.path, label: "Open report center" },
    });
  const labels = new Map(destinations.map((entry) => [entry.path, entry]));
  const recentDestinations = storedPaths(accountValues.recentDestinations)
    .filter((id) => id !== path && labels.has(id))
    .map((id) => ({
      href: "#" + id,
      label: labels.get(id)!.label,
      kindLabel: labels.get(id)!.detail ?? "Workspace page",
    }));
  const highlights = homeEditorial(activeRole, state, accountValues, asOf);
  const administers = persona === "siteHome" || persona === "platform";
  return (
    <WorkspaceHomePage
      frameId="workspace-home"
      givenName={
        ["facilitation", "registrar", "siteHome", "intelligence", "platform"].includes(persona)
          ? undefined
          : name.split(" ")[0]
      }
      organizationName="Community Learning Network"
      workspace={{ kind: "ready" }}
      nextSteps={[
        ...primaryNavigation(activeRole)
          .slice(1)
          .map((entry) => ({ href: "#" + entry.path, label: entry.label })),
        ...(["intelligence", "teaching", "facilitation", "platform", "shcuExecutive"].includes(persona)
          ? [{ href: "#" + routes.reportCenter.path, label: "Report center" }]
          : []),
        { href: "#" + routes.personalPeriod.path, label: "My period summary" },
      ]}
      learningClasses={learningClasses}
      allClassesHref={"#" + routes.learning.path}
      findClassHref={"#" + routes.discovery.path}
      recentDestinations={recentDestinations}
      onClearRecentDestinations={() =>
        saveAccountValues({ ...accountValues, recentDestinations: JSON.stringify([path]) })
      }
      otherWork={otherWork}
      highlights={{ kind: "ready" }}
      highlightItems={highlights.map((item) => ({ id: item.id, title: String(item.title) }))}
      organizationsHref={administers ? "#" + routes.organizations.path : undefined}
    />
  );
}

// Executive intelligence dashboard

const dashboardPeriods = [
  { id: "3", label: "Last 3 closed months" },
  { id: "6", label: "Last 6 closed months" },
  { id: "12", label: "Last 12 closed months" },
] as const;

function ReferenceExecutiveDashboard({ state }: { state: PilotState }) {
  const [period, setPeriod] = useState<3 | 6 | 12>(6);
  const [noticeOpen, setNoticeOpen] = useState(true);
  const archive = historicalReport(period, []);
  const range = archive.months[0] + " to " + archive.months[archive.months.length - 1];
  const priorRange = archive.prior
    ? archive.previous[0] + " to " + archive.previous[archive.previous.length - 1]
    : "No equal prior period";
  const measureContext: ReportMeasureContext = {
    id: "archive.registrations",
    definitionVersion: "fictional-history-v1",
    definition: "Registration records in the selected closed cohorts.",
    unit: "count",
    population: "Closed cohort registrations",
    aggregation: "Count of registration records",
    scope: "National initiative cohorts",
    period: range,
    timeBasis: "Registration cohort month",
    asOf: "2026-11-30",
    source: "Immutable registration, activity and review records",
    verification: "Archived records",
    missingValues: "Withheld or unavailable is not zero",
    comparison: priorRange,
  };
  const { current, prior } = archive;
  const currentRegistrations = referenceOfferings(state).filter(
    (row) => row.national && Object.hasOwn(state.ecosystem, row.id),
  ).length;
  const trend: ReportChartSpec = {
    kind: "trend",
    title: "Registrations by month",
    description: "Monthly registration records in the selected closed cohorts.",
    valueLabel: "Registrations",
    points: archive.monthly.map((row) => ({ id: row.id, label: row.label, value: row.registrations })),
    comparisonSeries: [
      {
        id: "reviewed",
        label: "Reviewed completions",
        points: archive.monthly.map((row) => ({ id: row.id, label: row.label, value: row.reviewed })),
      },
    ],
  };
  const completionTrend: ReportChartSpec = {
    kind: "trend",
    title: "Completion rate over time",
    description: "Reviewed completions divided by registrations in each closed month.",
    valueLabel: "Completion rate",
    format: "percent",
    axisDomain: [0, 100],
    points: archive.monthly.map((row) => ({ id: row.id, label: row.label, value: row.rate })),
  };
  const regions: ReportChartSpec = {
    kind: "comparison",
    orientation: "vertical",
    title: "Registrations by program",
    description: "Verified geographic assignments are unavailable, so registrations are shown by program.",
    valueLabel: "Registrations",
    points: archive.programs.map((row) => ({ id: row.id, label: row.label, value: row.current.registrations })),
  };
  const outcomes: ReportChartSpec = {
    kind: "distribution",
    title: "Registration outcomes",
    description: "Every registration in the selected period, by its furthest recorded stage.",
    valueLabel: "Registrations",
    population: "Closed cohort registrations in the selected period",
    total: current.registrations,
    points: [
      { id: "reviewed", label: "Reviewed completion", value: current.reviewed },
      { id: "active", label: "Activity, not reviewed", value: current.started - current.reviewed },
      { id: "none", label: "No recorded activity", value: current.registrations - current.started },
    ],
  };
  return (
    <IntelligencePage
      width="dashboard"
      frameId="executive-dashboard"
      title="Executive dashboard"
      subtitle="Closed national initiative cohorts, with the current operational snapshot alongside."
      period={String(period)}
      periods={dashboardPeriods}
      onPeriodChange={(id) => setPeriod(id === "3" ? 3 : id === "12" ? 12 : 6)}
      metrics={[
        {
          surface: "plain",
          emphasis: "hero",
          label: "Registrations",
          value: current.registrations.toLocaleString("en-US"),
          measureContext,
          trend: {
            label: "Registrations by month",
            points: archive.monthly.map((row) => ({ label: row.label, value: row.registrations })),
          },
          comparison: { current: current.registrations, prior: prior?.registrations ?? null, basis: priorRange },
        },
        {
          surface: "plain",
          label: "Distinct learners",
          value: current.participants.toLocaleString("en-US"),
          comparison: { current: current.participants, prior: prior?.participants ?? null, basis: priorRange },
        },
        {
          surface: "plain",
          label: "Completion rate",
          value: current.rate === null ? "Unavailable" : current.rate.toFixed(1) + "%",
          hint: "Reviewed completions ÷ registrations",
          comparison: {
            current: current.rate,
            prior: prior?.rate ?? null,
            basis: priorRange,
            format: "percent",
          },
        },
        {
          surface: "plain",
          label: "Reviewed completions",
          value: current.reviewed.toLocaleString("en-US"),
        },
        {
          surface: "plain",
          label: "Archived programs",
          value: historyPrograms.length,
        },
        {
          surface: "plain",
          label: "Current national registrations",
          value: currentRegistrations,
          hint: "Browser-local operational snapshot",
        },
      ]}
      trend={trend}
      completionTrend={completionTrend}
      regions={regions}
      outcomes={outcomes}
      measureContext={measureContext}
      notice={
        noticeOpen
          ? "Archived national cohorts are fictional closed records. The detailed overview, participation and outcome reports are in the report center."
          : undefined
      }
      onDismissNotice={() => setNoticeOpen(false)}
      boundary="Registrations, distinct learners and reviewed completions come from the fictional closed-cohort archive; the current national registration count is the browser-local snapshot. Geography is not inferred. Drilldowns are in the national executive overview and the report center."
    />
  );
}

// Report center

const reportDescriptions: Record<(typeof reportCatalog)[number]["path"], string> = {
  [routes.reports.path]: "Current operational measures across the reference pilot and national offerings.",
  [routes.analysis.path]: "Closed national cohorts by month and program, with source records.",
  [routes.instructorReview.path]: "Submission evaluation evidence for an assigned teaching Class.",
  [routes.facilitatorPeriod.path]: "A month of assigned-session occurrences with Classroom Connect evidence.",
  [routes.personalPeriod.path]: "Your own calendar occurrences for one month.",
  [routes.executiveScorecard.path]: "Closed-month measures with governance state and an evidence table.",
};

const reportScopes = ["Program", "Month"] as const;
const reportPresets: DateRangePreset[] = [
  { id: "november", label: "November 2026", start: "2026-11-01", end: "2026-11-30" },
  { id: "october", label: "October 2026", start: "2026-10-01", end: "2026-10-31" },
  { id: "quarter", label: "Sep–Nov 2026", start: "2026-09-01", end: "2026-11-30" },
  { id: "december", label: "December 2026", start: "2026-12-01", end: "2026-12-31" },
];

function ReferenceReportCenter() {
  const [scope, setScope] = useState<(typeof reportScopes)[number]>("Program");
  const [start, setStart] = useState("2026-09-01");
  const [end, setEnd] = useState("2026-11-30");
  const records = historyRegistrations.filter((row) => row.registeredAt >= start && row.registeredAt <= end);
  const row = (id: string, label: string, rows: typeof records): OperationalReportRow => {
    const totals = historyTotals(rows);
    return {
      id,
      label,
      participation: totals.participants,
      completion: totals.registrations ? Math.round((100 * totals.reviewed) / totals.registrations) : 0,
      attendance: totals.registrations ? Math.round((100 * totals.started) / totals.registrations) : 0,
    };
  };
  const rows =
    scope === "Program"
      ? historyPrograms.map((program) =>
          row(
            program.id,
            program.label,
            records.filter((item) => item.programId === program.id),
          ),
        )
      : historyMonths
          .filter((month) => records.some((item) => item.registeredAt.startsWith(month)))
          .map((month) =>
            row(
              month,
              monthLabel(month),
              records.filter((item) => item.registeredAt.startsWith(month)),
            ),
          );
  const total = row("all", "All", records);
  const projection = records.length
    ? {
        participation: total.participation,
        completion: total.completion,
        attendance: total.attendance,
        definition:
          "Participation counts distinct learners; completion is reviewed completions and attendance is registrations with recorded learning activity, each as a share of registrations.",
        population: "Closed national initiative cohort registrations",
        source: "Fictional closed-cohort archive",
        evidence: records.length + " registration records",
        rows: rows.filter((item) => item.participation > 0),
      }
    : undefined;
  return (
    <ReportCenterPage
      title={routes.reportCenter.label}
      subtitle="Every report you can open, and operational reporting for the selected evidence window."
      parent={{ label: routes.workspaceHome.label, href: "#" + routes.workspaceHome.path }}
      catalog={{
        title: "Reports",
        description: "Each report opens with its own scope, definition and evidence.",
        reports: reportCatalog.map((report) => ({
          id: report.path,
          title: report.label,
          description: reportDescriptions[report.path],
          availability: "Fictional reference evidence",
          href: "#" + report.path,
          actionLabel: "Open report",
        })),
      }}
      scope={scope}
      scopes={reportScopes}
      start={start}
      end={end}
      presets={reportPresets}
      projection={projection}
      spec={
        projection
          ? {
              kind: "comparison",
              title: "Participation by " + scope.toLowerCase(),
              description: "Distinct learners in the selected evidence window.",
              valueLabel: "Distinct learners",
              points: projection.rows.map((item) => ({ id: item.id, label: item.label, value: item.participation })),
            }
          : undefined
      }
      verification="Archived records"
      emptyMessage="No closed-cohort records fall in this evidence window. Archived evidence covers December 2025 through November 2026."
      onScopeChange={(value) => setScope(value === "Month" ? "Month" : "Program")}
      onStartChange={setStart}
      onEndChange={setEnd}
    />
  );
}

// Instructor review

const reviewStages = ["No evaluation", "No evaluation revision", "Head not released", "Head released", "Unavailable"];

function ReferenceInstructorReview({
  state,
  classId,
  asOf,
}: {
  state: PilotState;
  classId: string | undefined;
  asOf: string;
}) {
  const [readAt, setReadAt] = useState(asOf);
  const programClasses = referenceOfferings(state).filter((row) => row.id.startsWith("program-"));
  const classes = [
    { id: pilotClass.id, title: pilotClass.title },
    ...programClasses.map((row) => ({ id: row.id, title: row.title })),
  ];
  const selected = classes.find((item) => item.id === classId);
  const rows: InstructorSubmissionRow[] =
    selected?.id === pilotClass.id
      ? state.assignments
          .filter((record) => record.state === "published")
          .flatMap((record) =>
            ["alex", ...Object.keys(record.otherSubmissions ?? {})].flatMap((learnerId) => {
              const submission = assignmentSubmission(record, learnerId);
              if (!submission.response && !submission.content?.length) return [];
              const head = submission.grades.at(-1);
              return [
                {
                  id: record.id + ":" + learnerId,
                  learner: (learners.find((item) => item.id === learnerId)?.label ?? learnerId) + " · " + record.title,
                  state: submission.revisionRequest ? "revision requested" : "submitted",
                  stage: !head ? "No evaluation" : head.released ? "Head released" : "Head not released",
                  revision: (submission.priorAttempts?.length ?? 0) + 1,
                  released: head?.released ? "Released · time not recorded" : "Not recorded",
                },
              ];
            }),
          )
      : [];
  const measure: ReportMeasureContext = {
    id: "instruction.submission-review-head",
    definition: "Submission records by current evaluation head release status.",
    unit: "count",
    population: "Returned submission records for the selected assigned Class",
    aggregation: "One record per learner and assignment; latest revision from source",
    scope: selected?.title ?? "No Class selected",
    period: "Current projection, not a historical period",
    timeBasis: "Current evaluation head",
    asOf: formatClock(readAt),
    source: "Class submissions in this browser",
    verification: "Current browser-local read, not a certified observation",
    missingValues: "Counts withheld when the read is incomplete.",
  };
  return (
    <ContextualReportPage
      frameId="instructor-review"
      title="Instructor review"
      description="Submission evaluation heads for an assigned teaching Class. No learner ranking."
      parent={reportCenterParent}
    >
      <InstructorReviewPage
        classes={{ kind: "ready" }}
        classItems={classes.map((item) => ({
          ...item,
          href: "#" + routes.instructorReview.path + "?class=" + item.id,
          selected: item.id === selected?.id,
        }))}
        requestedClassUnavailable={!!classId && !selected}
        review={
          selected
            ? {
                classId: selected.id,
                submissions: { kind: "ready" },
                onRefresh: () => setReadAt(new Date().toISOString()),
                summary: {
                  total: rows.length,
                  points: reviewStages.map((label) => ({
                    id: label,
                    label,
                    value: rows.filter((item) => item.stage === label).length,
                  })),
                  measure,
                },
                rows,
                assignmentsHref:
                  "#" +
                  (selected.id === pilotClass.id
                    ? routes.teacherAssignments.path
                    : staffClassPath(selected.id, "instructor")),
              }
            : undefined
        }
      />
    </ContextualReportPage>
  );
}

// Facilitator period summary

const evidenceStages = [
  "Both actual timestamps",
  "One actual timestamp",
  "No actual timestamps",
  "Invalid actual interval",
];

/** Assigned sessions on the facilitator's calendar. Room periods record actual open and close times in the live
 * room; Class sessions record their phase in room operations. */
function facilitatorSessions(state: PilotState) {
  return projectCalendar(state, "facilitation")
    .filter((entry) => entry.sourceLabel === "Classes" || entry.sourceLabel === "Room assignments")
    .map((entry) => {
      const room = entry.sourceLabel === "Room assignments";
      const period = room ? state.roomSupervision[entry.id] : undefined;
      const phase = room
        ? period?.closedAt
          ? "complete"
          : period
            ? "active"
            : undefined
        : state.roomOperations.sessions[entry.id];
      const invalid = !!period?.closedAt && Date.parse(period.closedAt) < Date.parse(period.openedAt);
      return {
        id: entry.id,
        date: entry.date,
        room,
        title: entry.title,
        href:
          "#" +
          (room
            ? liveRoomPath(entry.id)
            : entry.id === "m3"
              ? routes.event.path
              : staffClassPath(pilotClass.id, "facilitator")),
        state: phase === "complete" ? "ended" : phase === "active" ? "in progress" : "scheduled",
        scheduledStart: dateLabel(entry.date) + ", " + entry.timeLabel.split("–")[0],
        evidence: invalid
          ? "Invalid actual interval"
          : phase === "complete"
            ? "Both actual timestamps"
            : phase === "active"
              ? "One actual timestamp"
              : "No actual timestamps",
      } satisfies FacilitatorSessionEvidenceRow & { date: string; room: boolean };
    });
}

function ReferenceFacilitatorPeriod({ state, asOf }: { state: PilotState; asOf: string }) {
  const [month, setMonth] = useState("2026-12");
  const [compare, setCompare] = useState(false);
  const [readAt, setReadAt] = useState(asOf);
  const [draft, setDraft] = useState<ClassroomEvidenceDraft>({ start: "2026-12-01", site: "" });
  const [loaded, setLoaded] = useState<ClassroomEvidenceDraft | null>(null);
  const sessions = facilitatorSessions(state);
  const inMonth = (key: string) => sessions.filter((row) => row.date.startsWith(key));
  const points = (rows: ReturnType<typeof inMonth>) =>
    evidenceStages.map((label) => ({ id: label, label, value: rows.filter((row) => row.evidence === label).length }));
  const current = inMonth(month);
  const previous = shiftMonth(month, -1);
  const measure: ReportMeasureContext = {
    id: "instruction.facilitated-session-occurrences",
    definition: "Assigned session occurrences whose scheduled start falls within the month.",
    unit: "count",
    population: "Sessions assigned to the room facilitator in this workspace",
    aggregation: "Distinct session IDs; complete current projection",
    scope: "Community Learning Center",
    period: monthLabel(month),
    timeBasis: "Scheduled start, Pacific time",
    asOf: formatClock(readAt),
    source: "Facilitated sessions and room assignments",
    verification: "Current assigned session projection; not verified attendance or staff hours",
    missingValues: "Incomplete or duplicate reads withhold period counts.",
    ...(compare ? { comparison: "Previous month from the same assignment projection" } : {}),
  };
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(draft.start) && Number.isFinite(Date.parse(draft.start + "T00:00:00Z"));
  let outcome: ClassroomEvidenceOutcome | undefined;
  if (loaded) {
    const startTime = Date.parse(loaded.start + "T00:00:00Z");
    const endDate = new Date(startTime + 28 * 86400000).toISOString().slice(0, 10);
    const runs = sessions.filter(
      (row) =>
        row.date >= loaded.start && row.date < endDate && (!loaded.site || (loaded.site === "room") === row.room),
    );
    // The browser holds one live Classroom Connect run: the session in progress, else the latest one held.
    const today = asOf.slice(0, 10);
    const liveRun =
      sessions.find((row) => row.state === "in progress") ?? sessions.filter((row) => row.date <= today).at(-1);
    const rows: ClassroomEvidenceRunRow[] = runs.map((row) => {
      const live = row.id === liveRun?.id;
      const past = row.date <= today;
      return {
        id: row.id,
        title: row.title,
        href: row.href,
        scheduledStart: row.scheduledStart,
        releases: live ? (state.classroom.prompt ? 1 : 0) : past ? "Not recorded" : 0,
        closed: live ? (state.classroom.prompt ? 0 : "Not recorded") : past ? "Not recorded" : 0,
        responses: live ? state.classroomEvidence.responses.length : past ? "Not recorded" : 0,
        coverage: live ? "Readable" : past ? "Run evidence not retained" : "Not started",
      };
    });
    const readable = runs.filter((row) => row.id === liveRun?.id).length;
    outcome = {
      kind: "evidence",
      periodStart: dateLabel(loaded.start),
      periodEnd: dateLabel(endDate),
      coverage: { readAt: formatClock(readAt), readable, total: runs.length },
      runs: { kind: "ready" },
      rows,
      onRefresh: () => setReadAt(new Date().toISOString()),
    };
  }
  return (
    <ContextualReportPage
      frameId="facilitator-period"
      title="Facilitator period summary"
      description="Monthly assigned-session occurrences and four-week Classroom Connect evidence."
      parent={reportCenterParent}
    >
      <FacilitatorPeriodSummaryPage
        periodLabel={monthLabel(month)}
        onPreviousMonth={() => setMonth(previous)}
        onNextMonth={() => setMonth(shiftMonth(month, 1))}
        compare={compare}
        onCompareChange={setCompare}
        sessions={{ kind: "ready" }}
        onRefresh={() => setReadAt(new Date().toISOString())}
        summary={{
          total: current.length,
          points: points(current),
          measure,
          prior: { label: monthLabel(previous), total: inMonth(previous).length, points: points(inMonth(previous)) },
        }}
        rows={current}
        sourceReportHref={"#" + routes.session.path}
        classroomEvidence={{
          draft,
          onDraftChange: setDraft,
          siteOptions: [
            { value: "center", label: "Community Learning Center classrooms" },
            { value: "room", label: "Supervised learning rooms" },
          ],
          canLoad: valid,
          onLoad: () => {
            setReadAt(new Date().toISOString());
            setLoaded(draft);
          },
          outcome,
        }}
      />
    </ContextualReportPage>
  );
}

// Personal period summary

const personalTypes: Record<string, "learning" | "events" | "personal"> = {
  Classes: "learning",
  "Room assignments": "learning",
  "Site events": "events",
  "Study groups": "events",
  Conferences: "personal",
  "Professional services": "personal",
  Personal: "personal",
};
const typeLabels = { learning: "Class session", events: "Community event", personal: "Personal appointment" };

function ReferencePersonalPeriod({ state, dataKey, asOf }: { state: PilotState; dataKey: Workspace; asOf: string }) {
  const [month, setMonth] = useState("2026-12");
  const [compare, setCompare] = useState(false);
  const [readAt, setReadAt] = useState(asOf);
  const entries = projectCalendar(state, dataKey).filter((entry) => Object.hasOwn(personalTypes, entry.sourceLabel));
  const counts = (key: string): PersonalPeriodCounts => {
    const rows = entries.filter((entry) => entry.date.startsWith(key));
    const learning = rows.filter((entry) => personalTypes[entry.sourceLabel] === "learning").length;
    const events = rows.filter((entry) => personalTypes[entry.sourceLabel] === "events").length;
    return {
      learning,
      events,
      personal: rows.filter((entry) => personalTypes[entry.sourceLabel] === "personal").length,
      total: learning + events,
    };
  };
  const previous = shiftMonth(month, -1);
  const rows: PersonalPeriodEntry[] = entries
    .filter((entry) => entry.date.startsWith(month))
    .map((entry) => {
      const href = entry.organizerHref ?? "#" + organizationPath("community");
      return {
        id: entry.id,
        title: entry.title,
        organization: entry.organizer ?? "Community Learning Network",
        organizationHref: href.startsWith("#") ? href : "#" + href,
        type: typeLabels[personalTypes[entry.sourceLabel]!],
        state: entry.cancelled ? "Cancelled" : "Scheduled",
        starts: dateLabel(entry.date) + ", " + entry.timeLabel,
      };
    });
  return (
    <ContextualReportPage
      frameId="personal-period"
      title="Personal period summary"
      description="Class sessions, community events and personal appointments from your own calendar."
      parent={reportCenterParent}
    >
      <PersonalPeriodSummaryPage
        periodLabel={monthLabel(month)}
        previousPeriodLabel={monthLabel(previous)}
        timezone="Pacific Time"
        onPreviousMonth={() => setMonth(previous)}
        onNextMonth={() => setMonth(shiftMonth(month, 1))}
        compare={compare}
        onCompareChange={setCompare}
        calendar={{ kind: "ready" }}
        onRefresh={() => setReadAt(new Date().toISOString())}
        summary={{
          counts: counts(month),
          prior: counts(previous),
          measure: {
            id: "personal-calendar.occurrences",
            definition: "Class sessions and community events overlapping the selected month on your calendar.",
            unit: "count",
            population: "Your calendar occurrences; personal appointments are counted separately",
            aggregation: "Count of calendar occurrences",
            scope: "Your calendar",
            period: monthLabel(month),
            timeBasis: "Calendar date, Pacific time",
            asOf: formatClock(readAt),
            source: "Calendar in this browser",
            verification: "Current schedule records, not attendance",
            missingValues: "Incomplete reads withhold counts.",
          },
        }}
        entries={rows}
        calendarHref={"#" + routes.calendar.path}
      />
    </ContextualReportPage>
  );
}

// Executive scorecard

const latestClosedMonth = historyMonths[historyMonths.length - 1]!;

function ReferenceExecutiveScorecard({ state, asOf }: { state: PilotState; asOf: string }) {
  const [month, setMonth] = useState<string>(latestClosedMonth);
  const [currency, setCurrency] = useState("USD");
  const [readAt, setReadAt] = useState(asOf);
  const inArchive = historyMonths.some((key) => key === month);
  const totals = historyTotals(historyRegistrations.filter((row) => row.registeredAt.startsWith(month + "-")));
  const commitment = currentIntelligence(state, "funding").find((row) => row.id === "funding_award_commitment");
  const fundingValue = month === latestClosedMonth && currency === "USD" ? (commitment?.value ?? null) : null;
  const context = (id: string, definition: string, unit: ReportMeasureContext["unit"]): ReportMeasureContext => ({
    id,
    definition,
    unit,
    ...(unit === "currency" ? { currency } : {}),
    population: "Own organization",
    aggregation: definition,
    scope: "Community Learning Network",
    period: month + " (UTC)",
    timeBasis: "UTC calendar month",
    asOf: formatClock(readAt),
    source: "Approved metric observations",
    verification: "Approved internal observation",
    missingValues: "Missing or unapproved observations are unavailable, not zero.",
  });
  const observed = (value: number | null, render: (value: number) => string) =>
    !inArchive || value === null ? "Unavailable" : render(value);
  const measures: ExecutiveScorecardMeasure[] = [
    {
      id: "registrations",
      label: "Registrations",
      value: observed(totals.registrations, (value) => value.toLocaleString("en-US")),
      population: "Closed cohort registrations",
      governance: inArchive ? "approved internal only" : "not captured",
      captured: inArchive ? month + "-28" : "Not captured",
      measure: context("scorecard.registrations", "Registration records in the month.", "count"),
    },
    {
      id: "participants",
      label: "Distinct learners",
      value: observed(totals.participants, (value) => value.toLocaleString("en-US")),
      population: "Unique learners registered in the month",
      governance: inArchive ? "approved internal only" : "not captured",
      captured: inArchive ? month + "-28" : "Not captured",
      measure: context("scorecard.participants", "Unique people registered in the month.", "count"),
    },
    {
      id: "completion-rate",
      label: "Completion rate",
      value: observed(totals.rate, (value) => value.toFixed(1) + "%"),
      population: "Registrations with a reviewed completion decision",
      governance: inArchive
        ? totals.rate === null
          ? "withheld below five learners"
          : "approved internal only"
        : "not captured",
      captured: inArchive ? month + "-28" : "Not captured",
      measure: context("scorecard.completion-rate", "Reviewed completions divided by registrations.", "percent"),
    },
    {
      id: "funding-commitments",
      label: "Funding commitments",
      value:
        fundingValue === null
          ? "Unavailable"
          : fundingValue.toLocaleString("en-US", { style: "currency", currency: "USD" }),
      population: "Simulated award commitments, not cash received",
      governance:
        fundingValue === null
          ? currency === "USD"
            ? "not captured"
            : "no observations in " + currency
          : "approved board reportable",
      captured: fundingValue === null ? "Not captured" : formatClock(readAt),
      measure: context(
        "scorecard.funding-commitments",
        "Sum of award commitments in the selected currency.",
        "currency",
      ),
    },
  ];
  return (
    <ContextualReportPage
      frameId="executive-scorecard"
      title="Executive scorecard"
      description="Approved own-organization observations for one UTC calendar month."
      parent={reportCenterParent}
    >
      <ExecutiveScorecardPage
        periodLabel={month}
        onPreviousMonth={() => setMonth(shiftMonth(month, -1))}
        onNextMonth={() => setMonth(month >= latestClosedMonth ? month : shiftMonth(month, 1))}
        nextDisabled={month >= latestClosedMonth}
        currencies={["USD", "CAD"]}
        currency={currency}
        onCurrencyChange={setCurrency}
        scorecard={{ kind: "ready" }}
        onRefresh={() => setReadAt(new Date().toISOString())}
        measures={measures}
      />
    </ContextualReportPage>
  );
}
