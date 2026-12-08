import { useState } from "react";
import {
  Button,
  Drawer,
  Field,
  Inline,
  MultiSelect,
  Notice,
  ReportMatrix,
  ReportHeatmap,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHead,
  ReportWorkspace,
  Select,
  Stack,
  Typography,
  type ReportMeasureContext,
  type ReportWorkspaceMeasure,
  type ReportWorkspaceVisual,
} from "@becomuna/brentwood";
import { routes } from "./routes";
import {
  historicalReport,
  historyPrograms,
  historyCohorts,
  historyMonthEvidence,
  historyTotals,
  type HistoryTotals,
} from "./intelligence-history";

const metrics = [
  { id: "registrations", label: "Registrations", unit: "count", definition: "Archived registration records." },
  {
    id: "participants",
    label: "Distinct participants",
    unit: "count",
    definition: "Unique fictional person IDs within the selected period and programs.",
  },
  {
    id: "started",
    label: "Started registrations",
    unit: "count",
    definition: "Registrations with at least one recorded activity.",
  },
  {
    id: "reviewed",
    label: "Reviewed completions",
    unit: "count",
    definition: "Registrations with a reviewed completion decision.",
  },
  {
    id: "rate",
    label: "Reviewed completion rate",
    unit: "percent",
    definition:
      "Reviewed completions divided by registrations in the same closed cohorts; withheld below five distinct participants.",
  },
] as const;
const archiveAsOf = "2026-11-30";
function rangeLabel(months: readonly string[]) {
  return months.length ? months[0] + " to " + months[months.length - 1] : "Unavailable";
}

