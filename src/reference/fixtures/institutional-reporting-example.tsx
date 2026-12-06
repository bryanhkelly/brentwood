import { useState } from "react";
import {
  Button,
  Drawer,
  DashboardPanel,
  DirectoryTable,
  Field,
  Grid,
  Inline,
  PageFrame,
  PageHeader,
  ProductIcon,
  ProductShell,
  RecordFacts,
  ReportChart,
  Select,
  Stack,
  MetricCard,
  StatusBadge,
  Typography,
  type ReportChartSpec,
  type ReportMeasureContext,
} from "../../index";
import { formatReportValue } from "../../components/workspace/report-value-format";

const periods = {
  current: { label: "Sep–Nov 2026", asOf: "November 30, 2026" },
  prior: { label: "Jun–Aug 2026", asOf: "August 31, 2026" },
} as const;
type Period = keyof typeof periods;
type Region = "West" | "Central";
type EvidenceRow = { id: string; name: string; region: Region; value: number; source: string; status: string };
const partnerships: Record<Period, EvidenceRow[]> = {
  current: [
    {
      id: "F-101",
      name: "Example foundation",
      region: "West",
      value: 125000,
      source: "Illustrative signed commitment F-101",
      status: "Committed",
    },
    {
      id: "F-102",
      name: "Example corporate sponsor",
      region: "Central",
      value: 75000,
      source: "Illustrative signed commitment F-102",
      status: "Committed",
    },
    {
      id: "F-103",
      name: "Example community partner",
      region: "West",
      value: 50000,
      source: "Illustrative signed commitment F-103",
      status: "Committed",
    },
  ],
  prior: [
    {
      id: "F-091",
      name: "Example foundation",
      region: "West",
      value: 100000,
      source: "Illustrative signed commitment F-091",
      status: "Committed",
    },
    {
      id: "F-092",
      name: "Example corporate sponsor",
      region: "Central",
      value: 50000,
      source: "Illustrative signed commitment F-092",
      status: "Committed",
    },
  ],
};
const impact: Record<Period, EvidenceRow[]> = {
  current: [
    {
      id: "I-101",
      name: "North community center",
      region: "West",
      value: 120,
      source: "Illustrative site completion snapshot I-101",
      status: "Reported",
    },
    {
      id: "I-102",
      name: "Central learning center",
      region: "Central",
      value: 85,
      source: "Illustrative site completion snapshot I-102",
      status: "Reported",
    },
    {
      id: "I-103",
      name: "West learning center",
      region: "West",
      value: 45,
      source: "Illustrative site completion snapshot I-103",
      status: "Reported",
    },
  ],
  prior: [
    {
      id: "I-091",
      name: "North community center",
      region: "West",
      value: 100,
      source: "Illustrative site completion snapshot I-091",
      status: "Reported",
    },
    {
      id: "I-092",
      name: "Central learning center",
      region: "Central",
      value: 70,
      source: "Illustrative site completion snapshot I-092",
      status: "Reported",
    },
  ],
};
type AdditionalMeasure = {
  id: string;
  label: string;
  definition: string;
  unit: "usd" | "count" | "percent";
  population: string;
  aggregation: string;
  source: string;
  values: Record<Period, Record<Region, number | null>>;
  suppressed?: Partial<Record<Period, readonly Region[]>>;
};
const fundingMeasures: AdditionalMeasure[] = [
  {
    id: "funding.disbursed.usd",
    label: "Disbursed funding",
    definition: "Recorded cash disbursements in the reporting window",
    unit: "usd",
    population: "Disbursement records",
    aggregation: "Sum of disbursements",
    source: "Fictional disbursement ledger",
    values: { current: { West: 90000, Central: 40000 }, prior: { West: 60000, Central: 25000 } },
  },
  {
    id: "funding.allocated.usd",
    label: "Allocated benefits",
    definition: "Approved benefit allocations; not cash disbursements",
    unit: "usd",
    population: "Approved benefit allocations",
    aggregation: "Sum of nonoverlapping allocations",
    source: "Fictional benefit allocation ledger",
    values: { current: { West: 65000, Central: 30000 }, prior: { West: 40000, Central: 20000 } },
  },
  {
    id: "funding.utilized.usd",
    label: "Utilized benefits",
    definition: "Recorded eligible benefit expenditure",
    unit: "usd",
    population: "Eligible expenditure records",
    aggregation: "Sum of recorded expenditures",
    source: "Fictional expenditure ledger",
    values: { current: { West: 45000, Central: 20000 }, prior: { West: 25000, Central: 10000 } },
  },
];
const impactMeasures: AdditionalMeasure[] = [
  {
    id: "learning.reach",
    label: "Distinct learner reach",
    definition: "Unique learners assigned to one reporting region for this fictional example",
    unit: "count",
    population: "Learners with qualifying participation",
    aggregation: "Distinct count within mutually exclusive reporting regions",
    source: "Fictional deduplicated participation snapshot",
    values: { current: { West: 180, Central: 95 }, prior: { West: 145, Central: null } },
    suppressed: { prior: ["Central"] },
  },
  {
    id: "learning.outcomes",
    label: "Verified outcome records",
    definition: "Recorded outcomes meeting the illustrative verification rule",
    unit: "count",
    population: "Qualifying outcome records",
    aggregation: "Count of verified outcomes, not distinct people",
    source: "Fictional outcome evidence register",
    values: { current: { West: 80, Central: 45 }, prior: { West: 60, Central: null } },
  },
  {
    id: "community.feedback",
    label: "Feedback responses",
    definition: "Submitted community feedback responses, not a satisfaction score",
    unit: "count",
    population: "Submitted feedback records",
    aggregation: "Count of responses",
    source: "Fictional feedback register",
    values: { current: { West: 52, Central: 30 }, prior: { West: 35, Central: 0 } },
  },
];
function AdditionalMeasures({
  kind,
  period,
  scope,
  context,
  document,
}: {
  kind: "funding" | "impact";
  period: Period;
  scope: "all" | Region;
  context: ReportMeasureContext;
  document: boolean;
}) {
  const measures = kind === "funding" ? fundingMeasures : impactMeasures;
  const [evidence, setEvidence] = useState<{ measure: AdditionalMeasure; region: Region; value: number | null } | null>(
    null,
  );
  return (
    <Stack gap="relaxed">
      {measures.map((measure) => {
        const points = (["West", "Central"] as const)
          .filter((region) => scope === "all" || scope === region)
          .map((region) => ({
            id: region,
            label: region,
            value: measure.values[period][region],
            suppressed: measure.suppressed?.[period]?.includes(region) ?? false,
          }));
        const measureContext: ReportMeasureContext = {
          ...context,
          id: measure.id,
          definitionVersion: "example-v1",
          definition: measure.definition,
          unit: measure.unit,
          population: measure.population,
          aggregation: measure.aggregation,
          source: measure.source,
          missingValues:
            "Unavailable means no reported observation; suppressed means disclosure withheld. Neither is zero.",
        };
        return (
          <Stack key={measure.id}>
            <ReportChart
              headingLevel="h2"
              spec={{
                kind: "comparison",
                title: measure.label + " by region",
                description:
                  measure.definition +
                  (points.some((p) => p.suppressed)
                    ? " · Withheld observations are suppressed; see evidence disclosure state."
                    : ""),
                valueLabel: measure.label,
                format: measure.unit,
                points,
              }}
              measureContext={measureContext}
              presentation={document ? "print" : "interactive"}
            />
            <DirectoryTable
              density="compact"
              label={measure.label + " evidence"}
              caption={points.length + " regional observations"}
              rows={points}
              rowKey={(r) => r.id}
              columns={[
                { id: "region", title: "Region", render: (r) => r.label },
                {
                  id: "value",
                  title: "Reported value",
                  render: (r) => (r.suppressed ? "Suppressed" : formatReportValue(r.value, measure.unit)),
                },
                {
                  id: "source",
                  title: "Source reference",
                  render: (r) => measure.source + " · " + periods[period].label + " · " + r.label,
                },
                {
                  id: "state",
                  title: "Disclosure state",
                  render: (r) =>
                    r.suppressed ? "Withheld from disclosure" : r.value === null ? "Unavailable" : "Reported",
                },
              ]}
              rowActions={
                document
                  ? undefined
                  : [
                      {
                        id: "source",
                        label: (r) => "Inspect " + measure.label + " " + r.label,
                        allowed: (r) => !r.suppressed && r.value !== null,
                        onClick: (r) => setEvidence({ measure, region: r.id, value: r.value }),
                      },
                    ]
              }
            />
          </Stack>
        );
      })}
      {!document && (
        <Drawer title="Measure evidence" open={!!evidence} onClose={() => setEvidence(null)}>
          {evidence && (
            <Stack>
              <RecordFacts
                columns={1}
                items={[
                  { label: "Measure", value: evidence.measure.id },
                  { label: "Region", value: evidence.region },
                  { label: "Period", value: periods[period].label },
                  { label: "Value", value: formatReportValue(evidence.value, evidence.measure.unit) },
                  { label: "Source", value: evidence.measure.source },
                  { label: "Verification", value: context.verification },
                ]}
              />
              <Button variant="outline" onClick={() => setEvidence(null)}>
                Return to report
              </Button>
            </Stack>
          )}
        </Drawer>
      )}
    </Stack>
  );
}
const partnerDelivery: Record<Period, Record<string, { delivered: number; due: number }>> = {
  current: { "F-101": { delivered: 8, due: 10 }, "F-102": { delivered: 4, due: 5 }, "F-103": { delivered: 2, due: 4 } },
  prior: { "F-091": { delivered: 5, due: 8 }, "F-092": { delivered: 3, due: 4 } },
};
function PartnerPerformance({
  rows,
  period,
  context,
  document,
}: {
  rows: EvidenceRow[];
  period: Period;
  context: ReportMeasureContext;
  document: boolean;
}) {
  const data = rows.map((r) => ({ ...r, ...partnerDelivery[period][r.id]! }));
  const measure: ReportMeasureContext = {
    ...context,
    id: "partner.delivery.rate",
    definitionVersion: "example-v1",
    definition: "Accepted deliverables as a percentage of deliverables due",
    unit: "percent",
    population: "Partner deliverables due within the selected reporting window",
    aggregation: "Accepted deliverables divided by due deliverables; never average partner percentages",
    source: "Fictional partner delivery register",
    missingValues: "No due deliverables means unavailable, not zero",
  };
  return (
    <Stack>
      <ReportChart
        headingLevel="h2"
        spec={{
          kind: "comparison",
          title: "Partner delivery performance",
          description: measure.definition,
          valueLabel: "Delivery rate",
          format: "percent",
          points: data.map((r) => ({
            id: r.id,
            label: r.name,
            value: r.due === 0 ? null : (100 * r.delivered) / r.due,
          })),
        }}
        measureContext={measure}
        presentation={document ? "print" : "interactive"}
      />
      <DirectoryTable
        density="compact"
        label="Partner delivery evidence"
        caption="Illustrative accepted and due deliverables"
        rows={data}
        rowKey={(r) => r.id}
        columns={[
          { id: "partner", title: "Partner", render: (r) => r.name },
          { id: "accepted", title: "Accepted", render: (r) => r.delivered },
          { id: "due", title: "Due", render: (r) => r.due },
          { id: "source", title: "Source reference", render: (r) => "Delivery register · " + r.id },
        ]}
      />
    </Stack>
  );
}
/** This is an authored fictional evidence reader; production values and source links come from the application. */
export function InstitutionalReport({
  kind,
  document = false,
  embedded = false,
}: {
  kind: "funding" | "impact";
  document?: boolean;
  embedded?: boolean;
}) {
  const [period, setPeriod] = useState<Period>("current"),
    [scope, setScope] = useState<"all" | Region | "unavailable">("all"),
    [selected, setSelected] = useState<EvidenceRow | null>(null);
  const funding = kind === "funding",
    title = funding ? "National partnerships & funding" : "Community impact report";
  const rows = (funding ? partnerships : impact)[period].filter((r) => scope === "all" || r.region === scope);
  const context: ReportMeasureContext = {
    id: funding ? "funding.committed.usd" : "learning.completions",
    definitionVersion: "example-v1",
    definition: funding
      ? "Signed funding commitments; not cash received"
      : "Reported completed learning engagements; not distinct learners",
    unit: funding ? "usd" : "count",
    population: funding
      ? "Illustrative signed commitments in the selected window"
      : "Reported completed engagements in the selected window",
    aggregation: funding ? "Sum of nonoverlapping commitments" : "Sum of engagement counts assigned to one site",
    scope: scope === "all" ? "All authorized example regions" : scope,
    period: periods[period].label,
    timeBasis: "Reporting window · Pacific time",
    asOf: periods[period].asOf,
    source: funding ? "Fictional commitment records" : "Fictional site completion snapshots",
    verification: "Illustrative only; not verified production evidence",
    missingValues: "Unreported values are unavailable, not zero",
  };
  const total = rows.reduce((sum, r) => sum + r.value, 0);
  const breakdown: ReportChartSpec = {
    kind: "comparison",
    title: funding ? "Committed funding by region" : "Completed engagements by region",
    description: context.definition,
    valueLabel: funding ? "Committed USD" : "Engagements",
    format: context.unit,
    points: (["West", "Central"] as const)
      .filter((r) => scope === "all" || scope === r)
      .map((region) => ({
        id: region,
        label: region,
        value: rows.filter((r) => r.region === region).reduce((sum, r) => sum + r.value, 0),
      })),
  };
  const content = (
    <PageFrame
      width="wide"
      aria-labelledby="institutional-title"
      className={document ? "v7-report-document" : undefined}
    >
      <PageHeader
        titleId="institutional-title"
        title={title}
        eyebrow={document ? "Report document · Example" : "Institutional intelligence"}
        subtitle={context.definition}
      />
      <Stack gap="relaxed">
        <div className="print:hidden">
          <Inline align="end">
            <Field label="Reporting period">
              <Select
                value={period}
                onChange={(e) => {
                  setPeriod(e.target.value as Period);
                  setSelected(null);
                }}
              >
                <option value="current">{periods.current.label}</option>
                <option value="prior">{periods.prior.label}</option>
              </Select>
            </Field>
            <Field label="Reporting scope">
              <Select
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value as typeof scope);
                  setSelected(null);
                }}
              >
                <option value="all">All example regions</option>
                <option>West</option>
                <option>Central</option>
                <option value="unavailable">Previously selected scope (unavailable)</option>
              </Select>
            </Field>
          </Inline>
        </div>
        {scope === "unavailable" ? (
          <DashboardPanel title="Reporting scope unavailable">
            <Typography as="p" variant="body">
              The selected scope cannot be verified. No report results are shown. Select another scope or explicitly
              return to all authorized example regions.
            </Typography>
            <Inline>
              <Button variant="outline" onClick={() => setScope("all")}>
                Clear reporting scope
              </Button>
            </Inline>
          </DashboardPanel>
        ) : (
          <>
            <div className="v7-report-metadata">
              <RecordFacts
                items={[
                  { label: "Scope", value: context.scope },
                  { label: "Reporting period", value: context.period },
                  { label: "Evidence as of", value: context.asOf },
                  { label: "Verification", value: context.verification },
                ]}
              />
            </div>
            <Grid columns={3}>
              <MetricCard
                label={funding ? "Committed funding" : "Completed engagements"}
                value={formatReportValue(total, context.unit)}
                measureContext={context}
                surface="plain"
                emphasis="hero"
              />
              <MetricCard
                label={funding ? "Commitment records" : "Reporting sites"}
                value={rows.length}
                surface="plain"
              />
              <MetricCard label="Regions represented" value={new Set(rows.map((r) => r.region)).size} surface="plain" />
            </Grid>
            <ReportChart
              spec={breakdown}
              headingLevel="h2"
              measureContext={context}
              presentation={document ? "print" : "interactive"}
            />
            {funding && (
              <ReportChart
                headingLevel="h2"
                spec={{
                  kind: "comparison",
                  title: "Partner commitments",
                  description: "Signed commitments by partner record; not a measure of partner effectiveness",
                  valueLabel: "Committed USD",
                  format: "usd",
                  points: rows.map((r) => ({ id: r.id, label: r.name, value: r.value })),
                }}
                measureContext={context}
                presentation={document ? "print" : "interactive"}
              />
            )}
            {funding && <PartnerPerformance rows={rows} period={period} context={context} document={document} />}
            <AdditionalMeasures
              key={period + ":" + scope}
              kind={kind}
              period={period}
              scope={scope}
              context={context}
              document={document}
            />
            <section aria-labelledby="evidence-title" id="institutional-evidence">
              <Stack>
                <Typography as="h2" id="evidence-title" variant="section">
                  Underlying evidence records
                </Typography>
                <Typography as="p" variant="body" tone="muted">
                  Each included row contributes to the selected headline measure and regional breakdown.
                </Typography>
                <DirectoryTable
                  density="compact"
                  label="Evidence records"
                  caption={rows.length + " source records"}
                  rows={rows}
                  rowKey={(r) => r.id}
                  columns={[
                    {
                      id: "record",
                      title: "Record",
                      render: (r) => (
                        <Stack gap="none">
                          <span className="font-semibold">{r.name}</span>
                          <Typography variant="caption" tone="muted">
                            {r.id}
                          </Typography>
                        </Stack>
                      ),
                    },
                    { id: "region", title: "Region", render: (r) => r.region },
                    {
                      id: "value",
                      title: breakdown.valueLabel,
                      render: (r) => <span className="tabular-nums">{formatReportValue(r.value, context.unit)}</span>,
                    },
                    { id: "source", title: "Source reference", render: (r) => r.source },
                    {
                      id: "status",
                      title: "State",
                      render: (r) => <StatusBadge tone="neutral">{r.status}</StatusBadge>,
                    },
                  ]}
                  rowActions={
                    document
                      ? undefined
                      : [
                          {
                            id: "source",
                            label: (r) => "Inspect " + r.id,
                            allowed: () => true,
                            onClick: (r) => setSelected(r),
                          },
                        ]
                  }
                />
              </Stack>
            </section>
            <DashboardPanel title="Interpretation and limits">
              <Typography as="p" variant="body">
                {funding
                  ? "Signed commitments are not disbursements or recognized revenue. No pipeline estimates are included."
                  : "Completed engagements are not unique people or proof of mastery. No causal or financial impact is inferred."}
              </Typography>
            </DashboardPanel>
            {!document && (
              <Drawer title="Source record" open={!!selected} onClose={() => setSelected(null)}>
                {selected && (
                  <Stack>
                    <Typography as="h3" variant="subheading">
                      {selected.name}
                    </Typography>
                    <RecordFacts
                      columns={1}
                      items={[
                        { label: "Record ID", value: selected.id },
                        { label: "Region", value: selected.region },
                        { label: "Measure", value: context.id },
                        { label: "Value", value: formatReportValue(selected.value, context.unit) },
                        { label: "Source", value: selected.source },
                        { label: "Period", value: context.period },
                        { label: "Verification", value: context.verification },
                      ]}
                    />
                    <Inline>
                      <Button variant="outline" onClick={() => setSelected(null)}>
                        Return to report
                      </Button>
                    </Inline>
                  </Stack>
                )}
              </Drawer>
            )}
          </>
        )}
        <Typography as="p" variant="caption" tone="muted">
          Fictional reference report · Not a published institutional statement.
        </Typography>
      </Stack>
    </PageFrame>
  );
  return document || embedded ? (
    content
  ) : (
    <ProductShell
      groups={[
        {
          id: "intelligence",
          label: "Institutional reporting",
          items: [
            {
              id: "report",
              label: title,
              href: "#institutional-title",
              current: true,
              icon: <ProductIcon name="reporting" />,
            },
            {
              id: "evidence",
              label: "Evidence records",
              href: "#institutional-evidence",
              icon: <ProductIcon name="evidence" />,
            },
          ],
        },
      ]}
      context={
        <div>
          <Typography as="p" variant="body">
            National workspace
          </Typography>
          <Typography as="p" variant="caption" tone="muted">
            Institutional reporting
          </Typography>
        </div>
      }
    >
      {content}
    </ProductShell>
  );
}
