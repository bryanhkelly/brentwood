import { useState, type ComponentProps } from "react";
import {
  advanceEngagement,
  changeGrant,
  accountStatus,
  effectiveGrants,
  bindDemoIdentity,
  acceptAssignment,
  revokeAssignment,
  suspendOrganizationAccess,
  setDemoGlobalAccountStatus,
  scopeOrganizations,
  guardianPurposes,
  establishGuardianAuthority,
  revokeGuardianAuthority,
  guardianCanRead,
  type GuardianPurpose,
  grantRoles,
  grantScopes,
  initialEngagement,
  initialRegistry,
  serviceSlots,
  type EngagementRecord,
  type GrantRegistry,
} from "./engagement-state";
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
  ReportCenterPage,
  ProfessionalServicesPage,
  PlatformAccountsPage,
  Button,
  Field,
  Inline,
  Input,
  Notice,
  Panel,
  RecordFacts,
  Select,
  Stack,
  type EngagementStatus,
  type EngagementView,
  type ReportChartSpec,
  type ToastMessage,
} from "../../index";

export function ProfessionalServices({
  record,
  onChange,
}: {
  record?: EngagementRecord;
  onChange?: (record: EngagementRecord) => void;
} = {}) {
  const [view, setView] = useState<EngagementView>("discover");
  const [local, setLocal] = useState(initialEngagement);
  const current = record ?? local;
  const persist = onChange ?? setLocal;
  const { status, provider, service, slot, agreedSlot } = current;
  const [viewpoint, setViewpoint] = useState<"organization" | "provider">("organization");
  const providers = [
    { value: "avery", label: "Avery Consulting" },
    { value: "northbridge", label: "Northbridge Learning" },
  ];
  function advance(next: EngagementStatus) {
    persist(advanceEngagement(current, next));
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
      slots={serviceSlots}
      agreedSlot={agreedSlot}
      earnings="$2,400 illustrative provider earnings"
      onViewChange={setView}
      onViewpointChange={setViewpoint}
      onProviderChange={(provider) => {
        if ((status === "none" || status === "cancelled") && providers.some((item) => item.value === provider)) {
          persist({ ...current, provider });
        }
      }}
      onServiceChange={(service) => {
        if ((status === "none" || status === "cancelled") && ["curriculum", "training"].includes(service)) {
          persist({ ...current, service });
        }
      }}
      onSlotChange={(slot) => {
        if (status === "accepted" && serviceSlots.some((value) => value === slot)) persist({ ...current, slot });
      }}
      onRequest={() => {
        advance("requested");
        setView("acceptance");
      }}
      onAgreeSchedule={() => {
        advance("scheduled");
      }}
      onAdvance={advance}
    />
  );
}

const accountStatusLabels = { pending: "Pending", active: "Active", disabled: "Disabled" } as const;

