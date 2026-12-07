import { useId } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { ToastRegion, type ToastMessage } from "../ui/toast";
import { Typography } from "../ui/typography";
import { DirectoryTable } from "./directory-table";
import { PageFrame, PageHeader } from "./page-frame";
import { RecordFacts } from "./record-layout";
import { Panel, StatusBadge } from "./workspace-panel";

export type CampaignStatus = "draft" | "scheduled" | "sent" | "cancelled";
export type CampaignDraft = {
  name: string;
  audience: string;
  content: string;
  sender: string;
  date: string;
  time: string;
  zone: string;
  placement?: "email" | "dashboard";
  endDate?: string;
};
export type CampaignProjection = CampaignDraft & {
  consented: readonly { name: string; outcome: "Delivered" | "Failed" | "Pending" }[];
  suppressed: readonly { name: string; reason: string }[];
};
export type CampaignDetailPageProps = {
  draft: CampaignDraft;
  state: CampaignStatus;
  projection: CampaignProjection;
  snapshot: CampaignProjection | null;
  senders: readonly string[];
  audiences: readonly string[];
  canSchedule: boolean;
  onDraftChange: (draft: CampaignDraft) => void;
  onSchedule: () => void;
  onReconcile: () => void;
  onCancel: () => void;
  onReturnToDraft: () => void;
  onRetry: () => void;
  toasts: ToastMessage[];
  onDismissToast: (id: string) => void;
  onBack?: () => void;
};