export function HistoricalIntelligence({
  onReturn,
  onNavigate,
}: {
  onReturn: () => void;
  onNavigate: (path: string) => void;
}) {
  const [window, setWindow] = useState<3 | 6 | 12>(6);
  const [programs, setPrograms] = useState<string[]>([]);
  const [month, setMonth] = useState<string | null>(null);
  const [investigate, setInvestigate] = useState<string | null>(null);
  const [evidenceProgram, setEvidenceProgram] = useState<string | null>(null);
  const [section, setSection] = useState("trends");
  const [cohortCell, setCohortCell] = useState<{ rowId: string; columnId: string } | null>(null);
  const [recordPage, setRecordPage] = useState(0);
  const [recordsOpen, setRecordsOpen] = useState(false);
  const report = historicalReport(window, programs);
  const cohorts = historyCohorts(window, programs);
  const cohort = cohorts.find((row) => row.id === cohortCell?.rowId);
  const cell = cohort?.cells[Number(cohortCell?.columnId)];
  const selected = report.monthly.find((row) => row.id === month);
  const inspected = report.monthly.find((row) => row.id === investigate);
  const sourceRecords = inspected
    ? historyMonthEvidence(inspected.id, evidenceProgram ? [evidenceProgram] : programs)
    : [];
  const evidenceTotals = historyTotals(sourceRecords);
  const pageSize = 15;
  const currentPage = Math.min(recordPage, Math.max(0, Math.ceil(sourceRecords.length / pageSize) - 1));
  const focusMonth = (id: string | null) => {
    setMonth(id);
    setInvestigate(null);
    setEvidenceProgram(null);
    setRecordsOpen(false);
  };
  const inspectMonth = (id: string, programId: string | null = null) => {
    setRecordPage(0);
    setRecordsOpen(false);
    setEvidenceProgram(programId);
    setInvestigate(id);
  };
  const scope = programs.length
    ? historyPrograms
        .filter((program) => programs.includes(program.id))
        .map((program) => program.label)
        .join(" · ")
    : "Archived national initiative cohorts";
  const period = rangeLabel(report.months);
  function context(metric: (typeof metrics)[number]): ReportMeasureContext {
    return {
      id: "archive." + metric.id,
      definitionVersion: "fictional-history-v1",
      definition: metric.definition,
      unit: metric.unit,
      population: "Closed fictional cohort registrations",
      aggregation: metric.definition,
      scope,
      period,
      timeBasis: "Registration cohort month; all archived activity and reviewed outcomes occur in the same month.",
      asOf: archiveAsOf,
      source: "Immutable synthetic delivery, registration, activity and review records",
      verification: "Fictional archive, independent of the live reference pilot",
      missingValues: "Missing prior periods and withheld rates are unavailable, not zero.",
      comparison: report.prior ? rangeLabel(report.previous) : "No equally long prior period in archive",
    };
  }
  const measures: ReportWorkspaceMeasure[] = metrics
    .filter((metric) => metric.id !== "started")
    .map((metric) => ({
      id: metric.id,
      label: metric.label,
      value: report.current[metric.id],
      context: context(metric),
      comparison: {
        current: report.current[metric.id],
        prior: report.prior?.[metric.id] ?? null,
        basis: rangeLabel(report.previous),
        format: metric.unit,
      },
      trend: {
        label: metric.label + " by month",
        points: report.monthly.map((row) => ({ label: row.label, value: row[metric.id] })),
        format: metric.unit,
      },
    }));
  const visuals: ReportWorkspaceVisual[] = [metrics[0], metrics[4]].map((metric) => ({
    id: metric.id,
    span: metric.id === "registrations" ? "full" : "half",
    spec: {
      kind: "trend",
      title: metric.label + " by month",
      description: "Closed cohort outcomes; select a month to highlight the coordinated visuals.",
      valueLabel: metric.label,
      format: metric.unit,
      points: report.monthly.map((row) => ({ id: row.id, label: row.label, value: row[metric.id] })),
      ...(metric.id === "registrations"
        ? {
            comparisonSeries: [
              {
                id: "reviewed",
                label: "Reviewed completions",
                points: report.monthly.map((row) => ({ id: row.id, label: row.label, value: row.reviewed })),
              },
            ],
          }
        : {}),
    },
    context: context(metric),
    interaction: { selectedId: selected?.id ?? null, onSelectionChange: focusMonth, onInvestigate: inspectMonth },
  }));
  visuals.push({
    id: "volume-rate",
    span: "half",
    spec: {
      kind: "scatter",
      title: "Registration volume and completion rate",
      description: "Each point is one closed month; association does not establish cause.",
      xLabel: "Registrations",
      xFormat: "count",
      xMax: 124,
      valueLabel: "Reviewed completion rate",
      format: "percent",
      axisMax: 100,
      points: report.monthly.map((row) => ({ id: row.id, label: row.label, x: row.registrations, value: row.rate })),
    },
    context: context(metrics[4]),
    interaction: { selectedId: selected?.id ?? null, onSelectionChange: focusMonth, onInvestigate: inspectMonth },
  });
  if (report.prior) {
    visuals.push({
      id: "registration-bridge",
      spec: {
        kind: "waterfall",
        title: "Registration change by program",
        description: "Prior registrations plus each program's change reconcile to current registrations.",
        valueLabel: "Registration records",
        points: [
          { id: "prior", label: "Prior period", value: report.prior.registrations },
          ...report.programs.map((program) => ({
            id: program.id,
            label: program.label,
            value: program.current.registrations - (program.prior?.registrations ?? 0),
          })),
          { id: "current", label: "Current period", value: report.current.registrations },
        ],
      },
      context: context(metrics[0]),
    });
  }
  const programVisuals: ReportWorkspaceVisual[] = report.programs.map((program) => ({
    id: "program-" + program.id,
    spec: {
      kind: "trend",
      title: program.label,
      description: "Monthly reviewed completion rate; shared 0–100% scale.",
      valueLabel: "Reviewed completion rate",
      format: "percent",
      axisDomain: [0, 100],
      points: program.monthly.map((row) => ({ id: row.id, label: row.label, value: row.rate })),
    },
    context: { ...context(metrics[4]), scope: program.label },
    interaction: {
      selectedId: selected?.id ?? null,
      onSelectionChange: focusMonth,
      onInvestigate: (id) => inspectMonth(id, program.id),
    },
  }));
  const bridge = visuals.find((visual) => visual.id === "registration-bridge");
  const columns = [
    { id: "registrations", label: "Registrations", format: "count" as const, barMaximum: 124 },
    { id: "participants", label: "Participants", format: "count" as const },
    { id: "reviewed", label: "Reviewed completions", format: "count" as const },
    { id: "rate", label: "Completion rate", format: "percent" as const, barMaximum: 100 },
  ];
  const values = (row: HistoryTotals) => ({
    registrations: row.registrations,
    participants: row.participants,
    reviewed: row.reviewed,
    rate: row.rate,
  });
  return (
    <>
      <ReportWorkspace
        title={
          section === "programs"
            ? "Program comparison"
            : section === "cohorts"
              ? "Repeat participation"
              : "Participation trends"
        }
        eyebrow="Intelligence · fictional archive"
        scope={scope}
        period={period}
        asOf={archiveAsOf}
        measures={measures}
        sections={[
          { id: "overview", label: "Overview", onOpen: () => onNavigate(routes.intelligence.path) },
          ...[
            { id: "trends", label: "Participation trends" },
            { id: "programs", label: "Program comparison" },
            { id: "cohorts", label: "Repeat participation" },
          ].map((item) => ({
            ...item,
            onOpen: () => {
              setSection(item.id);
              setInvestigate(null);
              setEvidenceProgram(null);
              setRecordsOpen(false);
            },
          })),
          { id: "current", label: "Current participation", onOpen: onReturn },
          { id: "operations", label: "Operations", onOpen: () => onNavigate(routes.reports.path) },
          { id: "outcomes", label: "Outcomes", onOpen: () => onNavigate(routes.impact.path) },
          { id: "geography", label: "Geography", onOpen: () => onNavigate(routes.geography.path) },
          { id: "funding", label: "Funding", onOpen: () => onNavigate(routes.funding.path) },
        ]}
        activeSection={section}
        visuals={
          section === "trends"
            ? visuals.filter((visual) => visual.id !== "registration-bridge")
            : section === "programs"
              ? [...programVisuals, ...(bridge ? [{ ...bridge, span: "full" as const }] : [])]
              : []
        }
        highlights={[
          {
            id: "participation",
            label: report.current.registrations.toLocaleString() + " registrations",
            detail: report.prior
              ? (report.current.registrations - report.prior.registrations).toLocaleString() +
                " net change versus the preceding equal period."
              : "No equal-length preceding period is available.",
          },
          {
            id: "outcomes",
            label: report.current.reviewed.toLocaleString() + " reviewed completions",
            detail:
              report.current.rate === null
                ? "Completion rate unavailable."
                : report.current.rate.toFixed(1) + "% of registrations have reviewed completion decisions.",
          },
        ]}
        detail={
          inspected || selected
            ? {
                id: (inspected ? (evidenceProgram ?? "all") : "all") + ":" + (inspected ?? selected)!.id,
                title: (inspected ?? selected)!.label,
                content: (
                  <Stack gap="compact">
                    <Typography as="p" tone="muted">
                      {inspected && evidenceProgram
                        ? historyPrograms.find((program) => program.id === evidenceProgram)?.label
                        : scope}
                    </Typography>
                    <Typography as="p">
                      Registrations: {(inspected ? evidenceTotals : selected!).registrations}
                    </Typography>
                    <Typography as="p">
                      Reviewed completions: {(inspected ? evidenceTotals : selected!).reviewed}
                    </Typography>
                    <Typography as="p" tone="muted">
                      Fictional closed cohort records. Period totals remain unchanged.
                    </Typography>
                  </Stack>
                ),
                onClear: () => focusMonth(null),
                onOpenRecords: () => {
                  if (!inspected && selected) inspectMonth(selected.id);
                  setRecordsOpen(true);
                },
              }
            : undefined
        }
        dataLabel="Fictional historical archive"
        notice={
          <Notice>
            Separate fictional historical cohorts, December 2025 through November 2026. These records are not live pilot
            activity or actual institutional results. Prior comparisons require a complete equal-length window.
          </Notice>
        }
        filters={
          <Inline>
            <Field label="Reporting period">
              <Select
                value={String(window)}
                onChange={(event) => {
                  setRecordsOpen(false);
                  setWindow(event.target.value === "3" ? 3 : event.target.value === "12" ? 12 : 6);
                  setMonth(null);
                  setInvestigate(null);
                  setCohortCell(null);
                }}
              >
                <option value="3">Last 3 closed months</option>
                <option value="6">Last 6 closed months</option>
                <option value="12">Last 12 closed months</option>
              </Select>
            </Field>
            <Field label="Programs">
              <MultiSelect
                options={historyPrograms.map((program) => ({ value: program.id, label: program.label }))}
                value={programs}
                onValueChange={(ids) => {
                  setRecordsOpen(false);
                  setPrograms(ids);
                  setMonth(null);
                  setEvidenceProgram(null);
                  setCohortCell(null);
                  setRecordPage(0);
                  setInvestigate(null);
                }}
                placeholder="All archived programs"
              />
            </Field>
          </Inline>
        }
        filterSummary={selected ? "Focused month: " + selected.label + " · period totals unchanged" : undefined}
        onReset={() => {
          setRecordsOpen(false);
          setWindow(6);
          setPrograms([]);
          setMonth(null);
          setInvestigate(null);
          setCohortCell(null);
          setRecordPage(0);
        }}
        matrix={
          <Stack>
            {section === "trends" && (
              <ReportMatrix
                title="Monthly cohort performance"
                columns={columns}
                rows={report.monthly.map((row) => ({
                  id: row.id,
                  label: row.label,
                  values: values(row),
                  onOpen: () => inspectMonth(row.id),
                }))}
                total={{ id: "total", label: "Selected period", values: values(report.current) }}
                selectedId={selected?.id ?? null}
                onSelectionChange={focusMonth}
              />
            )}
            {section === "programs" && (
              <>
                <ReportMatrix
                  title="Program period comparison"
                  columns={[
                    { id: "registrations", label: "Registrations", format: "count" },
                    { id: "prior", label: "Prior registrations", format: "count" },
                    { id: "change", label: "Change", format: "signed-count" },
                    { id: "rate", label: "Completion rate", format: "percent", barMaximum: 100 },
                    {
                      id: "rateChange",
                      label: "Rate change",
                      format: "percentage-points",
                      colorScale: {
                        kind: "diverging",
                        format: "percentage-points",
                        breaks: [10, 100],
                        basis: "Current minus prior; not a performance judgment",
                      },
                    },
                  ]}
                  rows={report.programs.map((program) => ({
                    id: program.id,
                    label: program.label,
                    values: {
                      registrations: program.current.registrations,
                      prior: program.prior?.registrations ?? null,
                      change: program.prior ? program.current.registrations - program.prior.registrations : null,
                      rate: program.current.rate,
                      rateChange:
                        program.current.rate !== null && program.prior?.rate != null
                          ? program.current.rate - program.prior.rate
                          : null,
                    },
                  }))}
                />
                <ReportMatrix
                  title="Program and month decomposition"
                  columns={columns}
                  rows={report.programs.map((program) => ({
                    id: program.id,
                    label: program.label,
                    values: values(program.current),
                    children: program.monthly.map((row) => ({
                      id: program.id + ":" + row.id,
                      label: row.label,
                      values: values(row),
                      onOpen: () => inspectMonth(row.id, program.id),
                    })),
                  }))}
                  total={{ id: "total", label: "Selected period", values: values(report.current) }}
                />
              </>
            )}
            {section === "cohorts" && (
              <>
                <ReportHeatmap
                  headingLevel="h2"
                  spec={{
                    title: "Repeat registration by first observed cohort",
                    description:
                      "Share of distinct people in each first-observed cohort registering in the exact elapsed month. Blank cells are unavailable or not yet observed.",
                    rowLabel: "First observed month",
                    columnLabel: "Months since first registration",
                    columns: Array.from({ length: window }, (_, i) => ({ id: String(i), label: "M" + i })),
                    rows: cohorts.map((row) => ({
                      id: row.id,
                      label: row.label,
                      values: row.cells.map((entry) => entry.rate),
                    })),
                    colorScale: {
                      kind: "sequential",
                      format: "percent",
                      breaks: [25, 50, 75, 100],
                      basis: "Fixed percentage of first-observed distinct cohort",
                    },
                  }}
                  interaction={{ selected: cohortCell, onSelectionChange: setCohortCell }}
                  measureContext={{
                    ...context(metrics[4]),
                    id: "archive.repeat-registration-rate",
                    definition:
                      "Distinct cohort people registering again in the exact elapsed month divided by distinct cohort people.",
                    population: "First observed archive cohort in selected program families",
                    aggregation:
                      "Distinct person IDs; cohort membership defined across full archive before date-window selection",
                    timeBasis: "First observed month and elapsed registration month",
                    missingValues: "Future unobserved months and cohorts with fewer than five people are unavailable.",
                  }}
                />
                {cohort && cell && (
                  <Stack gap="compact">
                    <Typography as="p">{cohort.label + " · " + (cell.observedMonth ?? "Unobserved month")}</Typography>
                    <ReportMatrix
                      title="Focused cohort evidence"
                      columns={[
                        { id: "size", label: "Cohort people", format: "count" },
                        { id: "returning", label: "Registered in month", format: "count" },
                        { id: "rate", label: "Share", format: "percent" },
                      ]}
                      rows={[
                        {
                          id: cohort.id,
                          label: cohort.label,
                          values: { size: cohort.size, returning: cell.returning, rate: cell.rate },
                        },
                      ]}
                    />
                    <Typography as="p" tone="muted">
                      First observed is not lifetime acquisition. Repeat registration is not continuous retention or
                      learning completion.
                    </Typography>
                  </Stack>
                )}
              </>
            )}
            <Typography as="p" tone="muted">
              Distinct people are recomputed across the selected period, not summed from monthly rows.
            </Typography>
          </Stack>
        }
      />
      <Drawer
        title={inspected?.label ?? "Monthly evidence"}
        open={!!inspected && recordsOpen}
        onClose={() => setRecordsOpen(false)}
      >
        {inspected && (
          <Stack>
            <Typography as="p">
              {(evidenceProgram ? historyPrograms.find((program) => program.id === evidenceProgram)?.label : scope) +
                " · " +
                inspected.label +
                " · Fictional closed cohorts"}
            </Typography>
            <ReportMatrix
              title="Selected month evidence"
              columns={columns}
              rows={[{ id: inspected.id, label: inspected.label, values: values(evidenceTotals) }]}
            />
            <Typography as="p" tone="muted">
              Counts are computed from archived registrations, recorded activities and reviewed completion decisions.
            </Typography>
            <Typography as="h3" variant="subheading">
              Underlying fictional registration records
            </Typography>
            <Table
              aria-label="Archived registration evidence"
              scrollLabel="Archived registration evidence"
              density="compact"
            >
              <TableHeader>
                <TableRow>
                  <TableHead>Registration ID</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Activities</TableHead>
                  <TableHead>Reviewed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sourceRecords.slice(currentPage * pageSize, (currentPage + 1) * pageSize).map((record) => (
                  <TableRow key={record.id}>
                    <TableRowHead>{record.id}</TableRowHead>
                    <TableCell>{historyPrograms.find((program) => program.id === record.programId)?.label}</TableCell>
                    <TableCell>{record.registeredAt}</TableCell>
                    <TableCell>{record.activities.length}</TableCell>
                    <TableCell>{record.reviewedAt ?? "Not reviewed"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Inline justify="between">
              <Typography as="p" tone="muted">
                {sourceRecords.length
                  ? currentPage * pageSize +
                    1 +
                    "–" +
                    Math.min(sourceRecords.length, (currentPage + 1) * pageSize) +
                    " of " +
                    sourceRecords.length
                  : "No source records"}
              </Typography>
              <Inline>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 0}
                  onClick={() => setRecordPage(currentPage - 1)}
                >
                  Previous records
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={(currentPage + 1) * pageSize >= sourceRecords.length}
                  onClick={() => setRecordPage(currentPage + 1)}
                >
                  Next records
                </Button>
              </Inline>
            </Inline>
          </Stack>
        )}
      </Drawer>
    </>
  );
}
