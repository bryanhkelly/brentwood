import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { DashboardPanel } from "./dashboard-layout";
import { DirectoryTable } from "./directory-table";
import { Drawer } from "./drawer";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameWidthOptions } from "./page-frame";
import { RecordFacts } from "./record-layout";
import { ReportChart } from "./report-chart";
import type { ReportChartSpec } from "./report-chart-data";
import type { ReportMeasureContext } from "./report-measure-context";
import { formatReportValue } from "./report-value-format";
import { MetricCard, type MetricCardProps } from "./stat-card";
import { StatusBadge } from "./workspace-panel";

export type IntelligencePageProps = {
  title: string;
  subtitle: string;
  period: string;
  periods: readonly { id: string; label: string }[];
  onPeriodChange: (id: string) => void;
  metrics: readonly MetricCardProps[];
  trend: ReportChartSpec;
  completionTrend: ReportChartSpec;
  regions: ReportChartSpec;
  outcomes: ReportChartSpec;
  measureContext: ReportMeasureContext;
  notice?: string;
  onDismissNotice?: () => void;
  boundary: string;
  /** Page frame width; the reference application uses the dashboard frame for analytical pages. */
  width?: "wide" | "dashboard";
  /** Optional frame id, like other workspace pages. */
  frameId?: string;
};

export function IntelligencePage({
  title,
  subtitle,
  period,
  periods,
  onPeriodChange,
  metrics,
  trend,
  completionTrend,
  regions,
  outcomes,
  measureContext,
  notice,
  onDismissNotice,
  boundary,
  width = "wide",
  frameId,
}: IntelligencePageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width={width} aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title={title}
        subtitle={subtitle}
        actions={
          <Field label="Reporting period">
            <Select value={period} onChange={(e) => onPeriodChange(e.target.value)}>
              {periods.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
        }
      />
      <Stack gap="relaxed">
        {notice && <Notice onDismiss={onDismissNotice}>{notice}</Notice>}

        <Grid columns={3} gap="standard">
          {metrics.map((metric, i) => (
            <MetricCard key={i} {...metric} />
          ))}
        </Grid>
        <ReportChart spec={trend} headingLevel="h2" exactValues="disclosure" measureContext={measureContext} />
        <ReportChart spec={completionTrend} headingLevel="h2" exactValues="disclosure" />
        <Grid columns={2} gap="relaxed">
          <ReportChart spec={regions} headingLevel="h2" exactValues="disclosure" />
          <ReportChart spec={outcomes} headingLevel="h2" exactValues="disclosure" />
        </Grid>
        <DashboardPanel title="About this report">
          <p className="text-sm text-muted-foreground">{boundary}</p>
        </DashboardPanel>
      </Stack>
    </PageFrame>
  );
}

export type InstitutionalEvidenceRow = {
  id: string;
  name: string;
  region: string;
  value: number;
  source: string;
  status: string;
};
/** `width` defaults to "wide"; analytical hosts may choose the dashboard frame. */
export type FundingWorkspacePageProps = PageFrameWidthOptions & {
  title: string;
  funding: boolean;
  document: boolean;
  period: string;
  scope: string;
  periodOptions: readonly { id: string; label: string }[];
  scopeOptions: readonly { id: string; label: string }[];
  rows: readonly InstitutionalEvidenceRow[];
  total: number;
  context: ReportMeasureContext;
  breakdown: ReportChartSpec;
  selected: InstitutionalEvidenceRow | null;
  onPeriodChange: (period: string) => void;
  onScopeChange: (scope: string) => void;
  onSelect: (row: InstitutionalEvidenceRow | null) => void;
  partnerContent?: ReactNode;
  additionalContent?: ReactNode;
  boundary: string;
};

export function FundingWorkspacePage({
  title,
  funding,
  document,
  period,
  scope,
  periodOptions,
  scopeOptions,
  rows,
  total,
  context,
  breakdown,
  selected,
  onPeriodChange,
  onScopeChange,
  onSelect,
  partnerContent,
  additionalContent,
  boundary,
  frameId,
  width = "wide",
}: FundingWorkspacePageProps) {
  return (
    <PageFrame
      id={frameId}
      width={width}
      aria-labelledby="institutional-title"
      className={document ? "v7-report-document" : undefined}
    >
      <PageHeader titleId="institutional-title" title={title} subtitle={context.definition} />
      <Stack gap="relaxed">
        <div className="print:hidden">
          <Inline align="end">
            <Field label="Reporting period">
              <Select
                value={period}
                onChange={(e) => {
                  onPeriodChange(e.target.value);
                  onSelect(null);
                }}
              >
                {periodOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Reporting scope">
              <Select
                value={scope}
                onChange={(e) => {
                  onScopeChange(e.target.value);
                  onSelect(null);
                }}
              >
                {scopeOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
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
              <Button variant="outline" onClick={() => onScopeChange("all")}>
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
            {partnerContent}
            {additionalContent}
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
                            onClick: (r) => onSelect(r),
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
              <Drawer title="Source record" open={!!selected} onClose={() => onSelect(null)}>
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
                      <Button variant="outline" onClick={() => onSelect(null)}>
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
          {boundary}
        </Typography>
      </Stack>
    </PageFrame>
  );
}
