import { useState } from "react";
import {
  ActionDialog,
  Breadcrumbs,
  Button,
  Combobox,
  DateRangeField,
  DirectoryTable,
  Field,
  Grid,
  Inline,
  Input,
  OverflowMenu,
  PageFrame,
  PageHeader,
  Pagination,
  RecordFacts,
  ReportChart,
  Select,
  Stack,
  StatusBadge,
  Textarea,
  ToastRegion,
  Typography,
  Notice,
  Panel,
  type ReportChartSpec,
  type ToastMessage,
} from "../../index";

type EngagementStatus =
  "none" | "requested" | "accepted" | "scheduled" | "delivered" | "reviewed" | "settled" | "cancelled";
type EngagementView = "discover" | "request" | "acceptance" | "schedule" | "delivery" | "review" | "settlement";
const engagementLabel: Record<EngagementStatus, string> = {
  none: "Not requested",
  requested: "Awaiting provider acceptance",
  accepted: "Provider accepted",
  scheduled: "Schedule agreed",
  delivered: "Services delivered",
  reviewed: "Deliverables accepted",
  settled: "Settled",
  cancelled: "Cancelled",
};
export function ProfessionalServices() {
  const [view, setView] = useState<EngagementView>("discover");
  const [status, setStatus] = useState<EngagementStatus>("none");
  const [viewpoint, setViewpoint] = useState<"organization" | "provider">("organization");
  const [provider, setProvider] = useState("avery");
  const [confirm, setConfirm] = useState(false);
  const [slot, setSlot] = useState("December 12, 2026 · 10:00 AM Pacific");
  const [agreedSlot, setAgreedSlot] = useState("");
  const providers = [
    { value: "avery", label: "Avery Consulting" },
    { value: "northbridge", label: "Northbridge Learning" },
  ];
  const providerName = providers.find((item) => item.value === provider)?.label ?? "Avery Consulting";
  const stages: EngagementView[] = [
    "discover",
    "request",
    "acceptance",
    "schedule",
    "delivery",
    "review",
    "settlement",
  ];
  const open = status !== "cancelled" && status !== "none";
  function advance(next: EngagementStatus) {
    if (status !== "cancelled") setStatus(next);
  }
  return (
    <PageFrame width="wide" aria-labelledby="services-title">
      <PageHeader
        titleId="services-title"
        title="Professional services"
        eyebrow="Provider engagement"
        subtitle="Discovery, acceptance, scheduling, delivery, review and settlement stay independent. Opening a stage does not change the engagement."
      />
      <Stack gap="relaxed">
        <p role="status">Engagement status: {engagementLabel[status]}</p>
        <Inline>
          <Button
            size="sm"
            variant={viewpoint === "organization" ? "outline-selected" : "ghost"}
            aria-pressed={viewpoint === "organization"}
            onClick={() => setViewpoint("organization")}
          >
            Organization view
          </Button>
          <Button
            size="sm"
            variant={viewpoint === "provider" ? "outline-selected" : "ghost"}
            aria-pressed={viewpoint === "provider"}
            onClick={() => setViewpoint("provider")}
          >
            Provider view
          </Button>
        </Inline>
        <nav aria-label="Engagement stages" className="flex flex-wrap gap-2">
          {stages.map((item) => (
            <Button
              key={item}
              size="sm"
              variant={view === item ? "outline-selected" : "ghost"}
              aria-current={view === item ? "step" : undefined}
              onClick={() => setView(item)}
            >
              {item[0]!.toUpperCase() + item.slice(1)}
            </Button>
          ))}
        </nav>
        {view === "discover" && (
          <Grid columns={2}>
            <Panel title="Available provider">
              <Stack>
                <Typography as="h3" variant="subheading">
                  {providerName}
                </Typography>
                <Typography as="p" variant="body" tone="muted">
                  Curriculum implementation · Adult learning · North region
                </Typography>
                <StatusBadge tone="success">Available</StatusBadge>
                <Button className="self-start" onClick={() => setView("request")}>
                  Request engagement
                </Button>
              </Stack>
            </Panel>
            <Panel title="Provider scope">
              <RecordFacts
                items={[
                  { label: "Engagement type", value: "Consulting" },
                  { label: "Availability", value: "November–December" },
                  { label: "Fee basis", value: "Application-owned contract" },
                  { label: "Cancellation", value: "Either party can cancel before delivery" },
                ]}
              />
            </Panel>
          </Grid>
        )}
        {view === "request" && (
          <Panel title="Engagement request">
            <Stack>
              <Field label="Provider">
                <Combobox options={providers} value={provider} onValueChange={setProvider} />
              </Field>
              <Field label="Requested service">
                <Select defaultValue="curriculum">
                  <option value="curriculum">Curriculum implementation</option>
                  <option value="training">Staff training</option>
                </Select>
              </Field>
              <Typography as="p" variant="body">
                Submitting a request does not schedule delivery or record acceptance.
              </Typography>
              <Button
                className="self-start"
                disabled={status !== "none" && status !== "cancelled"}
                onClick={() => setConfirm(true)}
              >
                Submit request
              </Button>
            </Stack>
          </Panel>
        )}
        {view === "acceptance" && (
          <Panel title="Provider acceptance">
            <Stack>
              <Typography as="p" variant="body">
                {status === "requested"
                  ? "The provider has not accepted this request."
                  : status === "none" || status === "cancelled"
                    ? "Submit a request before acceptance can be recorded."
                    : "Acceptance is already recorded."}
              </Typography>
              {viewpoint === "provider" && status === "requested" && (
                <Button className="self-start" onClick={() => advance("accepted")}>
                  Accept engagement
                </Button>
              )}
              {viewpoint === "organization" && status === "requested" && (
                <Button className="self-start" onClick={() => advance("accepted")}>
                  Record provider acceptance
                </Button>
              )}
            </Stack>
          </Panel>
        )}
        {view === "schedule" && (
          <Panel title="Scope and schedule">
            <Stack>
              {status === "accepted" ||
              status === "scheduled" ||
              status === "delivered" ||
              status === "reviewed" ||
              status === "settled" ? (
                <>
                  <Field label="Agreed session">
                    <Select
                      value={slot}
                      onChange={(event) => setSlot(event.target.value)}
                      disabled={status !== "accepted"}
                    >
                      <option>December 12, 2026 · 10:00 AM Pacific</option>
                      <option>December 15, 2026 · 1:00 PM Pacific</option>
                    </Select>
                  </Field>
                  <Typography as="p" variant="body">
                    Scope: two facilitated staff sessions. Terms remain the application-owned contract.
                  </Typography>
                  {status === "accepted" && (
                    <Button
                      className="self-start"
                      onClick={() => {
                        setAgreedSlot(slot);
                        advance("scheduled");
                      }}
                    >
                      Agree schedule
                    </Button>
                  )}
                  {agreedSlot && (
                    <Typography as="p" variant="body">
                      Agreed slot: {agreedSlot}
                    </Typography>
                  )}
                </>
              ) : (
                <Typography as="p" variant="body">
                  No schedule is agreed. Provider acceptance is still required.
                </Typography>
              )}
            </Stack>
          </Panel>
        )}
        {view === "delivery" && (
          <Panel title="Service delivery">
            <Stack>
              {status === "scheduled" || status === "delivered" || status === "reviewed" || status === "settled" ? (
                <>
                  <Typography as="p" variant="body">
                    Delivery is recorded separately from scheduling{agreedSlot ? ` for ${agreedSlot}` : ""}.
                  </Typography>
                  {status === "scheduled" && (
                    <Button className="self-start" onClick={() => advance("delivered")}>
                      Record delivery
                    </Button>
                  )}
                  {(status === "delivered" || status === "reviewed" || status === "settled") && (
                    <StatusBadge tone="success">Delivery recorded</StatusBadge>
                  )}
                </>
              ) : (
                <Typography as="p" variant="body">
                  Delivery cannot be recorded before the schedule is agreed.
                </Typography>
              )}
            </Stack>
          </Panel>
        )}
        {view === "review" && (
          <Panel title="Review deliverables">
            <Stack>
              <DirectoryTable
                label="Deliverables"
                caption="Engagement deliverables"
                rows={[
                  {
                    id: "d1",
                    name: "Implementation plan",
                    state:
                      status === "reviewed" || status === "settled"
                        ? "Accepted"
                        : status === "delivered"
                          ? "Ready for review"
                          : "Not delivered",
                  },
                ]}
                rowKey={(row) => row.id}
                columns={[
                  { id: "name", title: "Deliverable", render: (row) => row.name },
                  { id: "state", title: "State", render: (row) => row.state },
                ]}
              />
              {status === "delivered" && (
                <Button className="self-start" onClick={() => advance("reviewed")}>
                  Accept deliverables
                </Button>
              )}
            </Stack>
          </Panel>
        )}
        {view === "settlement" && (
          <Panel title={viewpoint === "provider" ? "Provider earnings" : "Settlement"}>
            <Stack>
              <RecordFacts
                items={[
                  { label: "Terms", value: "Illustrative fee basis, not a payout" },
                  {
                    label: "Earnings",
                    value:
                      status === "settled"
                        ? "$2,400 illustrative provider earnings"
                        : "Earnings are not recorded until settlement",
                  },
                  { label: "Settlement", value: engagementLabel[status] },
                ]}
              />
              {status === "reviewed" && (
                <Button className="self-start" onClick={() => advance("settled")}>
                  Record settlement
                </Button>
              )}
            </Stack>
          </Panel>
        )}
        {open && (status === "requested" || status === "accepted" || status === "scheduled") && (
          <Button variant="outline" className="self-start" onClick={() => setStatus("cancelled")}>
            Cancel engagement
          </Button>
        )}
      </Stack>
      <ActionDialog
        open={confirm}
        title="Submit provider request"
        description="The request waits for provider acceptance. It does not create a schedule or a settlement."
        confirmLabel="Submit request"
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          setStatus("requested");
          setView("acceptance");
        }}
      />
    </PageFrame>
  );
}

