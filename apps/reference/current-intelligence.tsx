import { distributedEvidence } from "./class-instruction-state.ts";
import { useState } from "react";
import {
  DashboardPanel,
  Field,
  Link,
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
import { referenceOfferings } from "./reference-offerings";
import { enrolledPeople, leadershipConfirmed, type PilotState } from "./state";
import { routes } from "./routes";
import { HistoricalIntelligence } from "./historical-intelligence";
import { ExecutiveIntelligenceOverview } from "./executive-intelligence-overview";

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
  go,
}: {
  kind: IntelligenceKind;
  state: PilotState;
  asOf: string;
  go: (path: string) => void;
}) {
  const [pilotAnalysis, setPilotAnalysis] = useState(false);
  const [site, setSite] = useState<"all" | "center" | "east-bay">("all");
  const [group, setGroup] = useState<string | null>(null);
  const [investigation, setInvestigation] = useState<{ kind: IntelligenceKind; id: string } | null>(null);
  const network = referenceOfferings(state).filter((row) => row.national);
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
            ? distributedEvidence(state).completions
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
        ? "Both educator practice sites"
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
      verification: "Operational records",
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
  if (kind === "impact") visuals.reverse();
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
          scope: "Both educator practice sites",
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
  if (kind === "intelligence") {
    return (
      <ExecutiveIntelligenceOverview
        navigate={(path) => {
          setPilotAnalysis(false);
          go(path);
        }}
        currentRegistrations={cohorts.reduce((sum, row) => sum + row.registrations, 0)}
        currentReviewed={
          cohorts.every((row) => row.completions !== null)
            ? cohorts.reduce((sum, row) => sum + (row.completions ?? 0), 0)
            : null
        }
        currentOfferings={cohorts.length}
      />
    );
  }
  if (kind === "analysis" && !pilotAnalysis) {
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
  return (
    <>
      {kind !== "funding" && (
        <Notice>
          Headline measures use the current browser-local pilot and national offerings. Closed-cohort archive evidence
          is on <Link href={"#" + routes.analysis.path}>Participation analysis</Link>; funding uses live opportunity and
          licensing records in this browser.
        </Notice>
      )}
      <ReportWorkspace
        key={kind}
        title={kind === "analysis" ? "Current participation" : titles[kind]}
        scope={scope}
        period={period}
        asOf={asOf}
        sections={sections.map((section) => ({
          ...section,
          onOpen: () => {
            setPilotAnalysis(false);
            setInvestigation(null);
            go(section.path);
          },
        }))}
        activeSection={kind}
        measures={(kind === "impact"
          ? [...measures].sort(
              (a, b) => Number(b.id === "completion_decisions") - Number(a.id === "completion_decisions"),
            )
          : measures
        ).map((row) => ({ ...row, context: context(row) }))}
        visuals={visuals}
        highlights={
          kind === "geography"
            ? [
                {
                  id: "distribution",
                  label: "Delivery footprint",
                  detail: "Local distributed classes and national online offerings are recorded separately.",
                },
                {
                  id: "coverage",
                  label: "Geographic evidence",
                  detail:
                    "Verified location assignments are not available. No coverage map or geographic reach total is inferred.",
                },
              ]
            : kind === "funding"
              ? [
                  {
                    id: "commitments",
                    label: "Award commitments",
                    detail:
                      "Committed funding, submitted claims and reconciled receipts represent distinct financial stages.",
                  },
                  {
                    id: "curriculum",
                    label: "Curriculum procurement",
                    detail: "Order commitments, allocated payments and fulfilled licenses are tracked separately.",
                  },
                ]
              : [
                  {
                    id: "participation",
                    label: kind === "impact" ? "Reviewed outcomes" : "Current participation",
                    detail:
                      kind === "impact"
                        ? "Reviewed decisions require recorded completion evidence; activity alone is not an outcome."
                        : "The offering table shows current registration and reviewed completion records, not historical trends.",
                  },
                  {
                    id: "evidence",
                    label: "Evidence coverage",
                    detail:
                      "Attendance and survey results remain restricted when the recorded population is too small.",
                  },
                ]
        }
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
                      Current operational evidence.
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
                <option value="all">All practice sites</option>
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
          ) : kind === "funding" ? (
            <ReportMatrix
              title="Funding and procurement by site"
              columns={[
                { id: "funding_award_commitment", label: "Commitments", format: "usd" },
                { id: "funding_claims", label: "Claims", format: "usd" },
                { id: "funding_reconciled_receipts", label: "Reconciled receipts", format: "usd" },
                { id: "curriculum_allocated_payments", label: "Curriculum payments", format: "usd" },
              ]}
              rows={sites.map((item) => ({
                id: item.id,
                label: item.label,
                values: Object.fromEntries(
                  currentIntelligence(state, "funding", item.id).map((row) => [row.id, row.value]),
                ),
                onOpen: () => inspect(item.id),
              }))}
              selectedId={site === "all" ? null : site}
              onSelectionChange={(id) => {
                setInvestigation(null);
                setSite(id === "center" || id === "east-bay" ? id : "all");
              }}
            />
          ) : (
            <DashboardPanel title="Delivery and geographic attribution">
              <Stack gap="compact">
                {measures.map((row) => (
                  <Typography key={row.id} as="p">
                    {row.label}: {row.value === null ? "Unavailable" : row.value} · {row.definition}
                  </Typography>
                ))}
              </Stack>
            </DashboardPanel>
          )
        }
        dataLabel="Current snapshot"
        notice={
          <Notice>
            Current operational evidence. Archived cohorts are a separate report; verified geography and production
            outcomes require additional source records.
          </Notice>
        }
        footer={
          <DashboardPanel title="Related workspace">
            <Stack gap="compact">
              <Link href={"#" + (kind === "funding" ? routes.networkOpportunities.path : routes.scopedReporting.path)}>
                {kind === "funding" ? "Sponsored opportunities" : "Organization reporting"}
              </Link>
              <Link href={"#" + routes.reportCenter.path}>Report center</Link>
              <Link href={"#" + routes.executiveDashboard.path}>Executive dashboard</Link>
            </Stack>
          </DashboardPanel>
        }
      />
    </>
  );
}
