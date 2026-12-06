import { useRef, useState } from "react";
import {
  Button,
  Field,
  Grid,
  Inline,
  PageFrame,
  PageHeader,
  RecordFacts,
  ReportChart,
  Select,
  Stack,
  MetricCard,
  Typography,
  Panel,
  type ReportChartSpec,
  type ReportMeasureContext,
} from "../../index";

const regions = [
  { id: "west", label: "West", current: 120, prior: 100, currentCompleted: 90, priorCompleted: 70 },
  { id: "central", label: "Central", current: 85, prior: 75, currentCompleted: 68, priorCompleted: 54 },
  { id: "east", label: "East", current: 95, prior: 90, currentCompleted: 57, priorCompleted: 54 },
];
export function ReportExample() {
  const [period, setPeriod] = useState<"current" | "prior">("current");
  const [region, setRegion] = useState("all");
  const [order, setOrder] = useState<"descending" | "ascending">("descending");
  const [investigation, setInvestigation] = useState<string | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const changeScope = (id: string) => {
    setRegion(id);
    setInvestigation(null);
  };
  const investigated = regions.find((r) => r.id === investigation);
  const selected = regions.find((item) => item.id === region);
  const visible = selected ? [selected] : regions;
  const points = visible.map((item) => ({ id: item.id, label: item.label, value: item[period] }));
  const spec: ReportChartSpec = {
    kind: "comparison",
    title: "Participation by region",
    description:
      "Distinct participants across all authorized example regions; focus highlights a region without removing its peers.",
    valueLabel: "Participants",
    ranking: order,
    tableDetail: { bars: true },
    points: regions.map((item) => ({ id: item.id, label: item.label, value: item[period] })),
    axisMax: 150,
  };
  const completedKey = period === "current" ? "currentCompleted" : "priorCompleted";
  const completionSpec: ReportChartSpec = {
    kind: "comparison",
    title: "Completion rate by region",
    description: "Completed share of the same illustrative regional participants.",
    valueLabel: "Completion rate",
    format: "percent",
    axisMax: 100,
    ranking: order,
    tableDetail: { bars: true, targetGap: true },
    references: [{ id: "goal", kind: "target", label: "Target", value: 80 }],
    points: regions.map((item) => ({
      id: item.id,
      label: item.label,
      value: (item[completedKey] / item[period]) * 100,
    })),
  };
  const scopeTotal = points.reduce((sum, point) => sum + point.value, 0);
  const completion = (visible.reduce((sum, item) => sum + item[completedKey], 0) / scopeTotal) * 100;
  const measureContext: ReportMeasureContext = {
    id: "participants.distinct",
    definition: "Distinct participants in the selected reporting period",
    unit: "count",
    population: "Participants assigned to exactly one example region",
    aggregation: "Distinct count; regions disjoint in this example",
    scope: selected?.label ?? "All regions",
    period: period === "current" ? "November 2026" : "October 2026",
    timeBasis: "Monthly snapshot · Pacific time",
    asOf: period === "current" ? "November 30, 2026" : "October 31, 2026",
    source: "Fictional monthly reporting snapshots",
    verification: "Illustrative, not verified production evidence",
    missingValues: "Unavailable is not zero",
  };
  return (
    <PageFrame width="wide" aria-labelledby="analysis-title">
      <PageHeader
        titleId="analysis-title"
        eyebrow="Example reporting"
        title="Participation report"
        subtitle="Explore supplied evidence by reporting period and region."
      />
      <Stack gap="relaxed" className="mt-6">
        <Inline align="end" gap="standard">
          <Field label="Period">
            <Select value={period} onChange={(event) => setPeriod(event.target.value as typeof period)}>
              <option value="current">November 2026</option>
              <option value="prior">October 2026</option>
            </Select>
          </Field>
          <Field label="Region">
            <Select value={region} onChange={(event) => changeScope(event.target.value)}>
              <option value="all">All regions</option>
              {regions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Comparison order">
            <Select value={order} onChange={(event) => setOrder(event.target.value as typeof order)}>
              <option value="descending">Highest first</option>
              <option value="ascending">Lowest first</option>
            </Select>
          </Field>
          <Button variant="outline" disabled={region === "all"} onClick={() => changeScope("all")}>
            Clear region
          </Button>
        </Inline>
        <Grid columns={2} gap="standard">
          <MetricCard
            label="Participants in selected scope"
            value={scopeTotal}
            hint="Illustrative reported values"
            measureContext={measureContext}
          />
          <MetricCard
            label="Completion in selected scope"
            value={new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(completion) + "%"}
            hint={"Completed share · " + measureContext.scope}
            target={{ current: completion, value: 80, format: "percent", bullet: { maximum: 100 } }}
          />
        </Grid>
        <Grid columns={2} gap="relaxed">
          <ReportChart
            headingLevel="h2"
            spec={spec}
            measureContext={{ ...measureContext, scope: "All example regions" }}
            interaction={{
              selectedId: region === "all" ? null : region,
              onSelectionChange: (id) => changeScope(id ?? "all"),
              onInvestigate: (id) => {
                returnFocus.current = document.activeElement as HTMLElement;
                setRegion(id);
                setInvestigation(id);
              },
            }}
          />
          <ReportChart
            headingLevel="h2"
            spec={completionSpec}
            visualization="table"
            measureContext={{
              ...measureContext,
              id: "participants.completion",
              definition: "Completed participants divided by all participants in the same region and period",
              unit: "percent",
              aggregation: "Completed count divided by eligible participant count",
              scope: "All example regions",
            }}
            interaction={{
              selectedId: region === "all" ? null : region,
              onSelectionChange: (id) => changeScope(id ?? "all"),
            }}
          />
        </Grid>
        {investigated && (
          <Panel title={"Investigate " + investigated.label}>
            <Stack>
              <Typography as="p" variant="caption">
                Retained scope: {investigated.label} · {measureContext.period}
              </Typography>
              <RecordFacts
                columns={2}
                items={[
                  { label: "Source record", value: "Illustrative monthly regional snapshot" },
                  { label: "Participants", value: investigated[period] },
                  { label: "Evidence as of", value: measureContext.asOf },
                  { label: "Verification", value: measureContext.verification },
                ]}
              />
              <Button
                variant="outline"
                onClick={() => {
                  setInvestigation(null);
                  returnFocus.current?.focus();
                }}
              >
                Return to analysis
              </Button>
            </Stack>
          </Panel>
        )}
        <Panel title="Explore regional evidence">
          <Stack>
            {visible.map((item) => (
              <Inline key={item.id} justify="between">
                <Typography>{item.label}</Typography>
                <Button variant="outline" onClick={() => changeScope(item.id)} aria-label={"View region " + item.label}>
                  View region
                </Button>
              </Inline>
            ))}
          </Stack>
        </Panel>
        <Panel title="Report definitions">
          <RecordFacts
            columns={1}
            items={[
              { label: "Measure", value: "Distinct participants in the selected period." },
              { label: "Scope", value: selected?.label ?? "All regions" },
              { label: "Source", value: "Fictional monthly reporting snapshots." },
            ]}
          />
        </Panel>
      </Stack>
    </PageFrame>
  );
}
