import { useState } from "react";
import {
  Button,
  Field,
  GeographicReport,
  Grid,
  PageFrame,
  PageHeader,
  RecordFacts,
  ReportChart,
  ReportGeographyFilter,
  Select,
  Stack,
  MetricCard,
  Panel,
  type GeographicRegion,
  type ReportMeasureContext,
} from "../../index";

// Fictional, non-geographic schematic paths. Production supplies vetted projected geometry.
const regions: readonly (GeographicRegion & { eligible: number | null })[] = [
  { id: "north", label: "North example market", value: 42, eligible: 60, path: "M10 10 L180 10 L170 110 L10 100 Z" },
  { id: "south", label: "South example market", value: 0, eligible: 25, path: "M10 110 L170 120 L180 210 L10 210 Z" },
  {
    id: "east",
    label: "East example market",
    value: 18,
    eligible: 40,
    path: "M190 10 L320 20 L320 210 L190 210 L180 110 Z",
  },
  { id: "unknown", label: "Market not resolved", value: null, eligible: null },
];
export function GeographicExample() {
  const [scope, setScope] = useState("");
  const [metric, setMetric] = useState<"coverage" | "gap">("coverage");
  const target = 60;
  const selected = regions.find((region) => region.id === scope);
  const coverage = (region: (typeof regions)[number]) =>
    region.value !== null && region.eligible !== null && region.eligible > 0
      ? (region.value / region.eligible) * 100
      : null;
  const mapRegions = regions.map((region) => ({
    ...region,
    value: coverage(region) === null ? null : coverage(region)! - (metric === "gap" ? target : 0),
  }));
  const resolved = regions.filter((r) => r.value !== null && r.eligible !== null);
  const totalSites = resolved.reduce((sum, r) => sum + r.value!, 0),
    totalEligible = resolved.reduce((sum, r) => sum + r.eligible!, 0);
  const selectedCoverage = selected ? coverage(selected) : (totalSites / totalEligible) * 100;
  const measureContext: ReportMeasureContext = {
    id: metric === "coverage" ? "sites.coverage" : "sites.coverage-gap",
    definition:
      metric === "coverage"
        ? "Reporting sites divided by eligible sites in the same market"
        : "Coverage percentage less the illustrative 60% benchmark",
    unit: metric === "coverage" ? "percent" : "percentage-points",
    population: "Example sites with reported market assignments",
    aggregation: "Reporting sites divided by eligible sites; gap is percentage-point difference",
    scope: "All authorized example markets",
    period: "November 2026",
    timeBasis: "Current delivery geography; monthly snapshot, Pacific time",
    asOf: "November 30, 2026",
    source: "Fictional monthly site snapshot",
    verification: "Schematic only; not production evidence",
    missingValues: "Unresolved or unreported markets are not measured zero",
  };
  return (
    <PageFrame width="wide" aria-labelledby="geo-title">
      <PageHeader
        titleId="geo-title"
        title="Geographic opportunity intelligence"
        eyebrow="Example national reporting"
        subtitle="Explore fictional market-level delivery evidence, not participant residence."
      />
      <Stack gap="relaxed" className="mt-6">
        <Grid columns={2} align="start" gap="standard">
          <ReportGeographyFilter
            value={scope}
            onChange={setScope}
            options={regions.map((region) => ({
              id: region.id,
              label: region.label,
              group: region.id === "unknown" ? "Resolution" : "Example markets",
            }))}
            basis="Current delivery geography · not a historical participant location."
          />
          <Field label="Map measure">
            <Select value={metric} onChange={(event) => setMetric(event.target.value as typeof metric)}>
              <option value="coverage">Reporting coverage</option>
              <option value="gap">Coverage gap vs benchmark</option>
            </Select>
          </Field>
        </Grid>
        <Grid columns={3} gap="standard">
          <MetricCard
            label="Reporting sites"
            value={selected ? (selected.value ?? "Unavailable") : totalSites}
            emphasis="hero"
            hint="Resolved markets only"
          />
          <MetricCard
            label="Eligible sites"
            value={selected ? (selected.eligible ?? "Unavailable") : totalEligible}
            hint="Illustrative eligible population"
          />
          <MetricCard
            label="Reporting coverage"
            value={
              selectedCoverage === null
                ? "Unavailable"
                : new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(selectedCoverage) + "%"
            }
            target={{ current: selectedCoverage, value: target, format: "percent", bullet: { maximum: 100 } }}
          />
        </Grid>
        <Grid columns={2} gap="relaxed">
          <Panel title="Delivery evidence">
            <GeographicReport
              title="Market coverage"
              regions={mapRegions}
              selected={scope}
              onSelect={setScope}
              viewBox="0 0 330 220"
              metricLabel={metric === "coverage" ? "Coverage" : "Gap"}
              measureContext={measureContext}
              colorScale={
                metric === "coverage"
                  ? {
                      kind: "sequential",
                      breaks: [25, 50, 75, 100],
                      format: "percent",
                      basis: "Reporting sites divided by eligible sites",
                    }
                  : {
                      kind: "diverging",
                      breaks: [20, 100],
                      format: "percentage-points",
                      basis: "Coverage minus 60% benchmark",
                    }
              }
              source="Fictional schematic only; not actual geographic boundaries. Example reporting snapshot: November 2026."
            />
          </Panel>
          <Panel
            title="Selected reporting scope"
            actions={
              <Button variant="outline" disabled={!scope} onClick={() => setScope("")}>
                Clear geography
              </Button>
            }
          >
            <Stack>
              <RecordFacts
                items={[
                  { label: "Scope", value: selected?.label ?? "All authorized geographies" },
                  {
                    label: "Reporting sites",
                    value: selected ? (selected.value ?? "Not reported") : totalSites + " (reported only)",
                  },
                  { label: "Eligible sites", value: selected ? (selected.eligible ?? "Unavailable") : totalEligible },
                  {
                    label: "Coverage",
                    value: selectedCoverage === null ? "Coverage unavailable" : selectedCoverage.toFixed(1) + "%",
                  },
                  { label: "Basis", value: "Current site delivery" },
                  { label: "Source", value: "Fictional monthly snapshot" },
                ]}
              />
            </Stack>
          </Panel>
        </Grid>
        <ReportChart
          headingLevel="h2"
          visualization="table"
          spec={{
            kind: "comparison",
            title: "Market opportunity scorecard",
            description:
              "Ranked by remaining eligible sites not yet represented in the reporting snapshot; not a prediction of demand.",
            valueLabel: "Eligible sites not reporting",
            ranking: "descending",
            axisMax: 60,
            tableDetail: { bars: true },
            points: regions.map((region) => ({
              id: region.id,
              label: region.label,
              value: region.value === null || region.eligible === null ? null : region.eligible - region.value,
            })),
          }}
          interaction={{ selectedId: scope || null, onSelectionChange: (id) => setScope(id ?? "") }}
        />
      </Stack>
    </PageFrame>
  );
}
