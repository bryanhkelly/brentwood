import { useState } from "react";
import {
  audienceCatalog,
  campaignProjection,
  campaignSenders,
  canScheduleCampaign,
  changeCampaign,
  newCampaign,
  type CampaignRecord,
} from "./campaign-state";
import {
  CampaignDetailPage,
  ProfessionalServicesPage,
  PlatformAccountsPage,
  type EngagementStatus,
  type EngagementView,
  type PlatformGrant,
  Breadcrumbs,
  Button,
  DateRangeField,
  DirectoryTable,
  Field,
  Grid,
  PageFrame,
  PageHeader,
  RecordFacts,
  ReportChart,
  Select,
  Stack,
  Typography,
  Notice,
  Panel,
  type ReportChartSpec,
  type ToastMessage,
} from "../../index";

export function ProfessionalServices() {
  const [view, setView] = useState<EngagementView>("discover");
  const [status, setStatus] = useState<EngagementStatus>("none");
  const [viewpoint, setViewpoint] = useState<"organization" | "provider">("organization");
  const [provider, setProvider] = useState("avery");
  const [service, setService] = useState("curriculum");
  const [slot, setSlot] = useState("December 12, 2026 · 10:00 AM Pacific");
  const [agreedSlot, setAgreedSlot] = useState("");
  const providers = [
    { value: "avery", label: "Avery Consulting" },
    { value: "northbridge", label: "Northbridge Learning" },
  ];
  function advance(next: EngagementStatus) {
    if (status !== "cancelled") setStatus(next);
  }
  return (
    <ProfessionalServicesPage
      view={view}
      status={status}
      viewpoint={viewpoint}
      provider={provider}
      providers={providers}
      providerDescription="Curriculum implementation · Adult learning · North region"
      availability="November–December"
      service={service}
      slot={slot}
      slots={["December 12, 2026 · 10:00 AM Pacific", "December 15, 2026 · 1:00 PM Pacific"]}
      agreedSlot={agreedSlot}
      earnings="$2,400 illustrative provider earnings"
      onViewChange={setView}
      onViewpointChange={setViewpoint}
      onProviderChange={setProvider}
      onServiceChange={setService}
      onSlotChange={setSlot}
      onRequest={() => {
        setStatus("requested");
        setView("acceptance");
      }}
      onAgreeSchedule={() => {
        setAgreedSlot(slot);
        advance("scheduled");
      }}
      onAdvance={advance}
    />
  );
}

