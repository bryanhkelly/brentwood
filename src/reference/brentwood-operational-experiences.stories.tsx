import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  Breadcrumbs,
  Button,
  Combobox,
  DateRangeField,
  DirectoryTable,
  Field,
  FormErrorSummary,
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
  WorkspaceNotice,
  WorkspacePanel,
  type ReportChartSpec,
  type ToastMessage,
} from "../index";

const meta = {
  title: "07 Reference experiences/Operational completeness",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function AccountLifecycle() {
  const [view, setView] = useState<"sign-in" | "recovery" | "expired">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [recovery, setRecovery] = useState<"idle" | "pending" | "sent" | "invalid">("idle");
  const [signIn, setSignIn] = useState<"idle" | "pending" | "success" | "invalid">("idle");
  const [session, setSession] = useState<"active" | "expired" | "restored">("active");
  const summaryRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    if (view === "sign-in" && signIn === "invalid") summaryRef.current?.focus();
  }, [view, signIn]);
  function submitSignIn() {
    setSignIn("pending");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setSignIn(email.includes("@") && password === "correct-password" ? "success" : "invalid");
    }, 500);
  }
  function submitRecovery() {
    setRecovery("pending");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setRecovery(email.includes("@") ? "sent" : "invalid"), 500);
  }
  const signInErrors =
    signIn === "invalid"
      ? [
          ...(!email.includes("@")
            ? [{ id: "account-email", label: "Email address", message: "Enter the email address for the account." }]
            : []),
          ...(password !== "correct-password"
            ? [{ id: "account-password", label: "Password", message: "Email or password is incorrect." }]
            : []),
        ]
      : [];
  return (
    <PageFrame width="reading" aria-labelledby="account-title">
      <PageHeader
        titleId="account-title"
        title={view === "sign-in" ? "Sign in" : view === "recovery" ? "Recover account" : "Session expired"}
        eyebrow="Account access"
        subtitle="Illustrative account presentation. Identity provider and authorization belong to the application."
      />
      <Stack gap="relaxed">
        {view === "expired" && (
          <WorkspaceNotice tone="attention">
            Your session expired. Saved page context can be restored after sign-in.
          </WorkspaceNotice>
        )}
        {view === "recovery" && (
          <WorkspaceNotice>Enter an account email address. Never disclose whether an account exists.</WorkspaceNotice>
        )}
        {view === "sign-in" && signInErrors.length > 0 && <FormErrorSummary ref={summaryRef} errors={signInErrors} />}
        {view === "recovery" && recovery === "invalid" && (
          <FormErrorSummary
            errors={[
              { id: "recovery-email", label: "Account email", message: "Enter an email address to request recovery." },
            ]}
          />
        )}
        <Field
          label={view === "recovery" ? "Account email" : "Email address"}
          error={
            view === "recovery" && recovery === "invalid"
              ? "Enter an email address to request recovery."
              : view === "sign-in" && signIn === "invalid" && !email.includes("@")
                ? "Enter the email address for the account."
                : undefined
          }
        >
          <Input
            id={view === "recovery" ? "recovery-email" : "account-email"}
            type="email"
            autoComplete="username"
            name="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        {view !== "recovery" && (
          <Field
            label="Password"
            error={view === "sign-in" && signIn === "invalid" ? "Email or password is incorrect." : undefined}
          >
            <Input
              id="account-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              name="password"
              spellCheck={false}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
        )}
        {view !== "recovery" && (
          <Button
            type="button"
            variant="ghost"
            aria-pressed={showPassword}
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? "Hide password" : "Show password"}
          </Button>
        )}
        <Inline>
          {view === "recovery" ? (
            <Button
              loading={recovery === "pending"}
              loadingLabel="Requesting recovery"
              disabled={!email.trim()}
              onClick={submitRecovery}
            >
              Send recovery link
            </Button>
          ) : view === "expired" ? (
            <Button onClick={() => setSession("restored")}>Restore session</Button>
          ) : (
            <Button loading={signIn === "pending"} loadingLabel="Signing in" onClick={submitSignIn}>
              Sign in
            </Button>
          )}
          {view === "sign-in" && (
            <Button variant="outline" onClick={() => setView("recovery")}>
              Forgot password
            </Button>
          )}
          {view === "recovery" && (
            <Button variant="outline" onClick={() => setView("sign-in")}>
              Return to sign in
            </Button>
          )}
        </Inline>
        {view === "recovery" && recovery === "sent" && (
          <WorkspaceNotice tone="success">Recovery instructions requested.</WorkspaceNotice>
        )}
        {view === "sign-in" && signIn === "success" && (
          <WorkspaceNotice tone="success">Example sign-in confirmed.</WorkspaceNotice>
        )}
        {view === "expired" && session === "restored" && (
          <WorkspaceNotice tone="success">Session restored. Previous page context is available.</WorkspaceNotice>
        )}
        <Inline>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setView("expired");
              setSession("expired");
            }}
          >
            Preview expired session
          </Button>
        </Inline>
      </Stack>
    </PageFrame>
  );
}
export const AccountLifecycleInteractive: Story = {
  render: () => <AccountLifecycle />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Forgot password" }));
    await expect(c.getByRole("heading", { name: "Recover account", level: 1 })).toBeVisible();
    await userEvent.type(c.getByRole("textbox", { name: "Account email" }), "alex@example.com");
    await userEvent.click(c.getByRole("button", { name: "Send recovery link" }));
    await expect(c.getByRole("button", { name: "Requesting recovery" })).toHaveAttribute("aria-busy", "true");
    await expect(await c.findByText("Recovery instructions requested.", { exact: true })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Return to sign in" }));
    await expect(c.queryByText("Recovery instructions requested.", { exact: true })).not.toBeInTheDocument();
    await expect(c.queryByText("Example sign-in confirmed.", { exact: true })).not.toBeInTheDocument();
    const password = c.getByLabelText("Password");
    await expect(password).toHaveAttribute("autocomplete", "current-password");
    await userEvent.click(c.getByRole("button", { name: "Show password" }));
    await expect(password).toHaveAttribute("type", "text");
    await userEvent.type(password, "wrong-password");
    await userEvent.click(c.getByRole("button", { name: "Sign in" }));
    await expect(c.getByRole("button", { name: "Signing in" })).toHaveAttribute("aria-busy", "true");
    await expect(await c.findByText("Email or password is incorrect.", { exact: true })).toBeVisible();
    await expect(c.queryByText("Example sign-in confirmed.", { exact: true })).not.toBeInTheDocument();
    await userEvent.clear(password);
    await userEvent.type(password, "correct-password");
    await userEvent.click(c.getByRole("button", { name: "Sign in" }));
    await expect(await c.findByText("Example sign-in confirmed.", { exact: true })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Preview expired session" }));
    await expect(c.getByRole("heading", { name: "Session expired", level: 1 })).toBeVisible();
    await expect(c.queryByText("Example sign-in confirmed.", { exact: true })).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Restore session" }));
    await expect(c.getByText("Session restored. Previous page context is available.", { exact: true })).toBeVisible();
    await expect(c.queryByText("Example sign-in confirmed.", { exact: true })).not.toBeInTheDocument();
  },
};
export const AccountLifecycleVisualReview: Story = { render: () => <AccountLifecycle /> };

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
function ProfessionalServices() {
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
            <WorkspacePanel title="Available provider">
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
            </WorkspacePanel>
            <WorkspacePanel title="Provider scope">
              <RecordFacts
                items={[
                  { label: "Engagement type", value: "Consulting" },
                  { label: "Availability", value: "November–December" },
                  { label: "Fee basis", value: "Application-owned contract" },
                  { label: "Cancellation", value: "Either party can cancel before delivery" },
                ]}
              />
            </WorkspacePanel>
          </Grid>
        )}
        {view === "request" && (
          <WorkspacePanel title="Engagement request">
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
          </WorkspacePanel>
        )}
        {view === "acceptance" && (
          <WorkspacePanel title="Provider acceptance">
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
          </WorkspacePanel>
        )}
        {view === "schedule" && (
          <WorkspacePanel title="Scope and schedule">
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
          </WorkspacePanel>
        )}
        {view === "delivery" && (
          <WorkspacePanel title="Service delivery">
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
          </WorkspacePanel>
        )}
        {view === "review" && (
          <WorkspacePanel title="Review deliverables">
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
          </WorkspacePanel>
        )}
        {view === "settlement" && (
          <WorkspacePanel title={viewpoint === "provider" ? "Provider earnings" : "Settlement"}>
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
          </WorkspacePanel>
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
export const ProfessionalServicesInteractive: Story = {
  render: () => <ProfessionalServices />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Request engagement" }));
    await expect(c.getByText("Engagement status: Not requested")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Submit request" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Submit provider request" })).getByRole("button", {
        name: "Submit request",
      }),
    );
    await expect(c.getByText("Engagement status: Awaiting provider acceptance")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Schedule" }));
    await expect(c.getByText("Engagement status: Awaiting provider acceptance")).toBeVisible();
    await expect(c.getByText("No schedule is agreed. Provider acceptance is still required.")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Acceptance" }));
    await userEvent.click(c.getByRole("button", { name: "Record provider acceptance" }));
    await expect(c.getByText("Engagement status: Provider accepted")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Schedule" }));
    await userEvent.selectOptions(
      c.getByRole("combobox", { name: "Agreed session" }),
      "December 15, 2026 · 1:00 PM Pacific",
    );
    await userEvent.click(c.getByRole("button", { name: "Agree schedule" }));
    await expect(c.getByText("Engagement status: Schedule agreed")).toBeVisible();
    await expect(c.getByText("Agreed slot: December 15, 2026 · 1:00 PM Pacific")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Delivery" }));
    await userEvent.click(c.getByRole("button", { name: "Record delivery" }));
    await expect(c.getByText("Engagement status: Services delivered")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Review" }));
    await userEvent.click(c.getByRole("button", { name: "Accept deliverables" }));
    await expect(c.getByText("Engagement status: Deliverables accepted")).toBeVisible();
    await expect(c.getByRole("cell", { name: "Accepted" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Settlement" }));
    await userEvent.click(c.getByRole("button", { name: "Record settlement" }));
    await expect(c.getByText("Engagement status: Settled")).toBeVisible();
    await expect(c.getByText("$2,400 illustrative provider earnings")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Provider view" }));
    await expect(c.getByText("$2,400 illustrative provider earnings")).toBeVisible();
    await expect(c.getByText("Engagement status: Settled")).toBeVisible();
  },
};
export const ProfessionalServicesVisualReview: Story = { render: () => <ProfessionalServices /> };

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
function PlatformAdministration() {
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
        <WorkspacePanel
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
        </WorkspacePanel>
        <Grid columns={2}>
          <WorkspacePanel title="Role grant">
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
          </WorkspacePanel>
          <WorkspacePanel title="Grant history">
            <Stack>
              {history.map((entry) => (
                <Typography key={entry} as="p" variant="body">
                  {entry}
                </Typography>
              ))}
            </Stack>
          </WorkspacePanel>
        </Grid>
      </Stack>
      <ToastRegion
        toasts={toasts}
        onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))}
      />
    </PageFrame>
  );
}
export const PlatformAdministrationInteractive: Story = {
  render: () => <PlatformAdministration />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const person = c.getByRole("combobox", { name: "Person" });
    await userEvent.click(person);
    await userEvent.type(person, "Alex");
    await userEvent.click(await c.findByRole("option", { name: /Alex Morgan/ }));
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Role" }), "Registrar");
    await userEvent.selectOptions(
      c.getByRole("combobox", { name: "Scoped organization or site" }),
      "Central learning center",
    );
    await userEvent.click(c.getByRole("button", { name: "Save role grant" }));
    await expect(c.getByText("Registrar granted to Alex Morgan for Central learning center.")).toBeVisible();
    await expect(c.getByRole("cell", { name: "Registrar" })).toBeVisible();
    const alex = c.getByRole("row", { name: /Alex Morgan/ });
    await expect(within(alex).getByText("Central learning center")).toBeVisible();
    await expect(within(alex).getByText("Active")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Grant actions" }));
    await userEvent.click(await c.findByRole("menuitem", { name: "Revoke access" }));
    await expect(c.getByText("Access revoked for Alex Morgan.")).toBeVisible();
    await expect(within(c.getByRole("row", { name: /Alex Morgan/ })).getByText("Revoked")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "2" }));
    await expect(c.getByRole("cell", { name: "Avery Chen" })).toBeVisible();
    await expect(c.queryByRole("cell", { name: "Alex Morgan" })).not.toBeInTheDocument();
  },
};
export const PlatformAdministrationVisualReview: Story = { render: () => <PlatformAdministration /> };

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
function CampaignOperations() {
  const [state, setState] = useState<"draft" | "scheduled" | "sent" | "cancelled">("draft");
  const [audience, setAudience] = useState<AudienceName>("Interested families");
  const [content, setContent] = useState("Join us for the December learning preview.");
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
        <WorkspacePanel title="Campaign draft">
          <Stack>
            <Field label="Campaign name">
              <Input defaultValue="December learning preview" readOnly={locked} />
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
        </WorkspacePanel>
        <WorkspacePanel title={snapshot ? "Frozen campaign" : "Eligibility projection"}>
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
        </WorkspacePanel>
      </Grid>
      <ToastRegion
        toasts={toasts}
        onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))}
      />
    </PageFrame>
  );
}
export const CampaignOperationsInteractive: Story = {
  render: () => <CampaignOperations />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Authorized audience" }), "Admitted applicants");
    await expect(c.getByText("Riley Chen · Consented")).toBeVisible();
    await expect(c.getByText("Sam Rivera · Suppressed · No consent")).toBeVisible();
    await expect(c.getByText("Jordan Ellis · Suppressed · Not admitted")).toBeVisible();
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Send timezone" }), "America/New_York");
    await userEvent.selectOptions(
      c.getByRole("combobox", { name: "Sender identity" }),
      "North site <north@example.com>",
    );
    const message = c.getByRole("textbox", { name: "Message" });
    await userEvent.type(message, " Bring a notebook.");
    await expect(c.getByLabelText("Send date")).toHaveValue("2026-12-15");
    await expect(c.getByLabelText("Send time")).toHaveValue("09:00");
    await userEvent.click(c.getByRole("button", { name: "Schedule campaign" }));
    await expect(c.getByText("scheduled", { exact: true })).toBeVisible();
    await expect(
      c.getByText("Scheduled content: Join us for the December learning preview. Bring a notebook."),
    ).toBeVisible();
    await expect(
      within(c.getByRole("region", { name: "Frozen campaign" })).getByText("North site <north@example.com>"),
    ).toBeVisible();
    await expect(c.getByRole("combobox", { name: "Authorized audience" })).toBeDisabled();
    await expect(c.getByRole("button", { name: "Cancel scheduled campaign" })).toBeEnabled();
    await userEvent.click(c.getByRole("button", { name: "Record delivery results" }));
    await expect(c.getByRole("cell", { name: "Riley Chen" })).toBeVisible();
    await expect(c.getByRole("cell", { name: "Failed" })).toBeVisible();
    await expect(c.getByRole("cell", { name: "Delivered" })).toBeVisible();
    await expect(c.getByText("Alex Morgan · Failed")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Retry failed deliveries" }));
    await expect(c.queryByText("Alex Morgan · Failed")).not.toBeInTheDocument();
    await expect(c.getByText("Alex Morgan · Delivered")).toBeVisible();
    await expect(c.queryByRole("cell", { name: "Failed" })).not.toBeInTheDocument();
  },
};
export const CampaignOperationsVisualReview: Story = { render: () => <CampaignOperations /> };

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
function OperationalReporting() {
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
              <WorkspacePanel title="Participation">
                <Typography as="p" variant="metric">
                  {projection.participation}
                </Typography>
              </WorkspacePanel>
              <WorkspacePanel title="Completion">
                <Typography as="p" variant="metric">
                  {projection.completion}%
                </Typography>
              </WorkspacePanel>
              <WorkspacePanel title="Attendance">
                <Typography as="p" variant="metric">
                  {projection.attendance}%
                </Typography>
              </WorkspacePanel>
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
          <WorkspaceNotice tone="attention">
            No observations for this evidence window. November 2026 and October 2026 are the only fictional periods.
          </WorkspaceNotice>
        )}
      </Stack>
    </PageFrame>
  );
}
export const OperationalReportingInteractive: Story = {
  render: () => <OperationalReporting />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Reporting scope" }), "Sponsor");
    await expect(c.getAllByText("58", { exact: true }).length).toBeGreaterThan(1);
    await expect(c.getAllByText("Harbor sponsor cohort", { exact: true }).length).toBeGreaterThan(1);
    await expect(
      c.getAllByText("Sponsor-funded participants with an active benefit in the selected period.", { exact: true })
        .length,
    ).toBeGreaterThan(1);
    await expect(c.getAllByText("Sponsor award ledger", { exact: true }).length).toBeGreaterThan(0);
    await expect(c.queryAllByText("310", { exact: true })).toHaveLength(0);
    await expect(c.queryAllByText("Digital skills", { exact: true })).toHaveLength(0);
    await expect(c.queryAllByText("72%", { exact: true })).toHaveLength(0);
    await userEvent.selectOptions(c.getByRole("combobox", { name: "Reporting scope" }), "Teacher");
    await expect(c.getAllByText("24", { exact: true }).length).toBeGreaterThan(1);
    await expect(c.getAllByText("Avery Chen section", { exact: true }).length).toBeGreaterThan(1);
    await expect(
      c.getAllByText("Distinct learners on the selected teacher's roster.", { exact: true }).length,
    ).toBeGreaterThan(1);
    await expect(c.getAllByText("Teacher attendance record", { exact: true }).length).toBeGreaterThan(0);
    await expect(c.queryAllByText("Harbor sponsor cohort", { exact: true })).toHaveLength(0);
    await expect(c.queryAllByText("Sponsor award ledger", { exact: true })).toHaveLength(0);
    await expect(c.queryAllByText("58", { exact: true })).toHaveLength(0);
    await userEvent.click(c.getByRole("button", { name: "October 2026" }));
    await expect(c.getAllByText("19", { exact: true }).length).toBeGreaterThan(1);
    await expect(c.queryAllByText("24", { exact: true })).toHaveLength(0);
    await expect(
      c.getAllByText("Section attendance record · 2026-10-01 to 2026-10-31", { exact: true }).length,
    ).toBeGreaterThan(0);
    await userEvent.click(c.getByRole("button", { name: "September 2026" }));
    await expect(
      c.getByText(
        "No observations for this evidence window. November 2026 and October 2026 are the only fictional periods.",
      ),
    ).toBeVisible();
    await expect(c.queryAllByText("19", { exact: true })).toHaveLength(0);
    await expect(c.queryByRole("cell", { name: "Avery Chen section" })).not.toBeInTheDocument();
  },
};
export const OperationalReportingVisualReview: Story = { render: () => <OperationalReporting /> };