/** The PlatformAccountsPage props this reference example composes; the reference application renders them directly. */
export function usePlatformAccountsProps({
  registry,
  onChange,
}: {
  registry?: GrantRegistry;
  onChange?: (registry: GrantRegistry) => void;
} = {}): ComponentProps<typeof PlatformAccountsPage> {
  const people = [
    { value: "jordan", label: "Jordan Ellis", description: "jordan@example.com" },
    { value: "alex", label: "Alex Morgan", description: "alex@example.com" },
    { value: "sam", label: "Sam Rivera", description: "sam@example.com" },
    { value: "riley", label: "Riley Chen", description: "riley@example.com" },
    { value: "avery", label: "Avery Chen", description: "avery@example.com" },
  ];
  const [personId, setPersonId] = useState("alex");
  const [role, setRole] = useState("Registrar");
  const [scope, setScope] = useState("North site");
  const [organization, setOrganization] = useState("Community Learning Network");
  const [actor, setActor] = useState("organization");
  const [email, setEmail] = useState("");
  const [purpose, setPurpose] = useState<GuardianPurpose>("learning");
  const [page, setPage] = useState(1);
  const [inspect, setInspect] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [local, setLocal] = useState(initialRegistry);
  const current = registry ?? local;
  const persist = onChange ?? setLocal;
  const { grants, history } = current;
  const person = people.find((item) => item.value === personId);
  const covered = grants.filter((grant) => scopeOrganizations[grant.scope] === organization);
  const directory =
    actor === "platform"
      ? grants
      : actor === "person"
        ? grants.filter((grant) => grant.personId === personId)
        : covered;
  const assignments = directory.filter((grant) => grant.personId === personId);
  const selected = assignments.find(
    (grant) => grant.role === role && grant.scope === scope && grant.state !== "Revoked",
  );
  const pageSize = 3;
  const pageCount = Math.max(1, Math.ceil(directory.length / pageSize));
  const visible = directory.slice((Math.min(page, pageCount) - 1) * pageSize, Math.min(page, pageCount) * pageSize);
  const invitation = changeGrant(current, personId, role, scope, false, organization);
  const binding = bindDemoIdentity(current, personId, email, organization);
  const suspension = suspendOrganizationAccess(current, personId, organization);
  const status = accountStatus(current, personId);
  const verifier = organization === "Community Learning Network" ? "community-admin" : "partner-admin";
  const authority = establishGuardianAuthority(current, personId, purpose, organization, verifier);
  function save() {
    if (!person || actor !== "organization" || invitation === current) return;
    persist(invitation);
    setToasts([
      { id: "saved", title: "Role invitation created", description: person.label + " · " + role, tone: "success" },
    ]);
    setInspect(true);
  }
  function revoke() {
    if (!person || !selected || actor !== "organization") return;
    const next = revokeAssignment(current, selected.id, organization);
    if (next === current) return;
    persist(next);
    setToasts([{ id: "revoked", title: "Access revoked", description: person.label, tone: "attention" }]);
  }
  return {
    subtitle: "Account status and organization assignments are separate.",
    people: people,
    personId: personId,
    role: role,
    roles: grantRoles,
    scope: scope,
    scopes: grantScopes.filter((item) => scopeOrganizations[item] === organization),
    grants: visible,
    page: Math.min(page, pageCount),
    pageCount: pageCount,
    selected: selected,
    inspect: inspect,
    history: history,
    toasts: toasts,
    invitationAllowed: actor === "organization" && invitation !== current,
    revokeAllowed: actor === "organization",
    onPersonChange: (id) => {
      setPersonId(id);
      setEmail("");
      setPage(1);
    },
    onRoleChange: setRole,
    onScopeChange: setScope,
    onPageChange: setPage,
    onSave: save,
    onRevoke: revoke,
    onInspect: () => setInspect(true),
    onDismissToast: (id) => setToasts((items) => items.filter((toast) => toast.id !== id)),
    homeTasks: registry ? (
      <Panel title="Access review">
        <RecordFacts
          columns={1}
          items={[
            {
              label: "Pending invitations",
              value: String(directory.filter((grant) => grant.state === "Pending").length),
            },
            { label: "Active grants", value: String(directory.filter((grant) => grant.state === "Active").length) },
          ]}
        />
      </Panel>
    ) : undefined,
    authorityControls: (
      <Panel title="Identity and scoped authority">
        <Stack>
          <Notice>Choose an acting responsibility. Identity-provider authentication is not enabled.</Notice>
          <Field label="Acting responsibility">
            <Select
              value={actor}
              onChange={(event) => {
                setActor(event.target.value);
                setPage(1);
              }}
            >
              <option value="organization">Organization administrator</option>
              <option value="person">Selected person</option>
              <option value="platform">Platform account administrator</option>
            </Select>
          </Field>
          <Field label="Organization context">
            <Select
              value={organization}
              onChange={(event) => {
                setOrganization(event.target.value);
                setScope(event.target.value);
                setPage(1);
              }}
            >
              <option>Community Learning Network</option>
              <option>Partner Learning Network</option>
            </Select>
          </Field>
          <RecordFacts
            items={[
              { label: "Selected person", value: person?.label ?? "Not selected" },
              { label: "Global account status", value: accountStatusLabels[status] },
              {
                label: "Effective workspaces",
                value:
                  effectiveGrants(current, personId)
                    .filter((grant) => actor !== "organization" || scopeOrganizations[grant.scope] === organization)
                    .map((grant) => grant.role + " · " + grant.scope)
                    .join(", ") || "None",
              },
            ]}
          />
          {actor === "organization" && (
            <>
              <Field label="Simulated verified invitation email">
                <Input value={email} onChange={(event) => setEmail(event.target.value)} />
              </Field>
              <Button disabled={binding === current} onClick={() => persist(binding)}>
                Bind verified identity
              </Button>
              <Button variant="outline" disabled={suspension === current} onClick={() => persist(suspension)}>
                Suspend organization access
              </Button>
              <Notice>
                Suspension revokes covered assignments, not the global account. New assignments are required to regain
                access.
              </Notice>
            </>
          )}
          {actor === "platform" && (
            <Inline>
              <Button
                variant="outline"
                disabled={status !== "active"}
                onClick={() => persist(setDemoGlobalAccountStatus(current, personId, "disabled", true))}
              >
                Disable global account
              </Button>
              <Button
                variant="outline"
                disabled={status !== "disabled"}
                onClick={() => persist(setDemoGlobalAccountStatus(current, personId, "active", true))}
              >
                Enable global account
              </Button>
            </Inline>
          )}
          {((actor === "organization" && organization === "Community Learning Network") || actor === "person") && (
            <Panel
              title="Guardian authority"
              description="Separate verified permission for a named dependent and purpose."
            >
              <Stack>
                {actor === "organization" && (
                  <>
                    <Field label="Guardian authority purpose">
                      <Select value={purpose} onChange={(event) => setPurpose(event.target.value as GuardianPurpose)}>
                        {guardianPurposes.map((value) => (
                          <option key={value} value={value}>
                            {value.replaceAll("_", " ")}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Button disabled={authority === current} onClick={() => persist(authority)}>
                      Establish guardian authority for Alex Morgan
                    </Button>
                  </>
                )}
                <Notice>Guardian role assignment alone does not authorize dependent records.</Notice>
                {(current.guardianAuthorities ?? [])
                  .filter((row) => row.guardianId === personId)
                  .map((row) => (
                    <Stack key={row.id}>
                      <RecordFacts
                        items={[
                          { label: "Dependent", value: "Alex Morgan" },
                          { label: "Purpose", value: row.purpose.replaceAll("_", " ") },
                          { label: "Authority status", value: row.revoked ? "Revoked" : "Verified" },
                          {
                            label: "Effective access",
                            value: guardianCanRead(current, personId, row.dependentId, row.purpose)
                              ? "Allowed"
                              : "Unavailable",
                          },
                        ]}
                      />
                      {actor === "organization" && (
                        <Button
                          variant="outline"
                          disabled={row.revoked || row.verifiedBy !== verifier}
                          onClick={() => persist(revokeGuardianAuthority(current, row.id, verifier))}
                        >
                          Revoke {row.purpose.replaceAll("_", " ")} authority
                        </Button>
                      )}
                    </Stack>
                  ))}
              </Stack>
            </Panel>
          )}
          {assignments.map((grant) => (
            <Stack key={grant.id}>
              <RecordFacts
                items={[
                  { label: "Assignment", value: grant.role + " · " + grant.scope },
                  { label: "Assignment status", value: grant.state },
                ]}
              />
              {actor === "person" && grant.state === "Pending" && (
                <Button
                  disabled={acceptAssignment(current, grant.id, personId) === current}
                  onClick={() => persist(acceptAssignment(current, grant.id, personId))}
                >
                  Accept {grant.role} invitation
                </Button>
              )}
              {actor === "organization" && grant.state !== "Revoked" && (
                <Button variant="outline" onClick={() => persist(revokeAssignment(current, grant.id, organization))}>
                  Revoke {grant.role} · {grant.scope}
                </Button>
              )}
            </Stack>
          ))}
        </Stack>
      </Panel>
    ),
  };
}

export function PlatformAdministration(props?: Parameters<typeof usePlatformAccountsProps>[0]) {
  return <PlatformAccountsPage {...usePlatformAccountsProps(props)} />;
}

/** The CampaignDetailPage props this reference example composes; the reference application renders them directly. */
export function useCampaignDetailProps({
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
} = {}): ComponentProps<typeof CampaignDetailPage> {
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
  return {
    draft: current.draft,
    state: current.status,
    projection: campaignProjection(current.draft),
    snapshot: current.snapshot,
    audiences: [...Object.keys(audienceCatalog), "All site members"],
    senders: campaignSenders,
    canSchedule: canScheduleCampaign(current),
    onDraftChange: (draft) => {
      if (current.status === "draft") update({ ...current, draft });
    },
    onSchedule: () => command("schedule"),
    onReconcile: () => command("reconcile"),
    onCancel: () => command("cancel"),
    onReturnToDraft: () => command("reopen"),
    onRetry: () => command("retry"),
    onBack: onBack,
    toasts: toasts,
    onDismissToast: (id) => setToasts((items) => items.filter((toast) => toast.id !== id)),
  };
}

export function CampaignOperations(props?: Parameters<typeof useCampaignDetailProps>[0]) {
  return <CampaignDetailPage {...useCampaignDetailProps(props)} />;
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
    <ReportCenterPage
      scope={scope}
      scopes={["Site", "Region", "Program", "Teacher", "Registrar", "Sponsor", "Platform"]}
      start={start}
      end={end}
      presets={[
        { id: "november", label: "November 2026", start: "2026-11-01", end: "2026-11-30" },
        { id: "october", label: "October 2026", start: "2026-10-01", end: "2026-10-31" },
        { id: "september", label: "September 2026", start: "2026-09-01", end: "2026-09-30" },
      ]}
      projection={projection}
      spec={spec}
      verification="Recorded observations"
      emptyMessage="No observations for this evidence window. Available periods: November and October 2026."
      onScopeChange={(value) => setScope(value as ReportingScope)}
      onStartChange={setStart}
      onEndChange={setEnd}
    />
  );
}
