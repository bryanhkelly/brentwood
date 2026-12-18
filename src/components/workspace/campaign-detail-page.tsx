import { useId } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { ToastRegion, type ToastMessage } from "../ui/toast";
import { Typography } from "../ui/typography";
import { CommandFieldForm, type CommandFormState } from "./command-field-form";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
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
/** The campaign operations workspace over a local draft and projection. The default presentation. */
export type CampaignOperationsPageProps = PageFrameOptions & {
  presentation?: "operations";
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

/** The next message version. Revision stays as typed; the server validates the sequence. */
export type CampaignMessageVersionDraft = { revision: string; subject: string; bodyText: string };
/** A mailing list reference and a `datetime-local` schedule. */
export type CampaignScheduleDraft = { listId: string; scheduledAt: string; confirmed: boolean };
/** One recipient already in the frozen audience. */
export type CampaignDeliveryIntentDraft = { recipientId: string; confirmed: boolean };
export type CampaignCancellationDraft = { confirmed: boolean };

/** A campaign record as the server reports it, already formatted. */
export type CampaignRecordSummary = {
  state: string;
  sender: string;
  /** Formatted, or "Not scheduled". */ scheduled: string;
};
/** The campaign's current message version. */
export type CampaignMessageVersion = { revision: string; subject: string; body: string };

/**
 * One campaign record and its server-validated commands. The caller offers each command only in the
 * campaign states that allow it, and omits it otherwise.
 */
export type CampaignRecordPageProps = PageFrameOptions & {
  presentation: "record";
  /** The campaign title once loaded, or a placeholder such as "Campaign details". */
  title: string;
  campaignsHref: string;
  record: QueryViewState;
  onRetryRecord?: () => void;
  campaign?: CampaignRecordSummary;
  /** Shown once the record has loaded. */
  message?: QueryViewState;
  onRetryMessage?: () => void;
  currentMessage?: CampaignMessageVersion;
  messageVersion?: CommandFormState<CampaignMessageVersionDraft>;
  schedule?: CommandFormState<CampaignScheduleDraft>;
  delivery?: CommandFormState<CampaignDeliveryIntentDraft>;
  cancellation?: CommandFormState<CampaignCancellationDraft>;
};

export type CampaignDetailPageProps = CampaignOperationsPageProps | CampaignRecordPageProps;

function CampaignRecord({
  frameId,
  title,
  campaignsHref,
  record,
  onRetryRecord,
  campaign,
  message,
  onRetryMessage,
  currentMessage,
  messageVersion,
  schedule,
  delivery,
  cancellation,
}: CampaignRecordPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title={title} />
      <Stack gap="relaxed">
        <Link href={campaignsHref}>Back to campaigns</Link>
        <QueryState state={record} onRetry={onRetryRecord}>
          {campaign ? (
            <Panel title="Campaign record">
              <Stack gap="compact">
                <Typography as="p">State: {campaign.state}</Typography>
                <Typography as="p">Sender identity: {campaign.sender}</Typography>
                <Typography as="p">Scheduled: {campaign.scheduled}</Typography>
              </Stack>
            </Panel>
          ) : null}
        </QueryState>
        {message && (
          <Panel title="Current message version">
            <QueryState state={message} onRetry={onRetryMessage}>
              {currentMessage ? (
                <Stack gap="compact">
                  <Typography as="p">Revision {currentMessage.revision}</Typography>
                  <Typography as="h2" variant="subheading">
                    {currentMessage.subject}
                  </Typography>
                  <Typography as="p" className="whitespace-pre-wrap">
                    {currentMessage.body}
                  </Typography>
                </Stack>
              ) : null}
            </QueryState>
          </Panel>
        )}
        {messageVersion && (
          <Panel
            title="Append message version"
            description="Provide the next expected revision. The server validates the version sequence."
          >
            <CommandFieldForm
              label="Append message version"
              state={messageVersion}
              submitLabel="Save message version"
              fields={[
                { key: "revision", label: "Revision", kind: "number", required: true },
                { key: "subject", label: "Subject", required: true },
                { key: "bodyText", label: "Message", kind: "textarea", required: true },
              ]}
            />
          </Panel>
        )}
        {schedule && (
          <Panel
            title="Schedule campaign"
            description="The server freezes the approved audience and message revision. Actual delivery is handled separately by the dispatch worker."
          >
            <Stack>
              <CommandFieldForm
                label="Schedule campaign"
                state={schedule}
                submitLabel="Schedule campaign"
                fields={[
                  { key: "listId", label: "Authorized mailing list reference", required: true },
                  {
                    key: "scheduledAt",
                    label: "Schedule (local date and time)",
                    kind: "datetime-local",
                    required: true,
                  },
                  { key: "confirmed", label: "Confirm the message, recipient list and schedule", kind: "checkbox" },
                ]}
              />
              <Notice tone="info">
                Mailing list and sender directories are not yet available through the canonical API. Use only
                independently confirmed organization-owned references.
              </Notice>
            </Stack>
          </Panel>
        )}
        {delivery && (
          <Panel
            title="Prepare recipient delivery"
            description="Prepare a single recipient already in the frozen audience. Consent and suppression are evaluated by the API."
          >
            <CommandFieldForm
              label="Prepare recipient delivery"
              state={delivery}
              submitLabel="Prepare delivery"
              fields={[
                { key: "recipientId", label: "Campaign recipient reference", required: true },
                { key: "confirmed", label: "Confirm preparation of this delivery", kind: "checkbox" },
              ]}
            />
          </Panel>
        )}
        {cancellation && (
          <Panel title="Cancel campaign">
            <CommandFieldForm
              label="Cancel campaign"
              state={cancellation}
              submitLabel="Cancel campaign"
              destructive
              fields={[{ key: "confirmed", label: "Confirm campaign cancellation", kind: "checkbox" }]}
            />
          </Panel>
        )}
      </Stack>
    </PageFrame>
  );
}