export function PlatformAdministration() {
  const people = [
    { value: "jordan", label: "Jordan Ellis", description: "jordan@example.com" },
    { value: "alex", label: "Alex Morgan", description: "alex@example.com" },
    { value: "sam", label: "Sam Rivera", description: "sam@example.com" },
    { value: "riley", label: "Riley Chen", description: "riley@example.com" },
    { value: "avery", label: "Avery Chen", description: "avery@example.com" },
  ];
  const [personId, setPersonId] = useState("alex");
  const [role, setRole] = useState("Site coordinator");
  const [scope, setScope] = useState("North site");
  const [page, setPage] = useState(1);
  const [inspect, setInspect] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [history, setHistory] = useState<string[]>([
    "November 30, 2026 · Jordan Ellis retained Site leader for North site.",
  ]);
  const [grants, setGrants] = useState<PlatformGrant[]>([
    {
      id: "jordan",
      personId: "jordan",
      name: "Jordan Ellis",
      email: "jordan@example.com",
      role: "Site leader",
      scope: "North site",
      state: "Active",
    },
    {
      id: "alex",
      personId: "alex",
      name: "Alex Morgan",
      email: "alex@example.com",
      role: "Instructor",
      scope: "North site",
      state: "Active",
    },
    {
      id: "sam",
      personId: "sam",
      name: "Sam Rivera",
      email: "sam@example.com",
      role: "Guardian",
      scope: "Family authority",
      state: "Pending",
    },
    {
      id: "riley",
      personId: "riley",
      name: "Riley Chen",
      email: "riley@example.com",
      role: "Registrar",
      scope: "Central learning center",
      state: "Active",
    },
    {
      id: "avery",
      personId: "avery",
      name: "Avery Chen",
      email: "avery@example.com",
      role: "Instructor",
      scope: "North site",
      state: "Active",
    },
  ]);
  const person = people.find((item) => item.value === personId);
  const selected = grants.find((grant) => grant.personId === personId);
  const pageSize = 3;
  const pageCount = Math.ceil(grants.length / pageSize);
  const visible = grants.slice((page - 1) * pageSize, page * pageSize);
  function save() {
    if (!person) return;
    setGrants((current) =>
      current.map((grant) => (grant.personId === person.value ? { ...grant, role, scope, state: "Active" } : grant)),
    );
    setHistory((current) => [`${role} granted to ${person.label} for ${scope}.`, ...current]);
    setToasts([{ id: "saved", title: "Role grant saved", description: `${person.label} · ${role}`, tone: "success" }]);
    setInspect(true);
  }
  function revoke() {
    if (!person || !selected || selected.state === "Revoked") return;
    setGrants((current) =>
      current.map((grant) => (grant.personId === person.value ? { ...grant, state: "Revoked" } : grant)),
    );
    setHistory((current) => [`Access revoked for ${person.label}.`, ...current]);
    setToasts([{ id: "revoked", title: "Access revoked", description: person.label, tone: "attention" }]);
  }
  return (
    <PlatformAccountsPage
      subtitle="A role grant updates the selected person's fictional record and history."
      people={people}
      personId={personId}
      role={role}
      roles={["Site coordinator", "Registrar", "Curriculum provider"]}
      scope={scope}
      scopes={["North site", "Central learning center"]}
      grants={visible}
      page={page}
      pageCount={pageCount}
      selected={selected}
      inspect={inspect}
      history={history}
      toasts={toasts}
      onPersonChange={setPersonId}
      onRoleChange={setRole}
      onScopeChange={setScope}
      onPageChange={setPage}
      onSave={save}
      onRevoke={revoke}
      onInspect={() => setInspect(true)}
      onDismissToast={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))}
    />
  );
}

export function CampaignOperations({
  initialName,
  initialContent,
  record,
  onRecordChange,
  onBack,
}: {
  initialName?: string;
  initialContent?: string;
  record?: CampaignRecord;
  onRecordChange?: (record: CampaignRecord) => void;
  onBack?: () => void;
} = {}) {
  const [local, setLocal] = useState(() =>
    newCampaign(
      1,
      null,
      initialName ?? "December learning preview",
      initialContent ?? "Join us for the December learning preview.",
    ),
  );
  const current = record ?? local;
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  function update(next: CampaignRecord) {
    if (onRecordChange) onRecordChange(next);
    else setLocal(next);
  }
  function command(action: Parameters<typeof changeCampaign>[1]) {
    const next = changeCampaign(current, action);
    if (next === current) return;
    update(next);
    if (action === "schedule" || action === "reconcile") {
      setToasts([
        {
          id: action,
          title: action === "schedule" ? "Campaign scheduled" : "Delivery reconciled",
          tone: action === "schedule" ? "info" : "success",
        },
      ]);
    }
  }
  return (
    <CampaignDetailPage
      draft={current.draft}
      state={current.status}
      projection={campaignProjection(current.draft)}
      snapshot={current.snapshot}
      audiences={Object.keys(audienceCatalog)}
      senders={campaignSenders}
      canSchedule={canScheduleCampaign(current)}
      onDraftChange={(draft) => {
        if (current.status === "draft") update({ ...current, draft });
      }}
      onSchedule={() => command("schedule")}
      onReconcile={() => command("reconcile")}
      onCancel={() => command("cancel")}
      onReturnToDraft={() => command("reopen")}
      onRetry={() => command("retry")}
      onBack={onBack}
      toasts={toasts}
      onDismissToast={(id) => setToasts((items) => items.filter((toast) => toast.id !== id))}
    />
  );
}