type GrantState = "Active" | "Pending" | "Revoked";
type Grant = {
  id: string;
  personId: string;
  name: string;
  email: string;
  role: string;
  scope: string;
  state: GrantState;
};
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
  const [grants, setGrants] = useState<Grant[]>([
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
    <PageFrame width="wide" aria-labelledby="admin-title">
      <PageHeader
        titleId="admin-title"
        title="Organization administration"
        eyebrow="Platform governance"
        subtitle="A role grant updates the selected person's fictional record and history."
      />
      <Stack gap="relaxed">
        <Panel
          title="User directory"
          description="Grants shown here are the fixture records updated by the actions on this page."
        >
          <DirectoryTable
            label="Organization users"
            caption="Scoped organization directory"
            rows={visible}
            rowKey={(row) => row.id}
            columns={[
              { id: "name", title: "Person", render: (row) => row.name },
              { id: "email", title: "Email", render: (row) => row.email },
              { id: "role", title: "Role", render: (row) => row.role },
              { id: "scope", title: "Scope", render: (row) => row.scope },
              {
                id: "state",
                title: "State",
                render: (row) => (
                  <StatusBadge
                    tone={row.state === "Active" ? "success" : row.state === "Revoked" ? "danger" : "attention"}
                  >
                    {row.state}
                  </StatusBadge>
                ),
              },
            ]}
            pagination={<Pagination page={page} pageCount={pageCount} onPageChange={setPage} label="Directory pages" />}
          />
        </Panel>
        <Grid columns={2}>
          <Panel title="Role grant">
            <Stack>
              <Field label="Person">
                <Combobox options={people} value={personId} onValueChange={setPersonId} />
              </Field>
              <Field label="Role">
                <Select value={role} onChange={(event) => setRole(event.target.value)}>
                  <option>Site coordinator</option>
                  <option>Registrar</option>
                  <option>Curriculum provider</option>
                </Select>
              </Field>
              <Field label="Scoped organization or site">
                <Select value={scope} onChange={(event) => setScope(event.target.value)}>
                  <option>North site</option>
                  <option>Central learning center</option>
                </Select>
              </Field>
              <Inline>
                <Button onClick={save}>Save role grant</Button>
                <OverflowMenu
                  label="Grant actions"
                  items={[
                    { id: "inspect", label: "Inspect existing access" },
                    {
                      id: "revoke",
                      label: "Revoke access",
                      destructive: true,
                      disabled: !selected || selected.state === "Revoked",
                    },
                  ]}
                  onSelect={(id) => {
                    if (id === "revoke") revoke();
                    if (id === "inspect") setInspect(true);
                  }}
                />
              </Inline>
              {inspect && selected && (
                <RecordFacts
                  items={[
                    { label: "Selected person", value: selected.name },
                    { label: "Current role", value: selected.role },
                    { label: "Current scope", value: selected.scope },
                    { label: "Effective status", value: selected.state },
                  ]}
                />
              )}
            </Stack>
          </Panel>
          <Panel title="Grant history">
            <Stack>
              {history.map((entry) => (
                <Typography key={entry} as="p" variant="body">
                  {entry}
                </Typography>
              ))}
            </Stack>
          </Panel>
        </Grid>
      </Stack>
      <ToastRegion
        toasts={toasts}
        onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))}
      />
    </PageFrame>
  );
}

