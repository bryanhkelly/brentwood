import { useId } from "react";
import { Breadcrumbs } from "../ui/breadcrumbs";
import { DateRangeField, type DateRangePreset } from "../ui/date-range";
import { Field } from "../ui/field";
import { Grid, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { DirectoryTable } from "./directory-table";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { RecordFacts } from "./record-layout";
import { ReportChart } from "./report-chart";
import type { ReportChartSpec } from "./report-chart-data";
import { Panel } from "./workspace-panel";

export type OperationalReportRow = { id: string; label: string; participation: number; completion: number; attendance: number };
export type OperationalReportingProjection = {
  participation: number;
  completion: number;
  attendance: number;
  definition: string;
  population: string;
  source: string;
  evidence: string;
  rows: readonly OperationalReportRow[];
};

export type ReportCenterPageProps = PageFrameOptions & {
  scope: string;
  scopes: readonly string[];
  start: string;
  end: string;
  presets: readonly DateRangePreset[];
  projection?: OperationalReportingProjection;
  spec?: ReportChartSpec;
  verification: string;
  emptyMessage: string;
  onScopeChange: (scope: string) => void;
  onStartChange: (start: string) => void;
  onEndChange: (end: string) => void;
};
export function ReportCenterPage({
  scope, scopes, start, end, presets, projection, spec, verification, emptyMessage,
  onScopeChange, onStartChange, onEndChange,
  frameId,
}: ReportCenterPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Operational reporting"
        subtitle="Each reporting scope has its own metrics, chart, table, definition and evidence."
        breadcrumbs={
          <Breadcrumbs
            items={[
              { id: "home", label: "Home", href: "#home" },
              { id: "reporting", label: "Operational reporting", current: true },
            ]}
          />
        }
      />
      <Stack gap="relaxed">
        <Field label="Reporting scope">
          <Select value={scope} onChange={(event) => onScopeChange(event.target.value)}>
            {scopes.map((value) => <option key={value}>{value}</option>)}
          </Select>
        </Field>
        <DateRangeField
          groupLabel="Evidence window"
          start={start}
          end={end}
          onStartChange={onStartChange}
          onEndChange={onEndChange}
          timezone="Pacific Time"
          presets={presets}
        />
        {projection && spec ? (
          <>
            <Grid columns={3}>
              <Panel title="Participation">
                <Typography as="p" variant="metric">
                  {projection.participation}
                </Typography>
              </Panel>
              <Panel title="Completion">
                <Typography as="p" variant="metric">
                  {projection.completion}%
                </Typography>
              </Panel>
              <Panel title="Attendance">
                <Typography as="p" variant="metric">
                  {projection.attendance}%
                </Typography>
              </Panel>
            </Grid>
            <RecordFacts
              items={[
                { label: "Definition", value: projection.definition },
                { label: "Population", value: projection.population },
                { label: "Evidence", value: `${projection.evidence} · ${start} to ${end}` },
                { label: "Source", value: projection.source },
              ]}
            />
            <ReportChart
              headingLevel="h2"
              measureContext={{
                id: "operations.participation",
                definition: projection.definition,
                unit: "count",
                population: projection.population,
                aggregation: "Distinct count",
                scope,
                period: `${start} to ${end}`,
                timeBasis: "Selected evidence window · Pacific time",
                asOf: end,
                source: projection.source,
                verification,
                missingValues: "Unavailable is not zero",
              }}
              spec={spec}
            />
            <DirectoryTable
              label="Scope report records"
              caption={`${scope} projection`}
              rows={projection.rows}
              rowKey={(row) => row.id}
              columns={[
                { id: "scope", title: "Scope", render: (row) => row.label },
                { id: "participation", title: "Participation", render: (row) => row.participation },
                { id: "completion", title: "Completion", render: (row) => row.completion + "%" },
                { id: "attendance", title: "Attendance", render: (row) => row.attendance + "%" },
              ]}
            />
          </>
        ) : (
          <Notice tone="attention">
            {emptyMessage}
          </Notice>
        )}
      </Stack>
    </PageFrame>
  );
}
