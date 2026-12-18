import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  FacilitatorPeriodSummaryPage,
  InstructorReviewPage,
  PageFrame,
  PageHeader,
  type ClassroomEvidenceDraft,
  type ClassroomEvidenceOutcome,
  type FacilitatorSessionEvidenceRow,
  type InstructorSubmissionRow,
  type ReportMeasureContext,
} from "../index";

const meta = {
  title: "07 Product pages/Intelligence/Instruction evidence",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function ReportFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PageFrame width="dashboard">
      <PageHeader title={title} />
      {children}
    </PageFrame>
  );
}

const submissionMeasure: ReportMeasureContext = {
  id: "instruction.submission-review-head",
  definition: "Submission records by current evaluation head release status.",
  unit: "count",
  population: "Returned submission records for the selected assigned Class",
  aggregation: "One record per submission ID; latest revision from source",
  scope: "Algebra Foundations",
  period: "Current projection, not a historical period",
  timeBasis: "Current evaluation head; read time does not establish freshness",
  asOf: "Dec 18, 2026, 9:00 AM",
  source: "Class submissions",
  verification: "Canonical current source read, not a certified observation",
  missingValues: "Counts withheld when read is incomplete or duplicates occur.",
};

const submissions: InstructorSubmissionRow[] = [
  {
    id: "s1",
    learner: "Avery Chen",
    state: "submitted",
    stage: "Head released",
    revision: 2,
    released: "Dec 15, 2026",
  },
  {
    id: "s2",
    learner: "Mateo Ruiz",
    state: "submitted",
    stage: "Head not released",
    revision: 1,
    released: "Not recorded",
  },
  { id: "s3", learner: "Priya Nair", state: "draft", stage: "No evaluation", revision: 1, released: "Not recorded" },
  {
    id: "s4",
    learner: "Sam Okafor",
    state: "submitted",
    stage: "Head released",
    revision: 3,
    released: "Dec 12, 2026",
  },
];
const stages = ["No evaluation", "No evaluation revision", "Head not released", "Head released", "Unavailable"];
const stagePoints = stages.map((label) => ({
  id: label,
  label,
  value: submissions.filter((row) => row.stage === label).length,
}));

function InstructorExample({ incomplete = false }: { incomplete?: boolean }) {
  const [classId, setClassId] = useState<string>();
  const classes = [
    { id: "c1", title: "Algebra Foundations" },
    { id: "c2", title: "Earth Science Lab" },
  ];
  return (
    <ReportFrame title="Instructor review">
      <div
        onClickCapture={(event) => {
          const anchor = (event.target as HTMLElement).closest("a");
          const id = anchor?.getAttribute("href")?.replace("#class-", "");
          if (id && classes.some((item) => item.id === id)) {
            event.preventDefault();
            setClassId(id);
          }
        }}
      >
        <InstructorReviewPage
          classes={{ kind: "ready" }}
          classItems={classes.map((item) => ({ ...item, href: "#class-" + item.id, selected: item.id === classId }))}
          classesIncomplete={incomplete}
          review={
            classId
              ? {
                  classId,
                  submissions: { kind: "ready" },
                  onRefresh: () => {},
                  ...(incomplete
                    ? { summaryUnavailable: true }
                    : { summary: { total: submissions.length, points: stagePoints, measure: submissionMeasure } }),
                  rows: submissions,
                  assignmentsHref: "#assignments",
                }
              : undefined
          }
        />
      </div>
    </ReportFrame>
  );
}

export const InstructorReview: Story = {
  render: () => <InstructorExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("link", { name: "Algebra Foundations" }));
    await expect(canvas.getByText("Submission review and release evidence")).toBeVisible();
    await expect(canvas.getByText("Mateo Ruiz")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Focus Head released" }));
    await expect(canvas.queryByText("Mateo Ruiz")).not.toBeInTheDocument();
    await expect(canvas.getByText("Avery Chen")).toBeVisible();
  },
};