type ReportRow = { id: string; label: string; participation: number; completion: number; attendance: number };
type ReportingProjection = {
  participation: number;
  completion: number;
  attendance: number;
  definition: string;
  population: string;
  source: string;
  evidence: string;
  rows: readonly ReportRow[];
};
type ReportingScope = "Site" | "Region" | "Program" | "Teacher" | "Registrar" | "Sponsor" | "Platform";
const reportingProjections: Record<ReportingScope, ReportingProjection> = {
  Site: {
    participation: 86,
    completion: 74,
    attendance: 91,
    definition: "Distinct participants with an active enrollment at the selected site.",
    population: "Participants enrolled at North community center",
    source: "Site attendance ledger",
    evidence: "Site roster snapshot",
    rows: [
      { id: "north", label: "North community center", participation: 86, completion: 74, attendance: 91 },
      { id: "room", label: "Room A cohort", participation: 40, completion: 80, attendance: 95 },
    ],
  },
  Region: {
    participation: 220,
    completion: 68,
    attendance: 88,
    definition: "Distinct participants across sites in the selected region.",
    population: "Participants in the North region",
    source: "Regional participation rollup",
    evidence: "Regional monthly rollup",
    rows: [{ id: "region", label: "North region", participation: 220, completion: 68, attendance: 88 }],
  },
  Program: {
    participation: 310,
    completion: 72,
    attendance: 90,
    definition: "Distinct participants enrolled in the selected program.",
    population: "Digital skills participants",
    source: "Program enrollment ledger",
    evidence: "Program enrollment snapshot",
    rows: [{ id: "program", label: "Digital skills", participation: 310, completion: 72, attendance: 90 }],
  },
  Teacher: {
    participation: 24,
    completion: 81,
    attendance: 96,
    definition: "Distinct learners on the selected teacher's roster.",
    population: "Avery Chen roster",
    source: "Teacher attendance record",
    evidence: "Section attendance record",
    rows: [{ id: "teacher", label: "Avery Chen section", participation: 24, completion: 81, attendance: 96 }],
  },
  Registrar: {
    participation: 140,
    completion: 63,
    attendance: 77,
    definition: "Distinct applicants and enrolled learners in the registrar queue.",
    population: "Registrar-managed records",
    source: "Admissions and enrollment register",
    evidence: "Registrar decision register",
    rows: [{ id: "registrar", label: "Open admission decisions", participation: 140, completion: 63, attendance: 77 }],
  },
  Sponsor: {
    participation: 58,
    completion: 70,
    attendance: 84,
    definition: "Sponsor-funded participants with an active benefit in the selected period.",
    population: "Harbor sponsor benefit holders",
    source: "Sponsor award ledger",
    evidence: "Sponsor benefit ledger",
    rows: [{ id: "sponsor", label: "Harbor sponsor cohort", participation: 58, completion: 70, attendance: 84 }],
  },
  Platform: {
    participation: 1280,
    completion: 69,
    attendance: 86,
    definition: "Distinct participants across authorized platform scopes.",
    population: "All authorized example organizations",
    source: "Platform participation snapshot",
    evidence: "Cross-organization snapshot",
    rows: [
      { id: "platform", label: "All authorized organizations", participation: 1280, completion: 69, attendance: 86 },
    ],
  },
};
const octoberProjections: Record<ReportingScope, ReportingProjection> = {
  Site: {
    participation: 64,
    completion: 71,
    attendance: 89,
    definition: "Distinct participants with an active enrollment at the selected site.",
    population: "Participants enrolled at North community center",
    source: "Site attendance ledger",
    evidence: "Site roster snapshot",
    rows: [
      { id: "north", label: "North community center", participation: 64, completion: 71, attendance: 89 },
      { id: "room", label: "Room A cohort", participation: 28, completion: 76, attendance: 92 },
    ],
  },
  Region: {
    participation: 198,
    completion: 66,
    attendance: 85,
    definition: "Distinct participants across sites in the selected region.",
    population: "Participants in the North region",
    source: "Regional participation rollup",
    evidence: "Regional monthly rollup",
    rows: [{ id: "region", label: "North region", participation: 198, completion: 66, attendance: 85 }],
  },
  Program: {
    participation: 286,
    completion: 70,
    attendance: 87,
    definition: "Distinct participants enrolled in the selected program.",
    population: "Digital skills participants",
    source: "Program enrollment ledger",
    evidence: "Program enrollment snapshot",
    rows: [{ id: "program", label: "Digital skills", participation: 286, completion: 70, attendance: 87 }],
  },
  Teacher: {
    participation: 19,
    completion: 78,
    attendance: 94,
    definition: "Distinct learners on the selected teacher's roster.",
    population: "Avery Chen roster",
    source: "Teacher attendance record",
    evidence: "Section attendance record",
    rows: [{ id: "teacher", label: "Avery Chen section", participation: 19, completion: 78, attendance: 94 }],
  },
  Registrar: {
    participation: 126,
    completion: 61,
    attendance: 74,
    definition: "Distinct applicants and enrolled learners in the registrar queue.",
    population: "Registrar-managed records",
    source: "Admissions and enrollment register",
    evidence: "Registrar decision register",
    rows: [{ id: "registrar", label: "Open admission decisions", participation: 126, completion: 61, attendance: 74 }],
  },
  Sponsor: {
    participation: 41,
    completion: 67,
    attendance: 80,
    definition: "Sponsor-funded participants with an active benefit in the selected period.",
    population: "Harbor sponsor benefit holders",
    source: "Sponsor award ledger",
    evidence: "Sponsor benefit ledger",
    rows: [{ id: "sponsor", label: "Harbor sponsor cohort", participation: 41, completion: 67, attendance: 80 }],
  },
  Platform: {
    participation: 1194,
    completion: 66,
    attendance: 83,
    definition: "Distinct participants across authorized platform scopes.",
    population: "All authorized example organizations",
    source: "Platform participation snapshot",
    evidence: "Cross-organization snapshot",
    rows: [
      { id: "platform", label: "All authorized organizations", participation: 1194, completion: 66, attendance: 83 },
    ],
  },
};
const reportingByWindow: Record<string, Record<ReportingScope, ReportingProjection>> = {
  "2026-11-01|2026-11-30": reportingProjections,
  "2026-10-01|2026-10-31": octoberProjections,
};
export function OperationalReporting() {
  const [scope, setScope] = useState<ReportingScope>("Site");
  const [start, setStart] = useState("2026-11-01");
  const [end, setEnd] = useState("2026-11-30");
  const projection = reportingByWindow[start + "|" + end]?.[scope];
  const spec: ReportChartSpec | undefined = projection
    ? {
        kind: "comparison",
        title: "Operational participation",
        description: projection.definition,
        valueLabel: "Active participants",
        points: projection.rows.map((row) => ({ id: row.id, label: row.label, value: row.participation })),
      }
    : undefined;
  return (
    <PageFrame width="wide" aria-labelledby="operational-reporting-title">
      <PageHeader
        titleId="operational-reporting-title"
        title="Operational reporting"
        eyebrow="Role-based evidence"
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
          <Select value={scope} onChange={(event) => setScope(event.target.value as ReportingScope)}>
            <option>Site</option>
            <option>Region</option>
            <option>Program</option>
            <option>Teacher</option>
            <option>Registrar</option>
            <option>Sponsor</option>
            <option>Platform</option>
          </Select>
        </Field>
        <DateRangeField
          groupLabel="Evidence window"
          start={start}
          end={end}
          onStartChange={setStart}
          onEndChange={setEnd}
          timezone="Pacific Time"
          presets={[
            { id: "november", label: "November 2026", start: "2026-11-01", end: "2026-11-30" },
            { id: "october", label: "October 2026", start: "2026-10-01", end: "2026-10-31" },
            { id: "september", label: "September 2026", start: "2026-09-01", end: "2026-09-30" },
          ]}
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
                verification: "Fictional only",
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
            No observations for this evidence window. November 2026 and October 2026 are the only fictional periods.
          </Notice>
        )}
      </Stack>
    </PageFrame>
  );
}
