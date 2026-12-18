import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { CommerceOptionSelect, CommercePageForm } from "./commerce-page-form";
import { Notice } from "./notice";
import type { PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { Panel } from "./workspace-panel";

function audience(siteName: string | null): string {
  return siteName ? `Everyone at ${siteName}` : "Everyone in the organization";
}

/** A sent alert, already formatted by the caller. */
export type OrganizationAlertSummary = {
  id: string;
  title: string;
  href: string;
  sentAt: string;
  /** The site it went to, or null for the whole organization. */
  siteName: string | null;
  recipientCount: number | null;
  authorName?: string;
};

export type OrganizationAlertDraft = { siteId: string; title: string; body: string };

export type OrganizationAlertsPageProps = {
  frameId?: string;
  organizationHref: string;
  alerts: QueryViewState;
  items: readonly OrganizationAlertSummary[];
  onRetry?: () => void;
  /** Active sites. "Whole organization" is always offered first. */
  sites: readonly { id: string; name: string }[];
  draft: OrganizationAlertDraft;
  onDraftChange: (draft: OrganizationAlertDraft) => void;
  /** Unsent or failed edits the person would lose by leaving. */
  dirty?: boolean;
  errors?: Partial<Record<keyof OrganizationAlertDraft, string>>;
  send: PageCommandState;
  onSend: () => void;
  /** The alert just sent, offered as the next step once sending is accepted. */
  sentAlertHref?: string;
};

/** Urgent school-family alerts an organization administrator sends to a site or the whole organization. */
export function OrganizationAlertsPage({
  frameId,
  organizationHref,
  alerts,
  items,
  onRetry,
  sites,
  draft,
  onDraftChange,
  dirty,
  errors = {},
  send,
  onSend,
  sentAlertHref,
}: OrganizationAlertsPageProps) {
  const pending = send.kind === "pending";
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Urgent alerts"
        subtitle="Closures, lockdowns and other notices everyone must see now."
        breadcrumbs={<Link href={organizationHref}>Back to organization</Link>}
      />
      <QueryState state={alerts} onRetry={onRetry}>
        <Stack>
          <Panel
            title="Send an alert"
            description="An alert reaches everyone with a role in the organization or site, and their guardians. It is emailed and pushed even to people who turned off other messages, and is never held for quiet hours."
          >
            <Stack>
              <Notice tone="attention">
                Send alerts only for urgent safety or operational notices. Use class announcements and campaigns for
                everything else.
              </Notice>
              <CommercePageForm
                submitLabel="Send alert"
                destructive
                command={send}
                dirty={dirty}
                nextActions={sentAlertHref ? [{ href: sentAlertHref, label: "View alert" }] : undefined}
                onSubmit={onSend}
              >
                <Field label="Who receives it" error={errors.siteId}>
                  <CommerceOptionSelect
                    value={draft.siteId}
                    disabled={pending}
                    options={[
                      { value: "", label: "Whole organization" },
                      ...sites.map((site) => ({ value: site.id, label: site.name })),
                    ]}
                    onValueChange={(siteId) => onDraftChange({ ...draft, siteId })}
                  />
                </Field>
                <Field label="Title" required error={errors.title}>
                  <Input
                    value={draft.title}
                    required
                    disabled={pending}
                    onChange={(event) => onDraftChange({ ...draft, title: event.target.value })}
                  />
                </Field>
                <Field label="Message" required error={errors.body}>
                  <Textarea
                    value={draft.body}
                    required
                    disabled={pending}
                    onChange={(event) => onDraftChange({ ...draft, body: event.target.value })}
                  />
                </Field>
              </CommercePageForm>
            </Stack>
          </Panel>
          <Panel title="Sent alerts">
            <RecordList label="Sent alerts" presentation="plain" empty="No alerts sent">
              {items.map((item) => (
                <RecordRow
                  key={item.id}
                  title={item.title}
                  href={item.href}
                  detail={[
                    item.sentAt,
                    audience(item.siteName),
                    item.recipientCount === null ? null : `${item.recipientCount} recipients`,
                    item.authorName,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                />
              ))}
            </RecordList>
          </Panel>
        </Stack>
      </QueryState>
    </PageFrame>
  );
}

/** One alert's content, already formatted by the caller. */
export type OrganizationAlertDetails = {
  organizationName: string;
  title: string;
  siteName: string | null;
  sentAt: string;
  body: string;
};

export type OrganizationAlertPageProps = {
  frameId?: string;
  notificationsHref: string;
  alert: QueryViewState;
  /** Present once the alert has loaded. */
  details?: OrganizationAlertDetails;
  onRetry?: () => void;
};

/** One alert, for its recipients and the organization's administrators. */
export function OrganizationAlertPage({
  frameId,
  notificationsHref,
  alert,
  details,
  onRetry,
}: OrganizationAlertPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title={details?.title ?? "Urgent alert"}
        subtitle={details ? `${audience(details.siteName)} · ${details.sentAt}` : undefined}
        breadcrumbs={<Link href={notificationsHref}>Back to notifications</Link>}
      />
      <QueryState state={alert} onRetry={onRetry}>
        {details ? (
          <Panel title="Message">
            <Typography as="p">{details.body}</Typography>
          </Panel>
        ) : null}
      </QueryState>
    </PageFrame>
  );
}
