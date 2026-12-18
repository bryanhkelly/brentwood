import { useId, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Combobox, type ComboboxOption } from "../ui/combobox";
import { Field } from "../ui/field";
import { Grid, Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { SegmentedControl } from "../ui/segmented-control";
import { Pagination } from "../ui/pagination";
import { ToastRegion, type ToastMessage } from "../ui/toast";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { PageSection } from "./page-section";
import { ContentTabs } from "./content-tabs";
import { DirectoryTable } from "./directory-table";
import { DashboardLayout } from "./dashboard-layout";
import { OverflowMenu } from "../ui/menu";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { RecordFacts } from "./record-layout";
import { Panel, StatusBadge } from "./workspace-panel";
import { ProfessionalServiceRequest, type ProfessionalServiceRequestPageProps } from "./professional-service-request";
import { PlatformAccountStatus, type PlatformAccountStatusPageProps } from "./platform-account-status";
export type { PlatformAccountStatusDraft, PlatformAccountStatusPageProps } from "./platform-account-status";

export type {
  ProfessionalServiceRequestDraft,
  ProfessionalServiceRequestPageProps,
} from "./professional-service-request";

export type EngagementStatus =
  "none" | "requested" | "accepted" | "scheduled" | "delivered" | "reviewed" | "settled" | "cancelled";
export type EngagementView = "discover" | "request" | "acceptance" | "schedule" | "delivery" | "review" | "settlement";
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
/** The engagement lifecycle across its stages. The default presentation. */
export type ProfessionalEngagementPageProps = PageFrameOptions & {
  presentation?: "engagement";
  view: EngagementView;
  status: EngagementStatus;
  viewpoint: "organization" | "provider";
  provider: string;
  providers: readonly ComboboxOption[];
  providerDescription: string;
  availability: string;
  service: string;
  slot: string;
  slots: readonly string[];
  agreedSlot: string;
  earnings: string;
  serviceOptions?: readonly { value: string; label: string }[];
  scope?: string;
  deliverable?: string;
  feeBasis?: string;
  subtitle?: string;
  actions?: ReactNode;
  notice?: ReactNode;
  strictRoles?: boolean;
  requestAllowed?: boolean;
  onViewChange: (view: EngagementView) => void;
  onViewpointChange: (viewpoint: "organization" | "provider") => void;
  onProviderChange: (id: string) => void;
  onServiceChange: (service: string) => void;
  onSlotChange: (slot: string) => void;
  onRequest: () => void;
  onAgreeSchedule: () => void;
  onAdvance: (status: EngagementStatus) => void;
};
export type ProfessionalServicesPageProps = ProfessionalEngagementPageProps | ProfessionalServiceRequestPageProps;

/**
 * Professional services: the engagement lifecycle by default, or a service request for an authorized
 * deployment with `presentation="request"`.
 */
export function ProfessionalServicesPage(props: ProfessionalServicesPageProps) {
  if (props.presentation === "request") return <ProfessionalServiceRequest {...props} />;
  return <ProfessionalEngagement {...props} />;
}

function ProfessionalEngagement({
  view,
  status,
  viewpoint,
  provider,
  providers,
  providerDescription,
  availability,
  service,
  slot,
  slots,
  agreedSlot,
  earnings,
  serviceOptions = [
    { value: "curriculum", label: "Curriculum implementation" },
    { value: "training", label: "Staff training" },
  ],
  scope = "Scope: two facilitated staff sessions. Terms remain the application-owned contract.",
  deliverable = "Implementation plan",
  feeBasis = "Application-owned contract",
  subtitle = "Discovery, acceptance, scheduling, delivery, review and settlement stay independent. Opening a stage does not change the engagement.",
  actions,
  notice,
  strictRoles = false,
  requestAllowed = true,
  onViewChange,
  onViewpointChange,
  onProviderChange,
  onServiceChange,
  onSlotChange,
  onRequest,
  onAgreeSchedule,
  onAdvance,
  frameId,
}: ProfessionalEngagementPageProps) {
  const titleId = useId();
  const [confirm, setConfirm] = useState(false);
  const providerName = providers.find((item) => item.value === provider)?.label ?? "Provider unavailable";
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
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader titleId={titleId} title="Professional services" subtitle={subtitle} actions={actions} />
      <Stack gap="relaxed">
        {notice}
        <p role="status">Engagement status: {engagementLabel[status]}</p>
        <SegmentedControl
          label="Engagement viewpoint"
          hideLabel
          size="compact"
          options={[
            { value: "organization", label: "Organization view" },
            { value: "provider", label: "Provider view" },
          ]}
          value={viewpoint}
          onValueChange={(value) => {
            if (value === "organization" || value === "provider") onViewpointChange(value);
          }}
        />
        <ContentTabs
          label="Engagement stages"
          selected={view}
          onChange={(id) => {
            const next = stages.find((item) => item === id);
            if (next) onViewChange(next);
          }}
          tabs={stages.map((item) => ({
            id: item,
            label: item[0]!.toUpperCase() + item.slice(1),
            content:
              item === view ? (
                <Stack gap="relaxed">
                  {view === "discover" && (
                    <Grid columns={2}>
                      <Panel title="Available provider">
                        <PageSection title={providerName} headingLevel="h3" description={providerDescription}>
                          <StatusBadge tone="success">Available</StatusBadge>
                          <Button
                            disabled={!requestAllowed || (strictRoles && viewpoint === "provider")}
                            className="self-start"
                            onClick={() => onViewChange("request")}
                          >
                            Request engagement
                          </Button>
                        </PageSection>
                      </Panel>
                      <Panel title="Provider scope">
                        <RecordFacts
                          items={[
                            { label: "Engagement type", value: "Consulting" },
                            { label: "Availability", value: availability },
                            { label: "Fee basis", value: feeBasis },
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
                          <Combobox
                            options={providers}
                            value={provider}
                            disabled={status !== "none" && status !== "cancelled"}
                            onValueChange={onProviderChange}
                          />
                        </Field>
                        <Field label="Requested service">
                          <Select
                            value={service}
                            disabled={status !== "none" && status !== "cancelled"}
                            onChange={(event) => onServiceChange(event.target.value)}
                          >
                            {serviceOptions.map((item) => (
                              <option key={item.value} value={item.value}>
                                {item.label}
                              </option>
                            ))}
                          </Select>
                        </Field>
                        <Typography as="p" variant="body">
                          Submitting a request does not schedule delivery or record acceptance.
                        </Typography>
                        <Button
                          className="self-start"
                          disabled={
                            !requestAllowed ||
                            (status !== "none" && status !== "cancelled") ||
                            (strictRoles && viewpoint === "provider")
                          }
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
                          <Button className="self-start" onClick={() => onAdvance("accepted")}>
                            Accept engagement
                          </Button>
                        )}
                        {viewpoint === "organization" && status === "requested" && !strictRoles && (
                          <Button className="self-start" onClick={() => onAdvance("accepted")}>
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
                                onChange={(event) => onSlotChange(event.target.value)}
                                disabled={status !== "accepted" || (strictRoles && viewpoint === "provider")}
                              >
                                {strictRoles && !slots.includes(slot) && (
                                  <option value={slot} disabled>
                                    Select an available appointment
                                  </option>
                                )}
                                {slots.map((value) => (
                                  <option key={value}>{value}</option>
                                ))}
                              </Select>
                            </Field>
                            <Typography as="p" variant="body">
                              {scope}
                            </Typography>
                            {status === "accepted" && (!strictRoles || viewpoint === "organization") && (
                              <Button
                                className="self-start"
                                disabled={strictRoles && !slots.includes(slot)}
                                onClick={() => {
                                  onAgreeSchedule();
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
                        {status === "scheduled" ||
                        status === "delivered" ||
                        status === "reviewed" ||
                        status === "settled" ? (
                          <>
                            <Typography as="p" variant="body">
                              Delivery is recorded separately from scheduling{agreedSlot ? ` for ${agreedSlot}` : ""}.
                            </Typography>
                            {status === "scheduled" && (!strictRoles || viewpoint === "provider") && (
                              <Button className="self-start" onClick={() => onAdvance("delivered")}>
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
                              name: deliverable,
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
                        {status === "delivered" && (!strictRoles || viewpoint === "organization") && (
                          <Button className="self-start" onClick={() => onAdvance("reviewed")}>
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
                            { label: "Terms", value: strictRoles ? feeBasis : "Illustrative fee basis, not a payout" },
                            {
                              label: "Earnings",
                              value: status === "settled" ? earnings : "Earnings are not recorded until settlement",
                            },
                            { label: "Settlement", value: engagementLabel[status] },
                          ]}
                        />
                        {status === "reviewed" && (!strictRoles || viewpoint === "organization") && (
                          <Button className="self-start" onClick={() => onAdvance("settled")}>
                            Record settlement
                          </Button>
                        )}
                      </Stack>
                    </Panel>
                  )}
                </Stack>
              ) : null,
          }))}
        />
        {open && (status === "requested" || status === "accepted" || status === "scheduled") && (
          <Button variant="outline" className="self-start" onClick={() => onAdvance("cancelled")}>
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
          onRequest();
        }}
      />
    </PageFrame>
  );
}

export type GrantState = "Active" | "Pending" | "Revoked";
export type PlatformGrant = {
  id: string;
  personId: string;
  name: string;
  email: string;
  role: string;
  scope: string;
  state: GrantState;
};
export type PlatformAccountsPageProps = PageFrameOptions & {
  subtitle: string;
  people: readonly ComboboxOption[];
  personId: string;
  role: string;
  roles: readonly string[];
  scope: string;
  scopes: readonly string[];
  grants: readonly PlatformGrant[];
  page: number;
  pageCount: number;
  selected?: PlatformGrant;
  inspect: boolean;
  history: readonly string[];
  toasts: ToastMessage[];
  onPersonChange: (id: string) => void;
  onRoleChange: (role: string) => void;
  onScopeChange: (scope: string) => void;
  onPageChange: (page: number) => void;
  onSave: () => void;
  onRevoke: () => void;
  onInspect: () => void;
  onDismissToast: (id: string) => void;
  authorityControls?: ReactNode;
  homeTasks?: ReactNode;
  invitationAllowed?: boolean;
  revokeAllowed?: boolean;
};
/**
 * Platform account administration. Pass `accountStatus` for the global account status command, or the
 * role-grant registry props for the scoped directory of grants.
 */
export function PlatformAccountsPage(props: PlatformAccountsPageProps | PlatformAccountStatusPageProps) {
  return "accountStatus" in props ? <PlatformAccountStatus {...props} /> : <PlatformGrantRegistry {...props} />;
}

function PlatformGrantRegistry({
  subtitle,
  people,
  personId,
  role,
  roles,
  scope,
  scopes,
  grants: visible,
  page,
  pageCount,
  selected,
  inspect,
  history,
  toasts,
  onPersonChange,
  onRoleChange,
  onScopeChange,
  onPageChange,
  onSave,
  onRevoke,
  onInspect,
  onDismissToast,
  authorityControls,
  homeTasks,
  invitationAllowed,
  revokeAllowed,
  frameId,
}: PlatformAccountsPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width="dashboard" aria-labelledby={titleId}>
      <PageHeader titleId={titleId} title="Organization administration" subtitle={subtitle} />
      <DashboardLayout
        tasks={homeTasks}
        primary={
          <Stack gap="relaxed">
            <Panel title="User directory" description="Review the scoped directory and effective grant state.">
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
                pagination={
                  <Pagination page={page} pageCount={pageCount} onPageChange={onPageChange} label="Directory pages" />
                }
              />
            </Panel>
            <Grid columns={2}>
              <Panel title="Role grant">
                <Stack>
                  <Field label="Person">
                    <Combobox options={people} value={personId} onValueChange={onPersonChange} />
                  </Field>
                  <Field label="Role">
                    <Select value={role} onChange={(event) => onRoleChange(event.target.value)}>
                      {roles.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Scoped organization or site">
                    <Select value={scope} onChange={(event) => onScopeChange(event.target.value)}>
                      {scopes.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </Select>
                  </Field>
                  <Inline justify="end">
                    <OverflowMenu
                      label="Grant actions"
                      items={[
                        { id: "inspect", label: "Inspect existing access" },
                        {
                          id: "revoke",
                          label: "Revoke access",
                          destructive: true,
                          disabled: revokeAllowed === false || !selected || selected.state === "Revoked",
                        },
                      ]}
                      onSelect={(id) => {
                        if (id === "revoke") onRevoke();
                        if (id === "inspect") onInspect();
                      }}
                    />
                    <Button
                      disabled={invitationAllowed === undefined ? !selected : !invitationAllowed}
                      onClick={onSave}
                    >
                      {invitationAllowed === undefined ? "Save role grant" : "Create role invitation"}
                    </Button>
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
            {authorityControls}
          </Stack>
        }
      />
      <ToastRegion toasts={toasts} onDismiss={onDismissToast} />
    </PageFrame>
  );
}
