import { useState, type ReactNode } from "react";
import {
  Button,
  DirectoryTable,
  Grid,
  MetricCard,
  Notice,
  PageFrame,
  PageHeader,
  RecordFacts,
  ReportChart,
  Select,
  Field,
  Stack,
  type ReportMeasureContext,
} from "@becomuna/brentwood";
import { formatReportValue } from "@becomuna/brentwood";
import { currentIntelligence, type IntelligenceKind } from "./reporting-state";
import type { PilotState } from "./state";
import { routes } from "./routes";

const titles: Record<IntelligenceKind, string> = {
  intelligence: "National executive intelligence",
  geography: "Geographic intelligence",
  funding: "Partnerships & funding",
  impact: "Community impact",
  reports: "Operational reporting",
  analysis: "Participation analysis",
};

export function CurrentIntelligence({
  kind,
  state,
  asOf,
  historicalExample,
  go,
}: {
  kind: IntelligenceKind;
  state: PilotState;
  asOf: string;
  historicalExample?: ReactNode;
  go: (path: string) => void;
}) {
  const [showExample, setShowExample] = useState(false);
  const [site, setSite] = useState<"all" | "center" | "east-bay">("all");
  const measures = currentIntelligence(state, kind, site);
  const scope =
    kind === "funding"
      ? site === "all"
        ? "Both fictional educator practice sites"
        : site === "center"
          ? "Community Learning Center"
          : "East Bay site"
      : "National initiative reference scope";
  if (showExample && historicalExample)
    return (
      <Stack gap="relaxed">
        <Notice>
          Illustrative historical design example. Values below are authored fixtures, not current ecosystem evidence.
        </Notice>
        <Button variant="outline" onClick={() => setShowExample(false)}>
          Return to current ecosystem reporting
        </Button>
        {historicalExample}
      </Stack>
    );
  return (
    <PageFrame width="dashboard">
      <PageHeader
        title={titles[kind]}
        subtitle={scope + " · Current reference snapshot"}
        actions={
          historicalExample && (
            <Button variant="outline" onClick={() => setShowExample(true)}>
              Historical design example
            </Button>
          )
        }
      />
      <Stack gap="relaxed">
        <Notice>
          Current browser-local operational evidence. No historical series, production certification, real provider
          receipts or public disclosure are implied.
        </Notice>
        {kind === "funding" && (
          <Field label="Reporting site">
            <Select
              value={site}
              onChange={(event) =>
                setSite(
                  event.target.value === "center" ? "center" : event.target.value === "east-bay" ? "east-bay" : "all",
                )
              }
            >
              <option value="all">All fictional practice sites</option>
              <option value="center">Community Learning Center</option>
              <option value="east-bay">East Bay site</option>
            </Select>
          </Field>
        )}
        <Grid columns={3}>
          {measures.map((row) => (
            <MetricCard
              key={row.id}
              label={row.label}
              value={row.suppressed ? "Suppressed" : formatReportValue(row.value, row.unit)}
              hint={row.definition}
            />
          ))}
        </Grid>
        <DirectoryTable
          label="Current operational evidence"
          caption="Metric definitions and source lineage"
          rows={measures}
          rowKey={(row) => row.id}
          columns={[
            { id: "metric", title: "Metric", render: (row) => row.label },
            {
              id: "value",
              title: "Value",
              render: (row) => (row.suppressed ? "Suppressed" : formatReportValue(row.value, row.unit)),
            },
            { id: "source", title: "Source", render: (row) => row.source },
            { id: "definition", title: "Definition", render: (row) => row.definition },
          ]}
        />
        {measures
          .filter((row) => !row.suppressed && row.value !== null)
          .map((row) => {
            const context: ReportMeasureContext = {
              id: row.id,
              definitionVersion: "reference-v1",
              definition: row.definition,
              unit: row.unit,
              population: scope,
              aggregation: row.definition,
              scope,
              period: "Current reference snapshot",
              timeBasis: "Current browser-local state",
              asOf,
              source: row.source,
              verification: "Fictional operational evidence only",
              missingValues: "Unavailable and suppressed are not zero",
            };
            return (
              <ReportChart
                key={row.id}
                headingLevel="h2"
                measureContext={context}
                spec={{
                  kind: "comparison",
                  title: row.label,
                  valueLabel: row.label,
                  description: row.definition,
                  format: row.unit,
                  points: [{ id: row.id, label: "Current", value: row.value }],
                }}
              />
            );
          })}
        <RecordFacts
          items={[
            { label: "As of", value: asOf },
            { label: "Definition version", value: "reference-v1" },
            { label: "Disclosure", value: "Illustrative internal reference; not an approved release" },
          ]}
        />
        <Button
          variant="outline"
          onClick={() => {
            go(kind === "funding" ? routes.networkOpportunities.path : routes.scopedReporting.path);
          }}
        >
          {kind === "funding" ? "Review sponsored opportunities" : "Open scoped reporting"}
        </Button>
      </Stack>
    </PageFrame>
  );
}
