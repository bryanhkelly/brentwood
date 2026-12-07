import { useState, type ReactNode } from "react";
import {
  Button,
  Drawer,
  Field,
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
  const [historyKind, setHistoryKind] = useState<IntelligenceKind | null>(null);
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
        interaction: { selectedId: active?.id ?? null, onSelectionChange: setGroup, onInvestigate: inspect },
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
          onSelectionChange: (id) => setSite(id === "center" || id === "east-bay" ? id : "all"),
          onInvestigate: inspect,
        },
      });
    }
  }
  if (historyKind === kind && isLearning && kind !== "intelligence") {
    return <HistoricalIntelligence onReturn={() => setHistoryKind(null)} />;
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
        title={titles[kind]}
        scope={scope}
        period={period}
        asOf={asOf}
        sections={sections.map((section) => ({
          ...section,
          onOpen: () => {
            setExampleKind(null);
            setHistoryKind(null);
            setInvestigation(null);
            go(section.path);
          },
        }))}
        activeSection={kind}
        measures={measures.map((row) => ({ ...row, context: context(row) }))}
        visuals={visuals}
        filterSummary={
          kind === "funding" ? "Site: " + scope : active && isLearning ? "Offering: " + active.label : "All offerings"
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
                onChange={(event) =>
                  setSite(
                    event.target.value === "center" || event.target.value === "east-bay" ? event.target.value : "all",
                  )
                }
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
              <Select value={active?.id ?? ""} onChange={(event) => setGroup(event.target.value || null)}>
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
              onSelectionChange={setGroup}
            />
          ) : undefined
        }
        actions={
          <Inline>
            {isLearning && (
              <Button variant="outline" onClick={() => kind === "intelligence" ? go(routes.analysis.path) : setHistoryKind(kind)}>
                {kind === "intelligence" ? "Explore participation" : "Historical cohort analysis"}
              </Button>
            )}
            {historicalExample && (
              <Button variant="ghost" onClick={() => setExampleKind(kind)}>
                Historical design example
              </Button>
            )}
          </Inline>
        }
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
      <Drawer
        title={detail?.label ?? fundingDetail?.label ?? "Reporting evidence"}
        open={!!detail || !!fundingDetail}
        onClose={() => setInvestigation(null)}
      >
        <Stack>
          <Typography as="p" tone="muted">
            {period + " · As of " + asOf}
          </Typography>
          {detail && (
            <>
              <Typography as="p">
                Confirmed registration records and reviewed outcomes for this offering. Neither is a distinct network-wide
                learner count.
              </Typography>
              <ReportMatrix
                title="Selected offering evidence"
                columns={[
                  { id: "registrations", label: "Registrations", format: "count" },
                  { id: "completions", label: "Reviewed outcomes", format: "count" },
                ]}
                rows={[
                  {
                    id: detail.id,
                    label: detail.label,
                    values: { registrations: detail.registrations, completions: detail.completions },
                  },
                ]}
              />
              <Typography as="p" tone="muted">
                Source: pilot roster, national offering registration and completion records.
              </Typography>
            </>
          )}
          {fundingDetail && (
            <>
              <Typography as="p">
                Simulated site-level funding evidence. Commitments, claims and reconciled receipts are separate measures.
              </Typography>
              <ReportMatrix
                title="Selected site evidence"
                columns={[{ id: "amount", label: "Amount", format: "usd" }]}
                rows={currentIntelligence(state, "funding", fundingDetail.id)
                  .filter((row) => row.unit === "usd" && !row.suppressed)
                  .map((row) => ({ id: row.id, label: row.label, values: { amount: row.value } }))}
              />
            </>
          )}
        </Stack>
      </Drawer>
    </>
  );
}