/** Controlled campaign detail. Recipient eligibility, scheduling and delivery outcomes belong to the caller. */
export function CampaignDetailPage({
  draft,
  state,
  projection,
  snapshot,
  senders,
  audiences,
  canSchedule,
  onDraftChange,
  onSchedule,
  onReconcile,
  onCancel,
  onReturnToDraft,
  onRetry,
  toasts,
  onDismissToast,
  onBack,
}: CampaignDetailPageProps) {
  const titleId = useId();
  const locked = state !== "draft";
  const shown = snapshot ?? projection;
  const { name, audience, content, sender, date, time, zone } = locked ? shown : draft;
  const onNameChange = (name: string) => onDraftChange({ ...draft, name });
  const onAudienceChange = (audience: string) => onDraftChange({ ...draft, audience });
  const onContentChange = (content: string) => onDraftChange({ ...draft, content });
  const onSenderChange = (sender: string) => onDraftChange({ ...draft, sender });
  const onDateChange = (date: string) => onDraftChange({ ...draft, date });
  const onTimeChange = (time: string) => onDraftChange({ ...draft, time });
  const onZoneChange = (zone: string) => onDraftChange({ ...draft, zone });
  const dashboard = (locked ? shown : draft).placement === "dashboard";
  const sentCount = state === "sent" ? shown.consented.length : 0;
  const deliveredCount = shown.consented.filter((person) => person.outcome === "Delivered").length;
  const failedCount = shown.consented.filter((person) => person.outcome === "Failed").length;
  const zoneLabel =
    shown.zone === "America/New_York" ? "Eastern Time" : shown.zone === "America/Los_Angeles" ? "Pacific Time" : "UTC";
  return (
    <PageFrame width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Campaign operations"
        eyebrow="Communications"
        subtitle="Scheduling freezes the audience, content, sender and delivery window."
        actions={
          <Inline>
            {onBack && (
              <Button variant="outline" onClick={onBack}>
                All campaigns
              </Button>
            )}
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
          </Inline>
        }
      />
      <Grid columns={2}>
        <Panel title="Campaign draft">
          <Stack>
            <Field label="Campaign name">
              <Input value={name} readOnly={locked} onChange={(event) => onNameChange(event.target.value)} />
            </Field>
            <Field label="Message">
              <Textarea value={content} disabled={locked} onChange={(event) => onContentChange(event.target.value)} />
            </Field>
            <section aria-label="Message preview">
              <Typography as="h3" variant="subheading">
                Message preview
              </Typography>
              <Typography as="p" variant="body">
                {content}
              </Typography>
            </section>
            <Field label="Distribution channel">
              <Select
                value={dashboard ? "dashboard" : "email"}
                disabled={locked}
                onChange={(event) =>
                  onDraftChange({
                    ...draft,
                    placement: event.target.value === "dashboard" ? "dashboard" : "email",
                    audience: event.target.value === "dashboard" ? "Active learners" : "Interested families",
                  })
                }
              >
                <option value="email">Email</option>
                <option value="dashboard">Dashboard hero</option>
              </Select>
            </Field>
            {dashboard && (
              <Field label="Last display date" description="Inclusive in the selected timezone.">
                <Input
                  type="date"
                  value={(locked ? shown : draft).endDate ?? ""}
                  disabled={locked}
                  onChange={(event) => onDraftChange({ ...draft, endDate: event.target.value })}
                />
              </Field>
            )}
            <Field label="Sender identity">
              <Select value={sender} disabled={locked} onChange={(event) => onSenderChange(event.target.value)}>
                {senders.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </Select>
            </Field>
            <Field label="Authorized audience">
              <Select value={audience} disabled={locked} onChange={(event) => onAudienceChange(event.target.value)}>
                {audiences
                  .filter((value) =>
                    dashboard
                      ? value === "Active learners" || value === "All site members"
                      : value !== "All site members",
                  )
                  .map((value) => (
                    <option key={value}>{value}</option>
                  ))}
              </Select>
            </Field>
            <Field label="Send date">
              <Input
                type="date"
                value={date}
                disabled={locked}
                onChange={(event) => onDateChange(event.target.value)}
              />
            </Field>
            <Field label="Send time">
              <Input
                type="time"
                value={time}
                disabled={locked}
                onChange={(event) => onTimeChange(event.target.value)}
              />
            </Field>
            <Field label="Send timezone">
              <Select value={zone} disabled={locked} onChange={(event) => onZoneChange(event.target.value)}>
                <option value="America/Los_Angeles">Pacific Time</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="UTC">UTC</option>
              </Select>
            </Field>
            {state === "draft" && (
              <Button className="self-start" disabled={!canSchedule} onClick={onSchedule}>
                Schedule campaign
              </Button>
            )}
            {state === "scheduled" && (
              <Inline>
                {!dashboard && <Button onClick={onReconcile}>Record delivery results</Button>}
                <Button variant="outline" onClick={onCancel}>
                  Cancel scheduled campaign
                </Button>
              </Inline>
            )}
            {state === "cancelled" && (
              <Button className="self-start" onClick={onReturnToDraft}>
                Return to draft
              </Button>
            )}
            {state === "sent" && failedCount > 0 && (
              <Button className="self-start" onClick={onRetry}>
                Retry failed deliveries
              </Button>
            )}
          </Stack>
        </Panel>
        <Panel title={snapshot ? "Frozen campaign" : "Eligibility projection"}>
          <Stack>
            {dashboard ? (
              <RecordFacts
                items={[
                  { label: "Placement", value: "Dashboard hero" },
                  { label: "Audience", value: shown.audience },
                  { label: "Publisher", value: shown.sender },
                  { label: "Display begins", value: `${shown.date} ${shown.time} ${zoneLabel}` },
                  { label: "Display ends", value: shown.endDate ?? "Not set" },
                  { label: "Delivery", value: "Scheduled in-app placement; no email or impression count is inferred." },
                ]}
              />
            ) : (
              <>
                <RecordFacts
                  items={[
                    { label: "Audience", value: shown.audience },
                    { label: "Sender", value: shown.sender },
                    { label: "Schedule", value: `${shown.date} ${shown.time} ${zoneLabel}` },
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
              </>
            )}
            {snapshot && (
              <Typography as="p" variant="body">
                Scheduled content: {snapshot.content}
              </Typography>
            )}
            {!dashboard && state === "sent" && (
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
      <ToastRegion toasts={toasts} onDismiss={onDismissToast} />
    </PageFrame>
  );
}

export type CampaignDirectoryRow = {
  id: string;
  name: string;
  audience: string;
  status: CampaignStatus;
  schedule: string;
  source: string;
};

export type CampaignsPageProps = {
  rows: readonly CampaignDirectoryRow[];
  query: string;
  onQueryChange: (query: string) => void;
  onOpen: (id: string) => void;
  onCreate: () => void;
};

export function CampaignsPage({ rows, query, onQueryChange, onOpen, onCreate }: CampaignsPageProps) {
  const titleId = useId();
  return (
    <PageFrame width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Campaigns"
        eyebrow="Communications"
        subtitle="Manage drafts, scheduled campaigns and recorded delivery results."
        actions={<Button onClick={onCreate}>Create campaign</Button>}
      />
      <Stack>
        <Field label="Search campaigns">
          <Input value={query} onChange={(event) => onQueryChange(event.target.value)} />
        </Field>
        <DirectoryTable
          label="Campaign directory"
          caption="Saved campaign records"
          rows={rows}
          rowKey={(row) => row.id}
          columns={[
            {
              id: "name",
              title: "Campaign",
              render: (row) => (
                <Button variant="ghost" onClick={() => onOpen(row.id)}>
                  {row.name}
                </Button>
              ),
            },
            { id: "audience", title: "Audience", render: (row) => row.audience },
            {
              id: "status",
              title: "Status",
              render: (row) => (
                <StatusBadge tone={row.status === "sent" ? "success" : "neutral"}>{row.status}</StatusBadge>
              ),
            },
            { id: "schedule", title: "Schedule", render: (row) => row.schedule },
            { id: "source", title: "Source", render: (row) => row.source },
          ]}
          rowActions={[{ id: "open", label: "Open campaign", allowed: () => true, onClick: (row) => onOpen(row.id) }]}
          rowActionsPresentation="menu"
        />
      </Stack>
    </PageFrame>
  );
}