export const InstructorReviewIncomplete: Story = {
  render: () => <InstructorExample incomplete />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Additional Classes may exist or the collection changed during read.")).toBeVisible();
    await userEvent.click(canvas.getByRole("link", { name: "Earth Science Lab" }));
    await expect(canvas.getByText(/Summary counts are unavailable/)).toBeVisible();
  },
};

export const InstructorClassesLoading: Story = {
  render: () => (
    <ReportFrame title="Instructor review">
      <InstructorReviewPage classes={{ kind: "loading", message: "Loading assigned Classes." }} classItems={[]} />
    </ReportFrame>
  ),
};

export const InstructorClassUnavailable: Story = {
  render: () => (
    <ReportFrame title="Instructor review">
      <InstructorReviewPage
        classes={{ kind: "ready" }}
        classItems={[{ id: "c1", title: "Algebra Foundations", href: "#class-c1", selected: false }]}
        requestedClassUnavailable
      />
    </ReportFrame>
  ),
};

const months = ["October 2026", "November 2026", "December 2026"];
const sessionMeasure = (period: string, compare: boolean): ReportMeasureContext => ({
  id: "instruction.facilitated-session-occurrences",
  definition: "Assigned session occurrences whose scheduled start falls within the month.",
  unit: "count",
  population: "Sessions assigned to the current facilitator in the active workspace",
  aggregation: "Distinct session IDs; complete current projection required",
  scope: "Riverside Learning Collaborative",
  period,
  timeBasis: "Scheduled start in America/Chicago; end exclusive",
  asOf: "Dec 18, 2026, 9:00 AM",
  source: "Facilitated sessions",
  verification: "Current assigned session projection; not verified attendance or staff hours",
  missingValues: "Incomplete, duplicate or invalid source dates withhold period counts.",
  ...(compare ? { comparison: "Previous month from the same current assignment projection" } : {}),
});
const evidenceStages = [
  "Both actual timestamps",
  "One actual timestamp",
  "No actual timestamps",
  "Invalid actual interval",
];
const sessionsByMonth: Record<string, FacilitatorSessionEvidenceRow[]> = {
  "October 2026": [
    {
      id: "f0",
      title: "Robotics club",
      href: "#session-f0",
      state: "ended",
      scheduledStart: "Oct 21, 2026, 3:30 PM",
      evidence: "Both actual timestamps",
    },
  ],
  "November 2026": [
    {
      id: "f1",
      title: "Robotics club",
      href: "#session-f1",
      state: "ended",
      scheduledStart: "Nov 4, 2026, 3:30 PM",
      evidence: "Both actual timestamps",
    },
    {
      id: "f2",
      title: "Reading circle",
      href: "#session-f2",
      state: "ended",
      scheduledStart: "Nov 12, 2026, 10:00 AM",
      evidence: "One actual timestamp",
    },
    {
      id: "f3",
      title: "Robotics club",
      href: "#session-f3",
      state: "scheduled",
      scheduledStart: "Nov 25, 2026, 3:30 PM",
      evidence: "No actual timestamps",
    },
  ],
  "December 2026": [],
};
const pointsFor = (rows: FacilitatorSessionEvidenceRow[]) =>
  evidenceStages.map((label) => ({ id: label, label, value: rows.filter((row) => row.evidence === label).length }));

