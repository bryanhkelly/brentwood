import { useState } from "react";
import {
  Button,
  Drawer,
  Field,
  Inline,
  MultiSelect,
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
import { historicalReport, historyPrograms, type HistoryTotals } from "./intelligence-history";

const metrics = [
  { id: "registrations", label: "Registrations", unit: "count", definition: "Archived registration records." },
  { id: "participants", label: "Distinct participants", unit: "count", definition: "Unique fictional person IDs within the selected period and programs." },
  { id: "started", label: "Started registrations", unit: "count", definition: "Registrations with at least one recorded activity." },
  { id: "reviewed", label: "Reviewed completions", unit: "count", definition: "Registrations with a reviewed completion decision." },
  { id: "rate", label: "Reviewed completion rate", unit: "percent", definition: "Reviewed completions divided by registrations in the same closed cohorts; withheld below five distinct participants." },
] as const;
const archiveAsOf = "2026-11-30";
function rangeLabel(months: readonly string[]) {
  return months.length ? months[0] + " to " + months[months.length - 1] : "Unavailable";
}

export function HistoricalIntelligence({ onReturn }: { onReturn: () => void }) {
  const [window, setWindow] = useState<3 | 6 | 12>(6);
  const [programs, setPrograms] = useState<string[]>([]);
  const [month, setMonth] = useState<string | null>(null);
  const [investigate, setInvestigate] = useState<string | null>(null);
  const report = historicalReport(window, programs);
  const selected = report.monthly.find((row) => row.id === month);
  const inspected = report.monthly.find((row) => row.id === investigate);
  const scope = programs.length
    ? historyPrograms.filter((program) => programs.includes(program.id)).map((program) => program.label).join(" · ")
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
  const measures: ReportWorkspaceMeasure[] = metrics.map((metric) => ({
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
  const visuals: ReportWorkspaceVisual[] = [metrics[0], metrics[3], metrics[4]].map((metric) => ({
    id: metric.id,
    spec: {
      kind: "trend",
      title: metric.label + " by month",
      description: "Closed cohort outcomes; select a month to highlight the coordinated visuals.",
      valueLabel: metric.label,
      format: metric.unit,
      points: report.monthly.map((row) => ({ id: row.id, label: row.label, value: row[metric.id] })),
    },
    context: context(metric),
    interaction: { selectedId: selected?.id ?? null, onSelectionChange: setMonth, onInvestigate: setInvestigate },
  }));
  const columns = [
    { id: "registrations", label: "Registrations", format: "count" as const, barMaximum: 120 },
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
        title="Participation trends"
        scope={scope}
        period={period}
        asOf={archiveAsOf}
        measures={measures}
        visuals={visuals}
        actions={<Button variant="outline" onClick={onReturn}>Return to current snapshot</Button>}
        notice={
          <Notice>
            Separate fictional historical cohorts, December 2025 through November 2026. These records are not live
            pilot activity or actual institutional results. Prior comparisons require a complete equal-length window.
          </Notice>
        }
        filters={
          <Inline>
            <Field label="Reporting period">
              <Select
                value={String(window)}
                onChange={(event) => {
                  setWindow(event.target.value === "3" ? 3 : event.target.value === "12" ? 12 : 6);
                  setMonth(null);
                  setInvestigate(null);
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
                onValueChange={setPrograms}
                placeholder="All archived programs"
              />
            </Field>
          </Inline>
        }
        filterSummary={selected ? "Focused month: " + selected.label + " · period totals unchanged" : "All selected months"}
        onReset={() => {
          setWindow(6);
          setPrograms([]);
          setMonth(null);
          setInvestigate(null);
        }}
        matrix={
          <Stack>
            <ReportMatrix
              title="Monthly cohort performance"
              columns={columns}
              rows={report.monthly.map((row) => ({
                id: row.id,
                label: row.label,
                values: values(row),
                onOpen: () => setInvestigate(row.id),
              }))}
              total={{ id: "total", label: "Selected period", values: values(report.current) }}
              selectedId={selected?.id ?? null}
              onSelectionChange={setMonth}
            />
            <ReportMatrix
              title="Program period comparison"
              columns={[
                { id: "registrations", label: "Registrations", format: "count" },
                { id: "prior", label: "Prior registrations", format: "count" },
                { id: "change", label: "Change", format: "signed-count" },
                { id: "rate", label: "Completion rate", format: "percent", barMaximum: 100 },
                { id: "rateChange", label: "Rate change", format: "percentage-points" },
              ]}
              rows={report.programs.map((program) => ({
                id: program.id,
                label: program.label,
                values: {
                  registrations: program.current.registrations,
                  prior: program.prior?.registrations ?? null,
                  change: program.prior ? program.current.registrations - program.prior.registrations : null,
                  rate: program.current.rate,
                  rateChange: program.current.rate !== null && program.prior?.rate != null
                    ? program.current.rate - program.prior.rate
                    : null,
                },
              }))}
            />
            <Typography as="p" tone="muted">
              Distinct people are recomputed across the selected period, not summed from monthly rows.
            </Typography>
          </Stack>
        }
      />
      <Drawer title={inspected?.label ?? "Monthly evidence"} open={!!inspected} onClose={() => setInvestigate(null)}>
        {inspected && (
          <Stack>
            <Typography as="p">{scope + " · " + inspected.label + " · Fictional closed cohorts"}</Typography>
            <ReportMatrix
              title="Selected month evidence"
              columns={columns}
              rows={[{ id: inspected.id, label: inspected.label, values: values(inspected) }]}
            />
            <Typography as="p" tone="muted">
              Counts are computed from archived registrations, recorded activities and reviewed completion decisions.
            </Typography>
          </Stack>
        )}
      </Drawer>
    </>
  );
}