const audienceCatalog = {
  "Interested families": {
    consented: [
      { name: "Jordan Ellis", outcome: "Delivered" },
      { name: "Alex Morgan", outcome: "Delivered" },
      { name: "Riley Chen", outcome: "Delivered" },
    ],
    suppressed: [{ name: "Sam Rivera", reason: "No consent" }],
  },
  "Admitted applicants": {
    consented: [
      { name: "Riley Chen", outcome: "Delivered" },
      { name: "Alex Morgan", outcome: "Failed" },
    ],
    suppressed: [
      { name: "Sam Rivera", reason: "No consent" },
      { name: "Jordan Ellis", reason: "Not admitted" },
    ],
  },
  "Active learners": {
    consented: [
      { name: "Alex Morgan", outcome: "Delivered" },
      { name: "Riley Chen", outcome: "Delivered" },
    ],
    suppressed: [],
  },
} as const;
type AudienceName = keyof typeof audienceCatalog;
type RecipientOutcome = "Delivered" | "Failed" | "Pending";
export function CampaignOperations({
  initialName,
  initialContent,
}: { initialName?: string; initialContent?: string } = {}) {
  const [state, setState] = useState<"draft" | "scheduled" | "sent" | "cancelled">("draft");
  const [audience, setAudience] = useState<AudienceName>("Interested families");
  const [content, setContent] = useState(initialContent ?? "Join us for the December learning preview.");
  const [sender, setSender] = useState("Cedar Learning <updates@example.com>");
  const [date, setDate] = useState("2026-12-15");
  const [time, setTime] = useState("09:00");
  const [zone, setZone] = useState("America/New_York");
  const [snapshot, setSnapshot] = useState<null | {
    audience: AudienceName;
    content: string;
    sender: string;
    date: string;
    time: string;
    zone: string;
    consented: { name: string; outcome: RecipientOutcome }[];
    suppressed: { name: string; reason: string }[];
  }>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const locked = state === "scheduled" || state === "sent";
  const projection = audienceCatalog[audience];
  const shown = snapshot ?? {
    audience,
    content,
    sender,
    date,
    time,
    zone,
    consented: projection.consented.map((person) => ({ name: person.name, outcome: "Pending" as RecipientOutcome })),
    suppressed: [...projection.suppressed],
  };
  const sentCount = state === "sent" ? shown.consented.length : 0;
  const deliveredCount =
    state === "sent" ? shown.consented.filter((person) => person.outcome === "Delivered").length : 0;
  const failedCount = state === "sent" ? shown.consented.filter((person) => person.outcome === "Failed").length : 0;
  const zoneLabel =
    zone === "America/New_York" ? "Eastern Time" : zone === "America/Los_Angeles" ? "Pacific Time" : "UTC";
  function schedule() {
    const source = audienceCatalog[audience];
    setSnapshot({
      audience,
      content,
      sender,
      date,
      time,
      zone,
      consented: source.consented.map((person) => ({ ...person })),
      suppressed: source.suppressed.map((person) => ({ ...person })),
    });
    setState("scheduled");
    setToasts([
      {
        id: "scheduled",
        title: "Campaign scheduled",
        description: `${audience} · ${date} ${time} ${zone}`,
        tone: "info",
      },
    ]);
  }
  function reconcile() {
    setState("sent");
    setToasts([{ id: "sent", title: "Delivery reconciled", tone: "success" }]);
  }
  function retry() {
    setSnapshot(
      (current) =>
        current && {
          ...current,
          consented: current.consented.map((person) =>
            person.outcome === "Failed" ? { ...person, outcome: "Delivered" } : person,
          ),
        },
    );
  }
  return (
    <PageFrame width="wide" aria-labelledby="campaign-title">
      <PageHeader
        titleId="campaign-title"
        title="Campaign operations"
        eyebrow="Communications"
        subtitle="Scheduling freezes the audience, content, sender and delivery window."
        actions={
          <StatusBadge
            tone={
              state === "sent"
                ? "success"
                : state === "scheduled"
                  ? "info"
                  : state === "cancelled"
                    ? "danger"
                    : "neutral"
            }
          >
            {state}
          </StatusBadge>
        }
      />
      <Grid columns={2}>
        <Panel title="Campaign draft">
          <Stack>
            <Field label="Campaign name">
              <Input defaultValue={initialName ?? "December learning preview"} readOnly={locked} />
            </Field>
            <Field label="Message">
              <Textarea value={content} disabled={locked} onChange={(event) => setContent(event.target.value)} />
            </Field>
            <section aria-label="Message preview">
              <Typography as="h3" variant="subheading">
                Message preview
              </Typography>
              <Typography as="p" variant="body">
                {content}
              </Typography>
            </section>
            <Field label="Sender identity">
              <Select value={sender} disabled={locked} onChange={(event) => setSender(event.target.value)}>
                <option>Cedar Learning &lt;updates@example.com&gt;</option>
                <option>North site &lt;north@example.com&gt;</option>
              </Select>
            </Field>
            <Field label="Authorized audience">
              <Select
                value={audience}
                disabled={locked}
                onChange={(event) => setAudience(event.target.value as AudienceName)}
              >
                <option>Interested families</option>
                <option>Admitted applicants</option>
                <option>Active learners</option>
              </Select>
            </Field>
            <Field label="Send date">
              <Input type="date" value={date} disabled={locked} onChange={(event) => setDate(event.target.value)} />
            </Field>
            <Field label="Send time">
              <Input type="time" value={time} disabled={locked} onChange={(event) => setTime(event.target.value)} />
            </Field>
            <Field label="Send timezone">
              <Select value={zone} disabled={locked} onChange={(event) => setZone(event.target.value)}>
                <option value="America/Los_Angeles">Pacific Time</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="UTC">UTC</option>
              </Select>
            </Field>
            {state === "draft" && (
              <Button className="self-start" onClick={schedule}>
                Schedule campaign
              </Button>
            )}
            {state === "scheduled" && (
              <Inline>
                <Button onClick={reconcile}>Record delivery results</Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setState("cancelled");
                    setSnapshot(null);
                  }}
                >
                  Cancel scheduled campaign
                </Button>
              </Inline>
            )}
            {state === "cancelled" && (
              <Button className="self-start" onClick={() => setState("draft")}>
                Return to draft
              </Button>
            )}
            {state === "sent" && failedCount > 0 && (
              <Button className="self-start" onClick={retry}>
                Retry failed deliveries
              </Button>
            )}
          </Stack>
        </Panel>
        <Panel title={snapshot ? "Frozen campaign" : "Eligibility projection"}>
          <Stack>
            <RecordFacts
              items={[
                { label: "Audience", value: shown.audience },
                { label: "Sender", value: shown.sender },
                { label: "Schedule", value: `${shown.date} ${shown.time} ${snapshot ? zoneLabel : zoneLabel}` },
                { label: "Consented recipients", value: String(shown.consented.length) },
                { label: "Suppressed", value: String(shown.suppressed.length) },
                { label: "Sent", value: state === "sent" ? String(sentCount) : "Not sent" },
                { label: "Delivered", value: state === "sent" ? String(deliveredCount) : "Not reconciled" },
                { label: "Failed", value: state === "sent" ? String(failedCount) : "Not reconciled" },
              ]}
            />
            <Typography as="h3" variant="subheading">
              Eligible recipients
            </Typography>
            <ul>
              {shown.consented.map((person) => (
                <li key={person.name}>
                  {person.name} · {state === "sent" ? person.outcome : "Consented"}
                </li>
              ))}
              {shown.suppressed.map((person) => (
                <li key={person.name}>
                  {person.name} · Suppressed · {person.reason}
                </li>
              ))}
            </ul>
            {snapshot && (
              <Typography as="p" variant="body">
                Scheduled content: {snapshot.content}
              </Typography>
            )}
            {state === "sent" && (
              <DirectoryTable
                label="Delivery reconciliation"
                caption="Recipient outcomes for the frozen campaign"
                rows={[
                  ...shown.consented.map((person) => ({ id: person.name, name: person.name, outcome: person.outcome })),
                  ...shown.suppressed.map((person) => ({ id: person.name, name: person.name, outcome: "Suppressed" })),
                ]}
                rowKey={(row) => row.id}
                columns={[
                  { id: "name", title: "Recipient", render: (row) => row.name },
                  { id: "outcome", title: "Outcome", render: (row) => row.outcome },
                ]}
              />
            )}
          </Stack>
        </Panel>
      </Grid>
      <ToastRegion
        toasts={toasts}
        onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))}
      />
    </PageFrame>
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
