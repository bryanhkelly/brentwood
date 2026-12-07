import { useState, type ReactNode } from "react";
import {
  Button,
  Field,
  Grid,
  MetricCard,
  DashboardPanel,
  PageFrame,
  PageHeader,
  ReportChart,
  Inline,
  Notice,
  ReportMatrix,
  ReportWorkspace,
  Select,
  Stack,
  Typography,
  type ReportMeasureContext,
  type ReportWorkspaceVisual,
} from "@becomuna/brentwood";
import { currentIntelligence, type IntelligenceKind, type ReportingMeasure } from "./reporting-state";
import { ecosystemOfferings } from "./ecosystem-state";
import { enrolledPeople, leadershipConfirmed, offeringCompletion, type PilotState } from "./state";
import { routes } from "./routes";
import { HistoricalIntelligence } from "./historical-intelligence";
import { historicalReport } from "./intelligence-history";

const titles: Record<IntelligenceKind, string> = {
  intelligence: "National executive intelligence",
  geography: "Geographic intelligence",
  funding: "Partnerships & funding",
  impact: "Community impact",
  reports: "Operational reporting",
  analysis: "Participation analysis",
};
const sections = [
  { id: "intelligence", label: "Overview", path: routes.intelligence.path },
  { id: "analysis", label: "Participation", path: routes.analysis.path },
  { id: "reports", label: "Operations", path: routes.reports.path },
  { id: "impact", label: "Outcomes", path: routes.impact.path },
  { id: "geography", label: "Geography", path: routes.geography.path },
  { id: "funding", label: "Funding", path: routes.funding.path },
];
const sites = [
  { id: "center", label: "Community Learning Center" },
  { id: "east-bay", label: "East Bay site" },
] as const;
const period = "Current reference snapshot";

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
  const [exampleKind, setExampleKind] = useState<IntelligenceKind | null>(null);
  const [pilotAnalysis, setPilotAnalysis] = useState(false);
  const [site, setSite] = useState<"all" | "center" | "east-bay">("all");
  const [group, setGroup] = useState<string | null>(null);
  const [investigation, setInvestigation] = useState<{ kind: IntelligenceKind; id: string } | null>(null);
  const network = ecosystemOfferings(state.networkDistribution, state.curriculum.versions).filter(
    (row) => row.national,
  );
  const cohorts = [
    {
      id: "pilot",
      label: "Digital skills pilot",
      registrations: enrolledPeople(state).length,
      completions: Number(state.completionAwarded),
    },
    ...network.map((row) => ({
      id: row.id,
      label: row.title,
      registrations: Number(Object.hasOwn(state.ecosystem, row.id)),
      completions:
        row.id === "demo-leadership"
          ? Number(leadershipConfirmed(state))
          : row.id === "network-local"
            ? Number(offeringCompletion(state, "network-local").confirmed)
            : null,
    })),
  ];
  const active = cohorts.find((row) => row.id === group);
  const isLearning = kind !== "funding" && kind !== "geography";
  const inspected = investigation?.kind === kind ? investigation.id : null;
  const detail = isLearning ? cohorts.find((row) => row.id === inspected) : undefined;
  const fundingDetail = kind === "funding" ? sites.find((row) => row.id === inspected) : undefined;
  const inspect = (id: string) => setInvestigation({ kind, id });
  const focusOffering = (id: string | null) => {
    setInvestigation(null);
    setGroup(id);
  };
  const scope =
    kind === "funding"
      ? site === "all"
        ? "Both fictional educator practice sites"
        : (sites.find((row) => row.id === site)?.label ?? "Selected site")
      : "National initiative reference scope" + (isLearning && active ? " · " + active.label : "");
  const allMeasures = currentIntelligence(state, kind, site);
  const measures = allMeasures.flatMap((row) => {
    if (!isLearning || !active) return [row];
    if (row.id === "class_enrollment_records")
      return [
        { ...row, value: active.registrations, definition: "Confirmed registration records in the selected offering." },
      ];
    if (row.id === "completion_decisions")
      return [
        { ...row, value: active.completions, definition: "Reviewed completion decisions in the selected offering." },
      ];
    if (active.id === "pilot" && ["attendance_present_or_late_rate", "survey_response_records"].includes(row.id))
      return [row];
    return [];
  });
  function context(row: ReportingMeasure): ReportMeasureContext {
    return {
      id: row.id,
      definitionVersion: "reference-v1",
      definition: row.definition,
      unit: row.unit,
      population: scope,
      aggregation: row.definition,
      scope,
      period,
      timeBasis: "Current browser-local state",
      asOf,
      source: row.source,
      verification: "Fictional operational evidence only",
      missingValues: "Unavailable and suppressed are not zero",
    };
  }
  const visuals: ReportWorkspaceVisual[] = [];
  if (isLearning) {
    for (const metric of [
      { id: "registrations", title: "Registrations by offering", label: "Registration records" },
      { id: "completions", title: "Reviewed outcomes by offering", label: "Completion decisions" },
    ] as const) {
      const row = allMeasures.find(
        (item) => item.id === (metric.id === "registrations" ? "class_enrollment_records" : "completion_decisions"),
      );
      if (!row) continue;
      visuals.push({
        id: metric.id,
        spec: {
          kind: "comparison",
          title: metric.title,
          description: "Select an offering to focus both visuals and the headline measures.",
          valueLabel: metric.label,
          points: cohorts.map((cohort) => ({ id: cohort.id, label: cohort.label, value: cohort[metric.id] })),
        },
        context: {
          ...context(row),
          scope: "National initiative reference scope",
          population: "Pilot and national offerings",
        },
        interaction: { selectedId: active?.id ?? null, onSelectionChange: focusOffering, onInvestigate: inspect },
      });
    }
  }
  if (kind === "funding") {
    for (const id of ["funding_award_commitment", "funding_reconciled_receipts"]) {
      const row = allMeasures.find((item) => item.id === id);
      if (!row) continue;
      visuals.push({
        id,
        spec: {
          kind: "comparison",
          title: row.label + " by site",
          description: "Select a site to update the headline measures. Commitments are not receipts.",
          valueLabel: row.label,
          format: "usd",
          points: sites.map((item) => ({
            id: item.id,
            label: item.label,
            value: currentIntelligence(state, "funding", item.id).find((measure) => measure.id === id)?.value ?? null,
          })),
        },
        context: {
          ...context(row),
          scope: "Both fictional educator practice sites",
          population: "Both practice sites",
        },
        interaction: {
          selectedId: site === "all" ? null : site,
          onSelectionChange: (id) => {
            setInvestigation(null);
            setSite(id === "center" || id === "east-bay" ? id : "all");
          },
          onInvestigate: inspect,
        },
      });
    }
  }
  if (kind === "intelligence" && exampleKind !== kind) {
    const archive = historicalReport(6, []);
    const rate = archive.current.rate;
    const prior = archive.prior;
    const periodLabel = "Jun–Nov 2026 · fictional historical cohorts";
    return (
      <PageFrame width="dashboard">
        <PageHeader
          title="National executive overview"
          subtitle={periodLabel}
          actions={
            <Button
              onClick={() => {
                setPilotAnalysis(false);
                go(routes.analysis.path);
              }}
            >
              Open Intelligence
            </Button>
          }
        />
        <Stack gap="standard">
          <Grid columns={4} gap="compact">
            <MetricCard
              emphasis="hero"
              label="Registrations"
              value={archive.current.registrations}
              comparison={{
                current: archive.current.registrations,
                prior: prior?.registrations ?? null,
                basis: "Dec–May",
                format: "count",
              }}
            />
            <MetricCard
              emphasis="hero"
              label="Distinct learners"
              value={archive.current.participants}
              comparison={{
                current: archive.current.participants,
                prior: prior?.participants ?? null,
                basis: "Dec–May",
                format: "count",
              }}
            />
            <MetricCard
              emphasis="hero"
              label="Reviewed completions"
              value={archive.current.reviewed}
              comparison={{
                current: archive.current.reviewed,
                prior: prior?.reviewed ?? null,
                basis: "Dec–May",
                format: "count",
              }}
            />
            <MetricCard
              emphasis="hero"
              label="Completion rate"
              value={rate === null ? "Unavailable" : rate.toFixed(1) + "%"}
              comparison={{ current: rate, prior: prior?.rate ?? null, basis: "Dec–May", format: "percent" }}
            />
          </Grid>
          <Grid columns={2} gap="compact">
            <ReportChart
              compact
              headingLevel="h2"
              exactValues="disclosure"
              spec={{
                kind: "trend",
                title: "Participation and reviewed outcomes",
                description: "Monthly registrations and reviewed completions",
                valueLabel: "Registrations",
                points: archive.monthly.map((row) => ({ id: row.id, label: row.label, value: row.registrations })),
                comparisonSeries: [
                  {
                    id: "reviewed",
                    label: "Reviewed completions",
                    points: archive.monthly.map((row) => ({ id: row.id, label: row.label, value: row.reviewed })),
                  },
                ],
              }}
            />
            <ReportChart
              compact
              headingLevel="h2"
              exactValues="disclosure"
              spec={{
                kind: "comparison",
                title: "Registrations by program",
                description: "Selected six-month archive",
                valueLabel: "Registrations",
                points: archive.programs.map((row) => ({
                  id: row.id,
                  label: row.label,
                  value: row.current.registrations,
                })),
              }}
            />
          </Grid>
          <ReportMatrix
            title="Program outcomes"
            columns={[
              { id: "registrations", label: "Registrations", format: "count" },
              { id: "reviewed", label: "Reviewed completions", format: "count" },
              { id: "rate", label: "Completion rate", format: "percent", barMaximum: 100 },
            ]}
            rows={archive.programs.map((row) => ({
              id: row.id,
              label: row.label,
              values: {
                registrations: row.current.registrations,
                reviewed: row.current.reviewed,
                rate: row.current.rate,
              },
            }))}
          />
          <DashboardPanel
            title="Current pilot activity"
            description="Separate browser-local operational snapshot; not included in historical results."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setPilotAnalysis(true);
                  go(routes.analysis.path);
                }}
              >
                Open current pilot
              </Button>
            }
          >
            <Grid columns={3} gap="compact">
              <Typography as="p">
                National initiative registrations: {cohorts.reduce((sum, row) => sum + row.registrations, 0)}
              </Typography>
              <Typography as="p">
                National initiative completions: {cohorts.reduce((sum, row) => sum + (row.completions ?? 0), 0)}
              </Typography>
              <Typography as="p">National initiatives: {cohorts.length}</Typography>
            </Grid>
            <Button variant="ghost" onClick={() => go(routes.scopedReporting.path)}>
              View reporting
            </Button>
          </DashboardPanel>
        </Stack>
      </PageFrame>
    );
  }
  if (kind === "analysis" && !pilotAnalysis && exampleKind !== kind) {
    return (
      <HistoricalIntelligence
        onReturn={() => setPilotAnalysis(true)}
        onNavigate={(path) => {
          setPilotAnalysis(false);
          go(path);
        }}
      />
    );
  }
  if (exampleKind === kind && historicalExample)
    return (
      <Stack gap="relaxed">
        <Notice>
          Illustrative historical design example. Values below are authored fixtures, not current ecosystem evidence.
        </Notice>
        <Button variant="outline" onClick={() => setExampleKind(null)}>
          Return to current ecosystem reporting
        </Button>
        {historicalExample}
      </Stack>
    );
  return (
    <>
      <ReportWorkspace
        key={kind}
        title={kind === "analysis" ? "Current pilot activity" : titles[kind]}
        scope={scope}
        period={period}
        asOf={asOf}
        sections={sections.map((section) => ({
          ...section,
          onOpen: () => {
            setExampleKind(null);
            setPilotAnalysis(false);
            setInvestigation(null);
            go(section.path);
          },
        }))}
        activeSection={kind}
        measures={measures.map((row) => ({ ...row, context: context(row) }))}
        visuals={visuals}
        detail={
          detail || active || fundingDetail
            ? {
                id: detail?.id ?? active?.id ?? fundingDetail!.id,
                activate: !!detail || !!fundingDetail,
                title: detail?.label ?? active?.label ?? fundingDetail!.label,
                content: (
                  <Stack gap="compact">
                    <Typography as="p" tone="muted">
                      {period}
                    </Typography>
                    {(detail ?? active) && (
                      <>
                        <Typography as="p">Registrations: {(detail ?? active)!.registrations}</Typography>
                        <Typography as="p">
                          Reviewed outcomes: {(detail ?? active)!.completions ?? "Unavailable"}
                        </Typography>
                      </>
                    )}
                    {fundingDetail &&
                      currentIntelligence(state, "funding", fundingDetail.id)
                        .filter((row) => row.unit === "usd" && !row.suppressed)
                        .map((row) => (
                          <Typography key={row.id} as="p">
                            {row.label}:{" "}
                            {row.value === null
                              ? "Unavailable"
                              : row.value.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                          </Typography>
                        ))}
                    <Typography as="p" tone="muted">
                      Current fictional operational evidence.
                    </Typography>
                  </Stack>
                ),
                onClear: () => {
                  setInvestigation(null);
                  setGroup(null);
                },
              }
            : undefined
        }
        filterSummary={
          kind === "funding" && site !== "all"
            ? "Site: " + scope
            : active && isLearning
              ? "Offering: " + active.label
              : undefined
        }
        onReset={
          kind === "funding" || isLearning
            ? () => {
                if (kind === "funding") setSite("all");
                else setGroup(null);
              }
            : undefined
        }
        filters={
          kind === "funding" ? (
            <Field label="Reporting site">
              <Select
                value={site}
                onChange={(event) => {
                  setInvestigation(null);
                  setSite(
                    event.target.value === "center" || event.target.value === "east-bay" ? event.target.value : "all",
                  );
                }}
              >
                <option value="all">All fictional practice sites</option>
                {sites.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </Field>
          ) : isLearning ? (
            <Field label="Offering">
              <Select value={active?.id ?? ""} onChange={(event) => focusOffering(event.target.value || null)}>
                <option value="">All offerings</option>
                {cohorts.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </Field>
          ) : undefined
        }
        matrix={
          isLearning ? (
            <ReportMatrix
              title="Offering performance"
              columns={[
                { id: "registrations", label: "Registrations", format: "count" },
                { id: "completions", label: "Reviewed outcomes", format: "count" },
              ]}
              rows={cohorts.map((item) => ({
                id: item.id,
                label: item.label,
                values: { registrations: item.registrations, completions: item.completions },
                onOpen: () => inspect(item.id),
              }))}
              selectedId={active?.id ?? null}
              onSelectionChange={focusOffering}
            />
          ) : undefined
        }
        actions={
          <Inline>
            {isLearning && (
              <Button
                variant="outline"
                onClick={() => {
                  setPilotAnalysis(false);
                  if (kind !== "analysis") go(routes.analysis.path);
                }}
              >
                Historical cohort analysis
              </Button>
            )}
            {historicalExample && (
              <Button variant="ghost" onClick={() => setExampleKind(kind)}>
                Design reference
              </Button>
            )}
          </Inline>
        }
        dataLabel="Fictional current snapshot"
        notice={
          <Notice>
            Fictional current operational evidence. Archived cohorts are a separate report; verified geography and
            production outcomes require additional source records.
          </Notice>
        }
        footer={
          <Button
            variant="outline"
            onClick={() => go(kind === "funding" ? routes.networkOpportunities.path : routes.scopedReporting.path)}
          >
            {kind === "funding" ? "Review sponsored opportunities" : "Open scoped reporting"}
          </Button>
        }
      />
    </>
  );
}