/**
 * Campaign detail: the campaign operations workspace by default, or one server campaign record and
 * its commands with `presentation="record"`.
 */
export function CampaignDetailPage(props: CampaignDetailPageProps) {
  if (props.presentation === "record") return <CampaignRecord {...props} />;
  return <CampaignOperations {...props} />;
}

/** Controlled campaign detail. Recipient eligibility, scheduling and delivery outcomes belong to the caller. */
function CampaignOperations({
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
  frameId,
}: CampaignOperationsPageProps) {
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
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Campaign operations"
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

/** The searchable campaign directory. The default presentation. */
export type CampaignCollectionPageProps = PageFrameOptions & {
  presentation?: "collection";
  rows: readonly CampaignDirectoryRow[];
  query: string;
  onQueryChange: (query: string) => void;
  onOpen: (id: string) => void;
  onCreate: () => void;
};

/** One server campaign record in the directory, already formatted. */
export type CampaignRecordRow = {
  id: string;
  title: string;
  href: string;
  state: string;
  /** Formatted, or "Not scheduled". */
  scheduled: string;
};

/** A draft campaign under an existing authorized sender identity. Creation sends nothing. */
export type CampaignCreationDraft = { title: string; senderId: string };

/** An organization's server campaign records, a page at a time, and draft creation. */
export type CampaignRecordsPageProps = PageFrameOptions & {
  presentation: "records";
  organizationHref: string;
  campaigns: QueryViewState;
  items: readonly CampaignRecordRow[];
  onRetry?: () => void;
  canGoToFirstPage: boolean;
  canGoToNextPage: boolean;
  onFirstPage: () => void;
  onNextPage: () => void;
  /** Offered once the directory has loaded. */
  create?: CommandFormState<CampaignCreationDraft>;
};

export type CampaignsPageProps = CampaignCollectionPageProps | CampaignRecordsPageProps;

function CampaignRecords({
  frameId,
  organizationHref,
  campaigns,
  items,
  onRetry,
  canGoToFirstPage,
  canGoToNextPage,
  onFirstPage,
  onNextPage,
  create,
}: CampaignRecordsPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Campaigns" subtitle="Organization-owned campaign records and message versions." />
      <Stack gap="relaxed">
        <Link href={organizationHref}>Back to organization</Link>
        <Panel title="Campaign directory">
          <Stack>
            <DirectoryTable
              label="Campaigns"
              caption="Authorized campaign records"
              rows={items}
              rowKey={(item) => item.id}
              state={campaigns.kind === "ready" ? { ...campaigns, isEmpty: items.length === 0 } : campaigns}
              onRetry={onRetry}
              empty={<EmptyState title="No campaigns" kind="records" />}
              columns={[
                { id: "title", title: "Campaign", render: (item) => <Link href={item.href}>{item.title}</Link> },
                { id: "state", title: "State", render: (item) => item.state },
                { id: "scheduled", title: "Scheduled", render: (item) => item.scheduled },
              ]}
            />
            <Inline>
              <Button type="button" variant="outline" disabled={!canGoToFirstPage} onClick={onFirstPage}>
                First page
              </Button>
              <Button type="button" variant="outline" disabled={!canGoToNextPage} onClick={onNextPage}>
                Next page
              </Button>
            </Inline>
          </Stack>
        </Panel>
        {create && (
          <Panel
            title="Create draft"
            description="Use an existing authorized sender identity. Creation does not send a message."
          >
            <CommandFieldForm
              label="Create draft"
              state={create}
              submitLabel="Create draft"
              fields={[
                { key: "title", label: "Campaign title", required: true },
                { key: "senderId", label: "Sender identity ID", required: true },
              ]}
            />
          </Panel>
        )}
      </Stack>
    </PageFrame>
  );
}

/**
 * Campaigns: the searchable campaign directory by default, or an organization's server campaign
 * records with `presentation="records"`.
 */
export function CampaignsPage(props: CampaignsPageProps) {
  if (props.presentation === "records") return <CampaignRecords {...props} />;
  return <CampaignCollection {...props} />;
}

function CampaignCollection({ rows, query, onQueryChange, onOpen, onCreate, frameId }: CampaignCollectionPageProps) {
  const titleId = useId();
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Campaigns"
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
