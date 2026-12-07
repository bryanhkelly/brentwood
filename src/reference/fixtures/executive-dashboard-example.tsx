import { useState } from "react";
import {
  ProductIcon,
  Stack,
  Typography,
  IntelligencePage,
  ProductShell,
  Button,
  type ReportChartSpec,
  type ReportMeasureContext,
} from "../../index";

const periods = {
  quarter: {
    learners: 12480,
    sites: 86,
    completion: 78,
    regions: [4800, 3400, 2600, 1680],
    months: ["Sep", "Oct", "Nov"],
    trend: [9800, 11200, 12480],
    outcomes: [780, 160, 60],
  },
  prior: {
    learners: 10800,
    sites: 72,
    completion: 72,
    regions: [4200, 2900, 2300, 1400],
    months: ["Jun", "Jul", "Aug"],
    trend: [8900, 9600, 10800],
    outcomes: [720, 210, 70],
  },
};
type Period = keyof typeof periods;
export function ExecutiveDashboard({ embedded = false }: { embedded?: boolean } = {}) {
  const [period, setPeriod] = useState<Period>("quarter");
  const [notice, setNotice] = useState(false);
  const d = periods[period];
  const measureContext: ReportMeasureContext = {
    id: "learners.active",
    definition: "Distinct active learners at the monthly snapshot",
    unit: "count",
    population: "Learners with an active participation record at snapshot date",
    aggregation: "Distinct count; assigned regions disjoint",
    scope: "National example scope",
    period: period === "quarter" ? "Sep–Nov 2026" : "Jun–Aug 2026",
    timeBasis: "Month-end snapshot · Pacific time",
    asOf: period === "quarter" ? "November 30, 2026" : "August 31, 2026",
    source: "Fictional monthly participation snapshot",
    verification: "Illustrative, not verified production evidence",
    missingValues: "Unavailable is not zero",
    comparison: "Comparable prior month-end snapshot",
  };
  const hasPrior = period === "quarter";
  const trend: ReportChartSpec = {
    kind: "trend",
    title: "Learner participation",
    description:
      period === "quarter"
        ? "Month-end snapshots aligned by position within each quarter."
        : "Active learners at each monthly snapshot.",
    valueLabel: period === "quarter" ? "Sep–Nov 2026" : "Learners",
    points: d.months.map((label, i) => ({
      id: label,
      label: period === "quarter" ? label + " / " + periods.prior.months[i] : label,
      value: d.trend[i],
    })),
    comparisonSeries:
      period === "quarter"
        ? [
            {
              id: "prior-quarter",
              label: "Jun–Aug 2026",
              points: d.months.map((label, i) => ({
                id: label,
                label: label + " / " + periods.prior.months[i],
                value: periods.prior.trend[i],
              })),
            },
          ]
        : undefined,
  };
  const regions: ReportChartSpec = {
    kind: "comparison",
    orientation: "vertical",
    title: "Participation by region",
    description: "Distinct active learners by assigned region.",
    valueLabel: "Learners",
    points: ["West", "Central", "South", "East"].map((label, i) => ({ id: label, label, value: d.regions[i] })),
  };
  const completionTrend: ReportChartSpec = {
    kind: "comparison",
    orientation: "vertical",
    title: "Completion versus target",
    description: "Completion rate by reporting quarter; fictional cohort results.",
    valueLabel: "Completion rate",
    format: "percent",
    points: [
      { id: "prior", label: "Jun–Aug", value: periods.prior.completion },
      ...(period === "quarter" ? [{ id: "current", label: "Sep–Nov", value: d.completion }] : []),
    ],
    references: [{ id: "target", label: "Completion target", kind: "target", value: 85 }],
  };
  const outcomes: ReportChartSpec = {
    kind: "distribution",
    title: "Completion outcomes",
    description: "Illustrative cohort of 1,000 participants.",
    valueLabel: "Participants",
    population: "Participants in the selected reporting cohort",
    total: 1000,
    points: ["Completed", "In progress", "Not started"].map((label, i) => ({ id: label, label, value: d.outcomes[i] })),
  };
  const content = (
    <IntelligencePage
      title="Community learning overview"
      subtitle="Illustrative performance indicators across participating locations."
      period={period}
      periods={[
        { id: "quarter", label: "Sep–Nov 2026" },
        { id: "prior", label: "Jun–Aug 2026" },
      ]}
      onPeriodChange={(id) => setPeriod(id === "prior" ? "prior" : "quarter")}
      metrics={[
        {
          surface: "plain",
          emphasis: "hero",
          label: "Active learners",
          value: d.learners.toLocaleString("en-US"),
          trend: {
            label: "Monthly participation",
            points: d.months.map((label, i) => ({ label, value: d.trend[i]! })),
          },
          hint: "Selected period",
          measureContext,
          comparison: hasPrior
            ? { current: d.learners, prior: periods.prior.learners, basis: "prior quarter", tone: "success" }
            : undefined,
        },
        {
          surface: "plain",
          label: "Participating sites",
          value: d.sites,
          comparison: hasPrior ? { current: d.sites, prior: periods.prior.sites, basis: "prior quarter" } : undefined,
        },
        {
          surface: "plain",
          label: "Completion rate",
          value: d.completion + "%",
          target: { current: d.completion, value: 85, format: "percent", bullet: { maximum: 100 } },
          hint: "Selected cohort",
          comparison: hasPrior
            ? {
                current: d.completion,
                prior: periods.prior.completion,
                basis: "prior quarter",
                format: "percent",
                tone: "success",
              }
            : undefined,
        },
      ]}
      trend={trend}
      completionTrend={completionTrend}
      regions={regions}
      outcomes={outcomes}
      measureContext={measureContext}
      notice={notice ? "No new reporting notifications." : undefined}
      onDismissNotice={() => setNotice(false)}
      boundary="All values are fictional and intended to demonstrate dashboard composition, not real impact."
    />
  );
  return embedded ? (
    content
  ) : (
    <ProductShell
      groups={[
        {
          id: "main",
          label: "Workspace",
          items: [
            { id: "home", label: "Home", href: "#home", icon: <ProductIcon name="home" /> },
            {
              id: "report",
              label: "Reporting",
              href: "#report",
              icon: <ProductIcon name="reporting" />,
              current: true,
            },
            { id: "people", label: "People", href: "#people", icon: <ProductIcon name="people" /> },
            { id: "programs", label: "Programs", href: "#programs", icon: <ProductIcon name="program" /> },
            { id: "calendar", label: "Calendar", href: "#calendar", icon: <ProductIcon name="calendar" /> },
          ],
        },
        {
          id: "settings",
          label: "Administration",
          items: [{ id: "settings", label: "Settings", href: "#settings", icon: <ProductIcon name="settings" /> }],
        },
      ]}
      context={
        <Stack gap="none">
          <Typography as="p" variant="caption">
            National workspace
          </Typography>
          <Typography as="p" variant="caption" tone="muted">
            Executive reporting
          </Typography>
        </Stack>
      }
      actions={
        <Button size="icon" variant="ghost" aria-label="Reporting notifications" onClick={() => setNotice(!notice)}>
          <ProductIcon name="notifications" />
        </Button>
      }
    >
      {content}
    </ProductShell>
  );
}
