import { useState } from "react";
import {
  ActionDialog,
  Button,
  DirectoryPage,
  DirectoryTable,
  Field,
  Grid,
  Inline,
  Input,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  ProfessionalServicesPage,
  RecordFacts,
  Select,
  Stack,
  StatusBadge,
  Textarea,
  Typography,
  type EngagementView,
  useFormValidation,
} from "@becomuna/brentwood";
import { money } from "./educator-state";
import {
  advanceProfessional,
  availableSlots,
  beginEngagement,
  changeSlot,
  engagementLabels,
  professionalTotals,
  publishService,
  serviceClients,
  withdrawService,
  type ProfessionalState,
  type Service,
} from "./professional-state";
import { routes, serviceEngagementPath } from "./routes";
import type { PilotState } from "./state";

const empty = {
  title: "",
  category: "Consulting" as Service["category"],
  description: "",
  deliverable: "",
  fee: "250",
};

export function ProfessionalPractice({
  state,
  update,
  go,
  provider,
  id,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  provider: boolean;
  id?: string;
}) {
  const data = state.professional;
  const [query, setQuery] = useState("");
  const [client, setClient] = useState<string>("alex");
  const [draft, setDraft] = useState(empty);
  const fee = Number(draft.fee);
  const serviceCheck = useFormValidation([
    ...(draft.title.trim() ? [] : [{ id: "service-title", label: "Service title", message: "Enter a service title." }]),
    ...(draft.fee.trim() && Number.isSafeInteger(fee) && fee >= 0 && fee <= 10000
      ? []
      : [{ id: "service-fee", label: "Fixed fee (USD)", message: "Enter a whole dollar amount from 0 to 10,000." }]),
    ...(draft.deliverable.trim()
      ? []
      : [{ id: "service-deliverable", label: "Deliverable", message: "Describe what the client receives." }]),
    ...(draft.description.trim()
      ? []
      : [{ id: "service-description", label: "Scope", message: "Describe the scope of the service." }]),
  ]);
  const [withdraw, setWithdraw] = useState<string | null>(null);
  const record = data.engagements.find((item) => item.id === id);
  const service = data.services.find((item) => item.id === record?.serviceId);
  const [view, setView] = useState<EngagementView>(() =>
    record?.status === "none"
      ? "request"
      : record?.status === "requested"
        ? "acceptance"
        : record?.status === "accepted"
          ? "schedule"
          : record?.status === "scheduled"
            ? "delivery"
            : record?.status === "delivered"
              ? "review"
              : "settlement",
  );
  const persist = (professional: ProfessionalState) => update({ ...state, professional });
  const owner = state.educatorPublicProfile.displayName;
  const clientName = (key: string) => serviceClients.find((item) => item.id === key)?.label ?? "Unknown client";
  const notice = (
    <Notice>
      Appointments, delivery, fees and settlements are managed here. No external booking, payment or legal agreement is
      created.
    </Notice>
  );
  if (id) {
    if (!record || !service)
      return (
        <PageFrame>
          <PageHeader title="Engagement unavailable" />
          {notice}
          <Button onClick={() => go(provider ? routes.educatorServices.path : routes.serviceDiscovery.path)}>
            Return to services
          </Button>
        </PageFrame>
      );
    const slots = availableSlots(data, record.id);
    const actor = provider ? "provider" : "organization";
    function advance(status: Parameters<typeof advanceProfessional>[2]) {
      const next = advanceProfessional(data, record!.id, status, actor);
      if (next === data) return;
      persist(next);
      setView(
        status === "requested"
          ? "acceptance"
          : status === "accepted"
            ? "schedule"
            : status === "scheduled"
              ? "delivery"
              : status === "delivered"
                ? "review"
                : "settlement",
      );
    }
    return (
      <ProfessionalServicesPage
        view={view}
        status={record.status}
        viewpoint={actor}
        provider="marcus"
        providers={[{ value: "marcus", label: owner }]}
        providerDescription={state.educatorPublicProfile.title + " · " + service.title}
        availability="January 2027 · Virtual appointments"
        service={service.id}
        serviceOptions={[{ value: service.id, label: service.title }]}
        slot={record.slot}
        slots={slots}
        agreedSlot={record.agreedSlot}
        scope={service.description}
        deliverable={service.deliverable}
        feeBasis={money(service.fee * 100) + " per engagement (simulated)"}
        earnings={money(service.fee * 100) + " simulated settlement"}
        subtitle={service.title + " · " + clientName(record.clientId) + " · " + owner}
        strictRoles
        requestAllowed={record.status === "none" && service.status === "published"}
        notice={
          <Stack>
            {notice}
            {record.status === "none" && service.status === "withdrawn" && (
              <Notice tone="attention">This service is withdrawn; no new request can be submitted.</Notice>
            )}
            {record.status === "accepted" && !slots.length && (
              <Notice tone="attention">No appointment slots remain available.</Notice>
            )}
            {record.status === "cancelled" && (
              <Notice>Cancelled engagements remain in history. Start a new request from the marketplace.</Notice>
            )}
          </Stack>
        }
        actions={
          <Button
            variant="outline"
            onClick={() => go(provider ? routes.educatorServices.path : routes.serviceDiscovery.path)}
          >
            Back to services
          </Button>
        }
        onViewChange={setView}
        onViewpointChange={(value) => go(serviceEngagementPath(record.id, value === "provider"))}
        onProviderChange={() => {}}
        onServiceChange={() => {}}
        onSlotChange={(slot) => {
          if (!provider) persist(changeSlot(data, record.id, slot));
        }}
        onRequest={() => advance("requested")}
        onAgreeSchedule={() => advance("scheduled")}
        onAdvance={advance}
      />
    );
  }
  const totals = professionalTotals(data);
  const rows = data.services.filter(
    (item) =>
      (provider || item.status === "published") &&
      (item.title + " " + item.category + " " + item.description).toLowerCase().includes(query.toLowerCase()),
  );
  const engagements = data.engagements.filter((item) => provider || item.clientId === client);
  function start(serviceId: string) {
    const next = beginEngagement(data, serviceId, client);
    const row = next.engagements.find(
      (item) =>
        item.serviceId === serviceId && item.clientId === client && !["settled", "cancelled"].includes(item.status),
    );
    if (!row) return;
    if (next !== data) persist(next);
    go(serviceEngagementPath(row.id, false));
  }
  return (
    <DirectoryPage
      width="wide"
      title={provider ? "My professional services" : "Educator services"}
      subtitle={
        provider
          ? "Publish services, manage client engagements and track delivery."
          : "Discover individual instruction and small business advisory services from " + owner + "."
      }
      query={query}
      onQueryChange={setQuery}
      filters={
        !provider && (
          <Field label="Client">
            <Select value={client} onChange={(event) => setClient(event.target.value)}>
              {serviceClients.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
        )
      }
      actions={
        <Inline>
          <Button variant="outline" onClick={() => go(provider ? routes.practice.path : routes.publicEducator.path)}>
            {provider ? "My practice" : "Educator profile"}
          </Button>
          <Button
            variant="outline"
            onClick={() => go(provider ? routes.serviceDiscovery.path : routes.educatorServices.path)}
          >
            {provider ? "View marketplace" : "Provider workspace"}
          </Button>
        </Inline>
      }
    >
      <Stack gap="relaxed">
        {notice}
        {provider && (
          <Grid columns={3}>
            {[
              ["Active engagements", String(totals.active)],
              ["Pipeline fees (not earned)", money(totals.pipeline)],
              ["Simulated settled fees", money(totals.settled)],
            ].map(([label, value]) => (
              <Panel key={label} title={label}>
                <Typography variant="metric">{value}</Typography>
              </Panel>
            ))}
          </Grid>
        )}
        <DirectoryTable
          label="Professional services"
          caption="Published virtual services and fee terms"
          rows={rows}
          rowKey={(row) => row.id}
          rowLabel={(row) => row.title}
          columns={[
            {
              id: "title",
              title: "Service",
              render: (row) => (
                <Stack gap="compact">
                  <Typography as="p" variant="subheading">
                    {row.title}
                  </Typography>
                  <Typography as="p" variant="caption" tone="muted">
                    {row.description}
                  </Typography>
                </Stack>
              ),
            },
            { id: "type", title: "Type", render: (row) => row.category },
            { id: "fee", title: "Fee", render: (row) => money(row.fee * 100) },
            {
              id: "status",
              title: "Availability",
              render: (row) => (
                <StatusBadge tone={row.status === "published" ? "success" : "neutral"}>
                  {row.status === "published" ? "Published" : "Withdrawn"}
                </StatusBadge>
              ),
            },
            {
              id: "action",
              title: "Action",
              render: (row) => (!provider ? <Button onClick={() => start(row.id)}>Request service</Button> : null),
            },
          ]}
          rowActionsPresentation="menu"
          rowActions={[
            {
              id: "withdraw",
              label: "Withdraw service",
              allowed: (row) => provider && row.status === "published",
              onClick: (row) => setWithdraw(row.id),
            },
          ]}
        />
        {provider && (
          <Panel
            title="Publish a professional service"
            description="Create a fixed-fee, two-hour virtual service. Published terms remain with existing engagements."
          >
            <Stack>
              <Grid columns={2}>
                <Field label="Service title" required error={serviceCheck.error("service-title")}>
                  <Input
                    id="service-title"
                    value={draft.title}
                    maxLength={120}
                    onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  />
                </Field>
                <Field label="Service type">
                  <Select
                    value={draft.category}
                    onChange={(event) => setDraft({ ...draft, category: event.target.value as Service["category"] })}
                  >
                    <option>Consulting</option>
                    <option>Private instruction</option>
                    <option>Advisory engagement</option>
                  </Select>
                </Field>
                <Field label="Fixed fee (USD)" required error={serviceCheck.error("service-fee")}>
                  <Input
                    type="number"
                    min={0}
                    max={10000}
                    step={1}
                    id="service-fee"
                    value={draft.fee}
                    onChange={(event) => setDraft({ ...draft, fee: event.target.value })}
                  />
                </Field>
                <Field label="Deliverable" required error={serviceCheck.error("service-deliverable")}>
                  <Input
                    id="service-deliverable"
                    value={draft.deliverable}
                    maxLength={200}
                    onChange={(event) => setDraft({ ...draft, deliverable: event.target.value })}
                  />
                </Field>
              </Grid>
              <Field label="Scope" required error={serviceCheck.error("service-description")}>
                <Textarea
                  id="service-description"
                  value={draft.description}
                  maxLength={1200}
                  onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                />
              </Field>
              <Button
                onClick={() => {
                  if (!serviceCheck.check()) return;
                  const next = publishService(data, { ...draft, fee: Number(draft.fee) });
                  if (next !== data) {
                    persist(next);
                    setDraft(empty);
                  }
                }}
              >
                Publish service
              </Button>
            </Stack>
          </Panel>
        )}
        <Panel
          title={provider ? "Client engagements" : "My engagements"}
          description="Requests, appointment status and delivery history"
        >
          <DirectoryTable
            label="Service engagements"
            caption="Independent engagements by client and service"
            rows={engagements}
            rowKey={(row) => row.id}
            rowLabel={(row) =>
              clientName(row.clientId) +
              ", " +
              (data.services.find((item) => item.id === row.serviceId)?.title ?? row.serviceId)
            }
            columns={[
              { id: "client", title: "Client", render: (row) => clientName(row.clientId) },
              {
                id: "service",
                title: "Service",
                render: (row) => data.services.find((item) => item.id === row.serviceId)?.title ?? row.serviceId,
              },
              { id: "appointment", title: "Appointment", render: (row) => row.agreedSlot || "Not agreed" },
              {
                id: "status",
                title: "Status",
                render: (row) => (
                  <StatusBadge tone={row.status === "settled" ? "success" : "neutral"}>
                    {engagementLabels[row.status]}
                  </StatusBadge>
                ),
              },
              {
                id: "fee",
                title: "Fee",
                render: (row) => money((data.services.find((item) => item.id === row.serviceId)?.fee ?? 0) * 100),
              },
            ]}
            rowActionsPresentation="menu"
            rowActions={[
              {
                id: "open",
                label: "Open engagement",
                allowed: () => true,
                onClick: (row) => go(serviceEngagementPath(row.id, provider)),
              },
            ]}
          />
        </Panel>
        {provider && (
          <Panel title="Appointment availability">
            <RecordFacts
              items={[
                { label: "Delivery format", value: "Virtual · two-hour appointment" },
                { label: "Remaining appointment slots", value: String(availableSlots(data, "").length) },
                { label: "Scheduling", value: "Client selects an available slot after provider acceptance" },
              ]}
            />
          </Panel>
        )}
      </Stack>
      <ActionDialog
        open={withdraw !== null}
        title="Withdraw professional service"
        description="Remove the service from discovery. Existing engagement history and terms remain."
        confirmLabel="Withdraw service"
        onClose={() => setWithdraw(null)}
        onConfirm={() => {
          if (withdraw) persist(withdrawService(data, withdraw));
          setWithdraw(null);
        }}
      />
    </DirectoryPage>
  );
}