function FacilitatorExample() {
  const [index, setIndex] = useState(1);
  const [compare, setCompare] = useState(false);
  const [draft, setDraft] = useState<ClassroomEvidenceDraft>({ start: "", site: "" });
  const [outcome, setOutcome] = useState<ClassroomEvidenceOutcome>();
  const period = months[index]!;
  const rows = sessionsByMonth[period]!;
  const prior = index > 0 ? months[index - 1]! : undefined;
  return (
    <ReportFrame title="Facilitator period summary">
      <FacilitatorPeriodSummaryPage
        periodLabel={period}
        onPreviousMonth={() => setIndex(Math.max(0, index - 1))}
        onNextMonth={() => setIndex(Math.min(months.length - 1, index + 1))}
        compare={compare}
        onCompareChange={setCompare}
        sessions={{ kind: "ready" }}
        onRefresh={() => {}}
        summary={{
          total: rows.length,
          points: pointsFor(rows),
          measure: sessionMeasure(period, compare),
          ...(compare && prior
            ? {
                prior: {
                  label: prior,
                  total: sessionsByMonth[prior]!.length,
                  points: pointsFor(sessionsByMonth[prior]!),
                },
              }
            : {}),
        }}
        rows={rows}
        sourceReportHref="#facilitated-sessions"
        classroomEvidence={{
          draft,
          onDraftChange: (next) => {
            setDraft(next);
            setOutcome(undefined);
          },
          siteOptions: [
            { value: "site-north", label: "North campus" },
            { value: "site-library", label: "Central library" },
          ],
          canLoad: /^\d{4}-\d{2}-\d{2}$/.test(draft.start),
          onLoad: () =>
            setOutcome({
              kind: "evidence",
              periodStart: "Nov 1, 2026",
              periodEnd: "Nov 29, 2026",
              coverage: { readAt: "Dec 18, 2026, 9:05 AM", readable: 1, total: 2 },
              runs: { kind: "ready" },
              rows: [
                {
                  id: "f1",
                  title: "Robotics club",
                  href: "#session-f1",
                  scheduledStart: "Nov 4, 2026, 3:30 PM",
                  releases: 4,
                  closed: 4,
                  responses: 37,
                  coverage: "Source read",
                },
                {
                  id: "f2",
                  title: "Reading circle",
                  href: "#session-f2",
                  scheduledStart: "Nov 12, 2026, 10:00 AM",
                  releases: "Unavailable",
                  closed: "Unavailable",
                  responses: "Unavailable",
                  coverage: "No recorded run",
                },
              ],
              onRefresh: () => {},
            }),
          outcome,
        }}
      />
    </ReportFrame>
  );
}

export const FacilitatorPeriod: Story = {
  render: () => <FacilitatorExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Reporting month" })).toHaveTextContent("November 2026");
    const compare = canvas.getByRole("button", { name: "Compare previous month" });
    await userEvent.click(compare);
    await expect(compare).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getAllByText(/vs October 2026/)[0]).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/Period start/), "2026-11-01");
    await userEvent.click(canvas.getByRole("button", { name: "Load classroom evidence" }));
    await expect(canvas.getByText("Period: Nov 1, 2026 to Nov 29, 2026 (exclusive).")).toBeVisible();
    await expect(canvas.getByText("No recorded run")).toBeVisible();
  },
};

export const FacilitatorPeriodUnavailable: Story = {
  render: () => (
    <ReportFrame title="Facilitator period summary">
      <FacilitatorPeriodSummaryPage
        periodLabel="November 2026"
        onPreviousMonth={() => {}}
        onNextMonth={() => {}}
        compare={false}
        onCompareChange={() => {}}
        sessions={{ kind: "ready" }}
        onRefresh={() => {}}
        summaryUnavailable
        rows={[]}
        sourceReportHref="#facilitated-sessions"
        classroomEvidence={{
          draft: { start: "", site: "" },
          onDraftChange: () => {},
          siteOptions: [],
          canLoad: false,
          onLoad: () => {},
          outcome: { kind: "incomplete" },
        }}
      />
    </ReportFrame>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Period evidence unavailable")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Load classroom evidence" })).toBeDisabled();
  },
};

export const FacilitatorPeriodError: Story = {
  render: () => (
    <ReportFrame title="Facilitator period summary">
      <FacilitatorPeriodSummaryPage
        periodLabel="November 2026"
        onPreviousMonth={() => {}}
        onNextMonth={() => {}}
        compare={false}
        onCompareChange={() => {}}
        sessions={{ kind: "error", message: "Assigned sessions could not be loaded." }}
        onRefresh={() => {}}
        rows={[]}
        sourceReportHref="#facilitated-sessions"
      />
    </ReportFrame>
  ),
};
