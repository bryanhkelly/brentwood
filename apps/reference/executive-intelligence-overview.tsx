import { useState } from "react";
import {
  DashboardPanel,
  Field,
  Grid,
  Inline,
  Link,
  MetricCard,
  Notice,
  ReportMatrix,
  ReportWorkspace,
  Select,
  Stack,
  Typography,
  type ReportMeasureContext,
  type ReportWorkspaceMeasure,
  type ReportWorkspaceVisual,
} from "@becomuna/brentwood";
import { historicalReport, historyPrograms } from "./intelligence-history";
import { routes } from "./routes";

const metrics = [
  {
    id: "registrations",
    label: "Registrations",
    unit: "count",
    definition: "Registration records in the selected closed cohorts.",
  },
  {
    id: "participants",
    label: "Distinct learners",
    unit: "count",
    definition: "Unique people within the selected months and programs.",
  },
  {
    id: "reviewed",
    label: "Reviewed completions",
    unit: "count",
    definition: "Registration records with a reviewed completion decision.",
  },
  {
    id: "rate",
    label: "Completion rate",
    unit: "percent",
    definition:
      "Reviewed completions divided by registrations in the same cohorts; withheld below five distinct learners.",
  },
] as const;

export function ExecutiveIntelligenceOverview({
  navigate,
  currentRegistrations,
  currentReviewed,
  currentOfferings,
}: {
  navigate: (path: string) => void;
  currentRegistrations: number;
  currentReviewed: number | null;
  currentOfferings: number;
}) {
  const [months, setMonths] = useState<3 | 6 | 12>(6);
  const [program, setProgram] = useState("");
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<string | null>(null);
  const archive = historicalReport(months, program ? [program] : []);
  const range = archive.months[0] + " to " + archive.months[archive.months.length - 1];
  const priorRange = archive.prior
    ? archive.previous[0] + " to " + archive.previous[archive.previous.length - 1]
    : "No equal prior period";
  const scope = historyPrograms.find((row) => row.id === program)?.label ?? "National initiative cohorts";
  const context = (metric: (typeof metrics)[number]): ReportMeasureContext => ({
    id: "archive." + metric.id,
    definitionVersion: "fictional-history-v1",
    definition: metric.definition,
    unit: metric.unit,
    population: "Closed cohort registrations",
    aggregation: metric.definition,
    scope,
    period: range,
    timeBasis: "Registration cohort month",
    asOf: "2026-11-30",
    source: "Immutable registration, activity and review records",
    verification: "Archived records",
    missingValues: "Withheld or unavailable is not zero",
    comparison: priorRange,
  });
  const measures: ReportWorkspaceMeasure[] = metrics.map((metric) => ({
    id: metric.id,
    label: metric.label,
    value: archive.current[metric.id],
    context: context(metric),
    comparison: {
      current: archive.current[metric.id],
      prior: archive.prior?.[metric.id] ?? null,
      basis: priorRange,
      format: metric.unit,
    },
    trend: {
      label: metric.label + " by month",
      format: metric.unit,
      points: archive.monthly.map((row) => ({ label: row.label, value: row[metric.id] })),
    },
  }));
  const focusMonth = (id: string | null) => {
    setSelectedMonth(id);
    setSelectedProgram(null);
  };
  const focusProgram = (id: string | null) => {
    setSelectedProgram(id);
    setSelectedMonth(null);
  };
  const month = archive.monthly.find((row) => row.id === selectedMonth);
  const group = archive.programs.find((row) => row.id === selectedProgram);
  const detail = month ?? group?.current;
  const visuals: ReportWorkspaceVisual[] = [
    {
      id: "participation",
      span: "full",
      context: context(metrics[0]),
      spec: {
        kind: "trend",
        title: "Participation and reviewed outcomes",
        description: "Monthly registrations and reviewed completions in the selected closed cohorts.",
        valueLabel: "Registrations",
        points: archive.monthly.map((row) => ({ id: row.id, label: row.label, value: row.registrations })),
        comparisonSeries: [
          {
            id: "reviewed",
            label: "Reviewed completions",
            points: archive.monthly.map((row) => ({ id: row.id, label: row.label, value: row.reviewed })),
          },
        ],
      },
      interaction: { selectedId: selectedMonth, onSelectionChange: focusMonth, onInvestigate: focusMonth },
    },
    {
      id: "completion",
      context: context(metrics[3]),
      spec: {
        kind: "trend",
        title: "Completion rate over time",
        description: "Reviewed completions divided by registrations in each closed month.",
        valueLabel: "Completion rate",
        format: "percent",
        axisDomain: [0, 100],
        points: archive.monthly.map((row) => ({ id: row.id, label: row.label, value: row.rate })),
      },
      interaction: { selectedId: selectedMonth, onSelectionChange: focusMonth, onInvestigate: focusMonth },
    },
    {
      id: "program-reach",
      context: context(metrics[0]),
      spec: {
        kind: "comparison",
        title: "Registrations by program",
        description: "Registration records within the selected reporting period.",
        valueLabel: "Registrations",
        points: archive.programs.map((row) => ({ id: row.id, label: row.label, value: row.current.registrations })),
      },
      interaction: { selectedId: selectedProgram, onSelectionChange: focusProgram, onInvestigate: focusProgram },
    },
  ];
  const totals = (row: typeof archive.current) => ({
    registrations: row.registrations,
    participants: row.participants,
    reviewed: row.reviewed,
    rate: row.rate,
  });
  const resetFocus = () => {
    setSelectedMonth(null);
    setSelectedProgram(null);
  };
  const delta = archive.prior ? archive.current.registrations - archive.prior.registrations : null;
  return (
    <ReportWorkspace
      title="National executive overview"
      scope={scope}
      period={range}
      asOf="2026-11-30"
      sections={[
        { id: "intelligence", label: "Overview", onOpen: () => navigate(routes.intelligence.path) },
        { id: "analysis", label: "Participation", onOpen: () => navigate(routes.analysis.path) },
        { id: "reports", label: "Operations", onOpen: () => navigate(routes.reports.path) },
        { id: "impact", label: "Outcomes", onOpen: () => navigate(routes.impact.path) },
        { id: "geography", label: "Geography", onOpen: () => navigate(routes.geography.path) },
        { id: "funding", label: "Funding", onOpen: () => navigate(routes.funding.path) },
      ]}
      activeSection="intelligence"
      measures={measures}
      visuals={visuals}
      highlights={[
        {
          id: "reach",
          label: "Participation",
          detail:
            delta === null
              ? "No comparable prior period is available."
              : Math.abs(delta).toLocaleString() +
                (delta >= 0 ? " more" : " fewer") +
                " registrations than the preceding equal period.",
        },
        {
          id: "outcomes",
          label: "Reviewed outcomes",
          detail:
            archive.current.rate === null
              ? "Completion rate is unavailable for this population."
              : archive.current.rate.toFixed(1) + "% of registrations have a reviewed completion decision.",
        },
        {
          id: "started",
          label: "Learning activity",
          detail:
            archive.current.started.toLocaleString() +
            " of " +
            archive.current.registrations.toLocaleString() +
            " registrations have recorded activity.",
        },
      ]}
      filters={
        <Stack gap="standard">
          <Field label="Reporting period">
            <Select
              value={String(months)}
              onChange={(event) => {
                setMonths(event.target.value === "3" ? 3 : event.target.value === "12" ? 12 : 6);
                resetFocus();
              }}
            >
              <option value="3">Last 3 closed months</option>
              <option value="6">Last 6 closed months</option>
              <option value="12">Last 12 closed months</option>
            </Select>
          </Field>
          <Field label="Program">
            <Select
              value={program}
              onChange={(event) => {
                setProgram(event.target.value);
                resetFocus();
              }}
            >
              <option value="">All archived programs</option>
              {historyPrograms.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.label}
                </option>
              ))}
            </Select>
          </Field>
        </Stack>
      }
      filterSummary={
        month
          ? "Focused month: " + month.label + " · period totals unchanged"
          : group
            ? "Focused program: " + group.label + " · period totals unchanged"
            : undefined
      }
      onReset={() => {
        setMonths(6);
        setProgram("");
        resetFocus();
      }}
      detail={
        detail
          ? {
              id: month?.id ?? group!.id,
              title: month?.label ?? group!.label,
              content: (
                <Stack gap="compact">
                  <Typography as="p">Registrations: {detail.registrations}</Typography>
                  <Typography as="p">Distinct learners: {detail.participants}</Typography>
                  <Typography as="p">Reviewed completions: {detail.reviewed}</Typography>
                  <Typography as="p">
                    Completion rate: {detail.rate === null ? "Unavailable" : detail.rate.toFixed(1) + "%"}
                  </Typography>
                  <Typography as="p" tone="muted">
                    Closed cohorts. Period totals are unchanged by visual focus.
                  </Typography>
                </Stack>
              ),
              onClear: resetFocus,
            }
          : undefined
      }
      matrix={
        <ReportMatrix
          title="Program outcomes"
          columns={[
            { id: "registrations", label: "Registrations", format: "count" },
            { id: "participants", label: "Distinct learners", format: "count" },
            { id: "reviewed", label: "Reviewed completions", format: "count" },
            { id: "rate", label: "Completion rate", format: "percent", barMaximum: 100 },
          ]}
          rows={archive.programs.map((row) => ({
            id: row.id,
            label: row.label,
            values: totals(row.current),
            onOpen: () => focusProgram(row.id),
          }))}
          total={{ id: "total", label: "Selected period", values: totals(archive.current) }}
          selectedId={selectedProgram}
          onSelectionChange={focusProgram}
        />
      }
      footer={
        <DashboardPanel
          title="Current participation"
          description="Separate browser-local operational snapshot. Historical filters do not apply."
        >
          <Grid columns={3} gap="compact">
            <MetricCard surface="plain" label="National initiative registrations" value={currentRegistrations} />
            <MetricCard
              surface="plain"
              label="National initiative completions"
              value={currentReviewed ?? "Unavailable"}
            />
            <MetricCard surface="plain" label="National initiatives" value={currentOfferings} />
          </Grid>
          <Inline>
            <Link href={"#" + routes.executiveDashboard.path}>Executive dashboard</Link>
            <Link href={"#" + routes.reportCenter.path}>Report center</Link>
          </Inline>
        </DashboardPanel>
      }
      dataLabel="Historical archive"
      notice={
        <Notice>
          Archived national cohorts are distinct from the current operational snapshot is separate; prior comparisons
          require an equally long closed period.
        </Notice>
      }
    />
  );
}
