import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  PageFrame,
  PageHeader,
  Grid,
  Stack,
  Field,
  Select,
  StatCard,
  ReportChart,
  WorkspacePanel,
  RecordFacts,
  WorkspaceNotice,
  Button,
  DirectoryTable,
  StatusBadge,
  type ReportMeasureContext,
  type ReportChartSpec,
} from "../../index";

const meta = {
  id: "reference-institutional-integration",
  title: "07 Reference experiences/Institutional intelligence",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
type Family = "executive" | "geography" | "funding" | "impact";
const titles: Record<Family, string> = {
  executive: "National executive dashboard",
  geography: "Geographic opportunity intelligence",
  funding: "National partnerships & funding",
  impact: "Community impact report",
};
const regions = [
  { id: "west", label: "West" },
  { id: "central", label: "Central" },
  { id: "east", label: "East" },
];
const fixtures = {
  executive: {
    labels: ["Active sites", "Distinct learners", "Completed learners"],
    unit: "count" as const,
    values: [
      [8, 12, 5],
      [160, 240, 100],
      [120, 180, 75],
    ],
    definition: "Distinct learners with an active enrollment during the period; deduplicated at the authorized scope.",
  },
  geography: {
    labels: ["Eligible sites", "Active sites", "Unserved eligible sites"],
    unit: "count" as const,
    values: [
      [40, 60, 25],
      [8, 12, 5],
      [32, 48, 20],
    ],
    definition:
      "Eligible sites under the illustrative market definition, excluding locations without a verified site identity.",
  },
  funding: {
    labels: ["Awards", "Disbursements received", "Disbursements reconciled"],
    unit: "usd" as const,
    values: [
      [50000, 75000, 25000],
      [30000, 45000, 15000],
      [25000, 40000, 10000],
    ],
    definition: "Award amount, received funds and reconciled funds are separate observations; amounts in USD.",
  },
  impact: {
    labels: ["Distinct participants", "Completed learners", "Measured outcomes"],
    unit: "count" as const,
    values: [
      [160, 240, 100],
      [120, 180, 75],
      [80, 120, 50],
    ],
    definition:
      "Distinct people with a qualifying participation record; completion and measured outcomes use independent definitions.",
  },
};
function Institutional({ family }: { family: Family }) {
  const [scope, setScope] = useState("all");
  const [period, setPeriod] = useState("current");
  const [focus, setFocus] = useState<string | null>(null);
  const [investigation, setInvestigation] = useState<string | null>(null);
  const [report, setReport] = useState(false);
  const f = fixtures[family];
  const scale = period === "current" ? 1 : 0.8;
  const idx = regions.findIndex((r) => r.id === scope);
  const values = f.values.map((row) => Math.round((idx < 0 ? row.reduce((a, b) => a + b, 0) : row[idx]!) * scale));
  const scopeLabel = idx < 0 ? "National network" : regions[idx]!.label;
  const periodLabel = period === "current" ? "November 2026" : "October 2026";
  const fmt = (v: number) =>
    f.unit === "usd"
      ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v)
      : String(v);
  const context: ReportMeasureContext = {
    id: family + "-primary-v1",
    definition: f.definition,
    unit: f.unit,
    population: "Illustrative eligible records in selected scope; regions are nonoverlapping in this fixture.",
    aggregation: family === "funding" ? "Sum" : "Distinct count",
    scope: scopeLabel,
    period: periodLabel,
    timeBasis: "Calendar month, Pacific time",
    asOf: "December 2, 2026",
    source: "Synthetic versioned observation fixture",
    verification: "Illustrative only",
    missingValues: "Unavailable is not zero; withheld values are omitted from numerical projections.",
  };
  const rows = regions
    .filter((r) => scope === "all" || scope === r.id)
    .map((r) => ({ id: r.id, label: r.label, value: Math.round(f.values[0][regions.indexOf(r)]! * scale) }));
  const spec: ReportChartSpec = {
    kind: "comparison",
    title: f.labels[0] + " by region",
    description: "Authorized illustrative regional observations.",
    valueLabel: f.labels[0],
    format: f.unit,
    points: rows,
    ranking: "descending",
  };
  const reset = () => {
    setFocus(null);
    setInvestigation(null);
    setReport(false);
  };
  return (
    <PageFrame width="dashboard">
      <PageHeader
        title={titles[family]}
        eyebrow="Institutional intelligence"
        subtitle="Synthetic reporting reference; no production evidence or authorization is implied."
      />
      <Stack gap="section">
        <Grid>
          <Field label="Reporting scope">
            <Select
              value={scope}
              onChange={(e) => {
                setScope(e.target.value);
                reset();
              }}
            >
              <option value="all">National network</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Reporting period">
            <Select
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value);
                reset();
              }}
            >
              <option value="current">November 2026</option>
              <option value="previous">October 2026</option>
            </Select>
          </Field>
        </Grid>
        <WorkspaceNotice announcement="off">
          Scope: {scopeLabel}. Period: {periodLabel}. Data as of December 2, 2026. Illustrative records only.
        </WorkspaceNotice>
        <Grid columns={3}>
          {f.labels.map((label, i) => (
            <StatCard
              key={label}
              label={label}
              value={fmt(values[i]!)}
              hint={i === 0 ? context.aggregation : "Independent measure"}
              measureContext={i === 0 ? context : undefined}
            />
          ))}
        </Grid>
        <ReportChart
          headingLevel="h2"
          spec={spec}
          measureContext={context}
          interaction={{
            selectedId: focus,
            onSelectionChange: setFocus,
            onInvestigate: setInvestigation,
            selectableIds: rows.map((r) => r.id),
          }}
        />
        {investigation && (
          <WorkspacePanel
            title="Observation evidence"
            actions={
              <Button variant="outline" onClick={() => setInvestigation(null)}>
                Return to report
              </Button>
            }
          >
            <RecordFacts
              items={[
                { label: "Observation", value: investigation + "-" + period },
                { label: "Scope", value: scopeLabel },
                { label: "Period", value: periodLabel },
                { label: "Source", value: "Illustrative aggregate record; no personal identifiers" },
              ]}
            />
          </WorkspacePanel>
        )}
        <WorkspacePanel
          title={
            family === "funding"
              ? "Funding interpretation"
              : family === "geography"
                ? "Market interpretation"
                : family === "impact"
                  ? "Outcome interpretation"
                  : "Leadership interpretation"
          }
        >
          <Stack>
            <RecordFacts
              items={[
                { label: "Primary measure definition", value: f.definition },
                { label: "Disclosure", value: "Aggregate-only fixture" },
                { label: "Unavailable measures", value: "Not reported" },
                { label: "Withheld measure", value: "Suppressed — disclosure policy" },
              ]}
            />
            <WorkspaceNotice announcement="off">
              Suppressed observations are not included in chart inputs. No restricted counts or identifiers are supplied
              to the renderer.
            </WorkspaceNotice>
          </Stack>
        </WorkspacePanel>
        {family === "impact" && (
          <WorkspacePanel title="Report issuance history">
            <Stack>
              <DirectoryTable
                label="Issued reports"
                caption="Illustrative immutable issued versions"
                rows={[{ id: "impact-oct-v1", period: "October 2026", state: "Issued" }]}
                rowKey={(r) => r.id}
                columns={[
                  { id: "period", title: "Period", render: (r) => r.period },
                  { id: "id", title: "Version", render: (r) => r.id },
                  { id: "state", title: "State", render: (r) => <StatusBadge>{r.state}</StatusBadge> },
                ]}
                rowActions={[
                  { id: "open", label: "View issued report", allowed: () => true, onClick: () => setReport(true) },
                ]}
              />
              {report && (
                <RecordFacts
                  items={[
                    { label: "Report version", value: "impact-oct-v1" },
                    { label: "Pinned period", value: "October 2026" },
                    { label: "Disclosure", value: "Aggregate only" },
                    { label: "Status", value: "Historical issued version" },
                  ]}
                />
              )}
            </Stack>
          </WorkspacePanel>
        )}
      </Stack>
    </PageFrame>
  );
}
async function exercise(canvasElement: HTMLElement) {
  const c = within(canvasElement);
  await userEvent.selectOptions(c.getByLabelText("Reporting scope"), "west");
  await userEvent.selectOptions(c.getByLabelText("Reporting period"), "previous");
  await userEvent.click(c.getByRole("button", { name: "Investigate West" }));
  await expect(c.getByRole("region", { name: "Observation evidence" })).toBeVisible();
  await userEvent.click(c.getByRole("button", { name: "Return to report" }));
  await expect(c.queryByRole("region", { name: "Observation evidence" })).not.toBeInTheDocument();
  await expect(c.getByText("Suppressed — disclosure policy")).toBeVisible();
}
export const NationalExecutive: Story = {
  render: () => <Institutional family="executive" />,
  play: async ({ canvasElement }) => exercise(canvasElement),
};
export const MarketOpportunity: Story = {
  render: () => <Institutional family="geography" />,
  play: async ({ canvasElement }) => exercise(canvasElement),
};
export const PartnershipsFunding: Story = {
  render: () => <Institutional family="funding" />,
  play: async ({ canvasElement }) => exercise(canvasElement),
};
export const CommunityImpact: Story = {
  render: () => <Institutional family="impact" />,
  play: async ({ canvasElement }) => {
    await exercise(canvasElement);
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "View issued report" }));
    await expect(c.getByText("Historical issued version")).toBeVisible();
  },
};
export const NationalExecutiveVisualReview: Story = { render: () => <Institutional family="executive" /> };
export const MarketOpportunityVisualReview: Story = { render: () => <Institutional family="geography" /> };
export const PartnershipsFundingVisualReview: Story = { render: () => <Institutional family="funding" /> };
export const CommunityImpactVisualReview: Story = { render: () => <Institutional family="impact" /> };
