import { useId, useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { useCoreBrentwood } from "../ui/core-context";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { SegmentedControl } from "../ui/segmented-control";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { formatTimestamp, Timestamp } from "../workflow/recorded-time";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";
import { EmptyState } from "./empty-state";
import { MasterDetailListItem, MasterDetailWorkspace } from "./master-detail-workspace";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordFacts, type RecordFact } from "./record-layout";
import { Panel, StatusBadge, type StatusTone } from "./workspace-panel";

/**
 * Where a site's launch approval stands. A Becomuna administrator approves a site before its leaders can
 * place Classes; an approval can lapse when its operating authorization ends, and an administrator can withdraw it.
 */
export type LaunchApprovalState = "not_requested" | "pending" | "approved" | "declined" | "expired" | "withdrawn";

/** The operating authorization an approval granted. Dates are ISO 8601 timestamps or dates. */
export type LaunchApprovalAuthorization = {
  issuer: string;
  validFrom: string;
  /** Null when the authorization has no end date. */
  validTo: string | null;
};

/**
 * One site's launch approval as the host read it. Timestamps are ISO 8601 with an offset and are shown in the
 * reader's time zone; people are display names. The host decides the state.
 */
export type LaunchApprovalStatus = {
  state: LaunchApprovalState;
  siteName: string;
  organizationName: string;
  /** How the site teaches, already labelled, such as "In person" or "Online". */
  siteKind: string;
  /** The site's IANA time zone. */
  timezone: string;
  requestedAt: string | null;
  requestedBy: string | null;
  decidedAt: string | null;
  decidedBy: string | null;
  /** The administrator's note to the site's leaders. Always present when declined or withdrawn. */
  note: string | null;
  /** An approval in force ends within the host's renewal period, so the site's leaders may ask again now. */
  endsSoon?: boolean | undefined;
  authorization: LaunchApprovalAuthorization | null;
};

/**
 * A site's launch approval for its own leaders: where it stands and, for a person who may, the request
 * command. The host owns the read, the command and who may request.
 */
export type LaunchApprovalPanelProps = {
  /** The approval read. The status is shown only when ready. */
  state: QueryViewState;
  onRetry?: () => void;
  status?: LaunchApprovalStatus | undefined;
  /** The person may ask for approval. Otherwise the approval is shown read only. */
  canRequest: boolean;
  /** The request command's lifecycle. */
  request: PageCommandState;
  onRequest: () => void;
};

const stateBadge: Record<LaunchApprovalState, { label: string; tone: StatusTone }> = {
  not_requested: { label: "Not requested", tone: "neutral" },
  pending: { label: "Waiting for review", tone: "info" },
  approved: { label: "Approved", tone: "success" },
  declined: { label: "Not approved", tone: "danger" },
  expired: { label: "Expired", tone: "attention" },
  withdrawn: { label: "Withdrawn", tone: "danger" },
};

const requestable = ({ state, endsSoon }: LaunchApprovalStatus) =>
  state === "approved" ? Boolean(endsSoon) : state !== "pending";

/** A timestamp or date in the reader's time zone; a value that is not a timestamp is shown as given. */
function When({ value }: { value: string }) {
  return <Timestamp value={value} fallback={value} />;
}

function decisionFacts(status: LaunchApprovalStatus, decided: string): RecordFact[] {
  const facts: RecordFact[] = [];
  if (status.decidedBy) facts.push({ id: "decidedBy", label: decided + " by", value: status.decidedBy });
  if (status.decidedAt)
    facts.push({ id: "decidedAt", label: decided + " on", value: <When value={status.decidedAt} /> });
  return facts;
}

function requestFacts(status: LaunchApprovalStatus): RecordFact[] {
  const facts: RecordFact[] = [];
  if (status.requestedAt)
    facts.push({ id: "requestedAt", label: "Requested on", value: <When value={status.requestedAt} /> });
  if (status.requestedBy) facts.push({ id: "requestedBy", label: "Requested by", value: status.requestedBy });
  return facts;
}

function authorizationFacts(authorization: LaunchApprovalAuthorization | null): RecordFact[] {
  if (!authorization) return [];
  return [
    { id: "issuer", label: "Issued by", value: authorization.issuer },
    { id: "validFrom", label: "In force from", value: <When value={authorization.validFrom} /> },
    {
      id: "validTo",
      label: "In force until",
      value: authorization.validTo ? <When value={authorization.validTo} /> : "No end date",
    },
  ];
}

/** What the site's leaders read for each state. */
function ApprovalSummary({ status }: { status: LaunchApprovalStatus }) {
  switch (status.state) {
    case "not_requested":
      return (
        <Typography as="p">
          A Becomuna administrator reviews your site before you can place Classes. Ask when your site details are ready.
        </Typography>
      );
    case "pending":
      return (
        <Stack gap="compact">
          <Typography as="p">
            A Becomuna administrator is reviewing your site. You can place Classes once it is approved.
          </Typography>
          <RecordFacts label="Request" columns={2} items={requestFacts(status)} />
        </Stack>
      );
    case "approved":
      return (
        <Stack gap="compact">
          <Typography as="p">
            {status.endsSoon
              ? "Your site is approved, but the approval ends soon. Ask again now so your site stays open."
              : "Your site is approved. You can place Classes."}
          </Typography>
          <RecordFacts
            label="Approval"
            columns={2}
            items={[...decisionFacts(status, "Approved"), ...authorizationFacts(status.authorization)]}
          />
        </Stack>
      );
    case "declined":
      return (
        <Stack gap="compact">
          <Typography as="p">
            A Becomuna administrator did not approve your site yet. Read their note, make the changes it asks for, then
            ask again.
          </Typography>
          {status.note ? (
            <Notice tone="attention">
              <Stack gap="compact">
                <Typography weight="strong">Note from the administrator</Typography>
                <Typography className="whitespace-pre-wrap">{status.note}</Typography>
              </Stack>
            </Notice>
          ) : null}
          <RecordFacts label="Decision" columns={2} items={decisionFacts(status, "Reviewed")} />
        </Stack>
      );
    case "withdrawn":
      return (
        <Stack gap="compact">
          <Typography as="p">
            A Becomuna administrator withdrew your site's approval. Its web address is closed and you can't add programs
            or Classes. Classes already running continue. Make the changes the reason asks for, then ask again.
          </Typography>
          {status.note ? (
            <Notice tone="attention">
              <Stack gap="compact">
                <Typography weight="strong">Reason</Typography>
                <Typography className="whitespace-pre-wrap">{status.note}</Typography>
              </Stack>
            </Notice>
          ) : null}
          <RecordFacts label="Withdrawal" columns={2} items={decisionFacts(status, "Withdrawn")} />
        </Stack>
      );
    case "expired":
      return (
        <Stack gap="compact">
          <Typography as="p">
            Your site's approval is no longer in force, so you can't place new Classes. Ask again to have it reviewed.
          </Typography>
          <RecordFacts
            label="Previous approval"
            columns={2}
            items={[...decisionFacts(status, "Approved"), ...authorizationFacts(status.authorization)]}
          />
        </Stack>
      );
  }
}

/** The approval panel with the heading its host page gives it. Not a public export. */
export function LaunchApprovalSection({ title, approval }: { title: string; approval: LaunchApprovalPanelProps }) {
  const { state, onRetry, status, canRequest, request, onRequest } = approval;
  const pending = request.kind === "pending";
  return (
    <Panel title={title} description="A Becomuna administrator approves each site before it places Classes.">
      <QueryState state={state} onRetry={onRetry}>
        {status ? (
          <Stack>
            <Inline>
              <StatusBadge tone={stateBadge[status.state].tone}>{stateBadge[status.state].label}</StatusBadge>
            </Inline>
            <ApprovalSummary status={status} />
            {requestable(status) ? (
              canRequest ? (
                <Inline>
                  <Button
                    disabled={pending || request.kind === "accepted"}
                    loading={pending}
                    loadingLabel="Asking"
                    onClick={onRequest}
                  >
                    {status.state === "not_requested" ? "Ask for approval" : "Ask again"}
                  </Button>
                </Inline>
              ) : (
                <Typography as="p" tone="muted">
                  An organization manager asks for approval.
                </Typography>
              )
            ) : null}
            <PageCommandNotice state={request} />
          </Stack>
        ) : null}
      </QueryState>
    </Panel>
  );
}

/**
 * A site's launch approval for its own leaders: not requested, waiting for review, approved with its
 * authorization, not approved with the administrator's note, or no longer in force. A person who may asks for
 * approval here; others see it read only.
 */
export function LaunchApprovalPanel(props: LaunchApprovalPanelProps) {
  return <LaunchApprovalSection title="Launch approval" approval={props} />;
}

/** Which requests the review queue lists. */
export type LaunchApprovalsFilter = "pending" | "approved" | "declined" | "all";

/** One site's request in the review queue. */
export type LaunchApprovalItem = LaunchApprovalStatus & { applicationId: string };

/**
 * An administrator's decision. `note` is required when declining; the host validates it. With `validUntil`
 * (YYYY-MM-DD, or empty for no end date) an approval can be given a last day.
 */
export type LaunchApprovalDecisionDraft = { decision: "approved" | "denied" | ""; note: string; validUntil?: string };

/** Why an administrator ends an approval that is in force. The host requires it. */
export type LaunchApprovalWithdrawalDraft = { reason: string };

/**
 * Platform administrators' review queue for site launch approvals: requests filtered by where they stand, one
 * selected request's site and history, and the decision for a request waiting for review. The host owns the
 * list read, the selection (usually in the URL), validation and the decision command.
 */
export type LaunchApprovalsPageProps = PageFrameOptions & {
  /** False when the actor may not administer the platform; the page then shows only that it is unavailable. */
  available: boolean;
  filter: LaunchApprovalsFilter;
  onFilterChange: (filter: LaunchApprovalsFilter) => void;
  /** The list read for the current filter. */
  list: QueryViewState;
  onRetry?: () => void;
  items: readonly LaunchApprovalItem[];
  /** The selected request's `applicationId`. */
  selectedId?: string | undefined;
  onSelect: (applicationId: string) => void;
  /**
   * The decision for the selected request. The form is shown while the request waits for review; once the
   * decision is recorded the command's outcome stays shown, also when the request has left the filtered list.
   * Reset it when the selection changes.
   */
  decision?: AdministrationFormState<LaunchApprovalDecisionDraft> | undefined;
  /** What the selected site recorded in its documents, for the administrator to read before deciding. */
  documents?: ReactNode;
  /** Ends the selected site's approval. Give it only while that approval is in force. */
  withdrawal?: AdministrationFormState<LaunchApprovalWithdrawalDraft> | undefined;
};

const filterOptions: readonly { value: LaunchApprovalsFilter; label: string }[] = [
  { value: "pending", label: "Waiting" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Not approved" },
  { value: "all", label: "All" },
];

const emptyQueue: Record<LaunchApprovalsFilter, { title: string; description: string }> = {
  pending: { title: "No requests waiting", description: "When a site asks for approval, it appears here." },
  approved: { title: "No approved sites", description: "Sites you approve appear here." },
  declined: { title: "No declined requests", description: "Requests you decline appear here." },
  all: { title: "No launch requests yet", description: "When a site asks for approval, it appears here." },
};

const isFilter = (value: string): value is LaunchApprovalsFilter =>
  filterOptions.some((option) => option.value === value);

/**
 * Platform administrators review site launch requests: a queue filtered by where each request stands, the
 * selected site with its request and decision history, and approving or declining a request with a note the
 * site's leaders see.
 */
export function LaunchApprovalsPage({
  frameId,
  available,
  filter,
  onFilterChange,
  list,
  onRetry,
  items,
  selectedId,
  onSelect,
  decision,
  documents,
  withdrawal,
}: LaunchApprovalsPageProps) {
  const titleId = useId();
  const settings = useCoreBrentwood();
  const [mobileMode, setMobileMode] = useState<"list" | "detail">("list");
  const queueRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  if (!available)
    return (
      <PageFrame id={frameId}>
        <EmptyState title="Platform administration unavailable" kind="records" />
      </PageFrame>
    );
  const selected = items.find((item) => item.applicationId === selectedId);
  const empty = emptyQueue[filter];
  const listState: QueryViewState = list.kind === "ready" && items.length === 0 ? { ...list, isEmpty: true } : list;
  const requested = (item: LaunchApprovalItem) =>
    item.requestedAt
      ? "Requested " + (formatTimestamp(item.requestedAt, settings.timeZone, settings.locale) ?? item.requestedAt)
      : undefined;

  const queueCommands = [decision?.command, withdrawal?.command].filter(
    (command) => command?.kind === "accepted" || command?.kind === "failed",
  );
  let detail: ReactNode;
  if (!selected) {
    detail = (
      <Stack>
        <EmptyState
          title="Select a request"
          description="Choose a site from the list to review its request."
          kind="records"
        />
      </Stack>
    );
  } else {
    detail = (
      <Panel title={selected.siteName} description={selected.organizationName}>
        <Stack>
          <Button
            variant="ghost"
            className="self-start md:hidden"
            onClick={() => {
              setMobileMode("list");
              requestAnimationFrame(() =>
                queueRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus(),
              );
            }}
          >
            Back to requests
          </Button>
          <div
            ref={detailRef}
            tabIndex={-1}
            role="group"
            aria-label={"Selected request: " + selected.siteName}
            className="min-w-0"
          >
            <Stack>
              <Inline>
                <StatusBadge tone={stateBadge[selected.state].tone}>{stateBadge[selected.state].label}</StatusBadge>
              </Inline>
              <RecordFacts
                label="Site"
                columns={2}
                items={[
                  { id: "organization", label: "Organization", value: selected.organizationName },
                  { id: "kind", label: "Delivery", value: selected.siteKind },
                  { id: "timezone", label: "Time zone", value: selected.timezone },
                  ...requestFacts(selected),
                ]}
              />
              {selected.state === "approved" || selected.state === "expired" ? (
                <RecordFacts
                  label="Approval"
                  columns={2}
                  items={[...decisionFacts(selected, "Approved"), ...authorizationFacts(selected.authorization)]}
                />
              ) : null}
              {selected.state === "declined" || selected.state === "withdrawn" ? (
                <RecordFacts
                  label="Decision"
                  columns={2}
                  items={decisionFacts(selected, selected.state === "declined" ? "Declined" : "Withdrawn")}
                />
              ) : null}
              {selected.note && selected.state !== "pending" ? (
                <Notice tone={selected.state === "declined" || selected.state === "withdrawn" ? "attention" : "info"}>
                  <Stack gap="compact">
                    <Typography weight="strong">Note to the site's leaders</Typography>
                    <Typography className="whitespace-pre-wrap">{selected.note}</Typography>
                  </Stack>
                </Notice>
              ) : null}
              {selected.state === "expired" ? (
                <Typography as="p" tone="muted">
                  This approval is no longer in force. The site's leaders can ask again.
                </Typography>
              ) : null}
              {documents}
              {selected.state === "pending" && decision ? (
                <DecisionForm key={selected.applicationId} siteName={selected.siteName} state={decision} />
              ) : decision ? (
                <PageCommandNotice state={decision.command} />
              ) : null}
              {withdrawal ? (
                <WithdrawalForm key={selected.applicationId} siteName={selected.siteName} state={withdrawal} />
              ) : null}
            </Stack>
          </div>
        </Stack>
      </Panel>
    );
  }

  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Launch approvals"
        subtitle="Review the sites asking to launch. An approved site can place Classes."
      />
      <MasterDetailWorkspace
        title="Launch requests"
        description="Approve a site when its details are ready, or decline with a note its leaders will see."
        toolbar={
          <SegmentedControl
            label="Show"
            size="compact"
            options={filterOptions}
            value={filter}
            onValueChange={(value) => {
              if (isFilter(value)) onFilterChange(value);
            }}
          />
        }
        mobileMode={selected ? mobileMode : "list"}
        feedback={
          !selected && queueCommands.length ? (
            <Stack>
              {queueCommands.map((command, index) =>
                command ? <PageCommandNotice key={index} state={command} /> : null,
              )}
            </Stack>
          ) : undefined
        }
        list={
          <QueryState
            state={listState}
            onRetry={onRetry}
            empty={<EmptyState title={empty.title} description={empty.description} kind="records" />}
          >
            <div ref={queueRef}>
              {items.map((item) => (
                <MasterDetailListItem
                  key={item.applicationId}
                  title={item.siteName}
                  description={[item.organizationName, requested(item)].filter(Boolean).join(" · ")}
                  status={<StatusBadge tone={stateBadge[item.state].tone}>{stateBadge[item.state].label}</StatusBadge>}
                  selected={item.applicationId === selectedId}
                  onSelect={() => {
                    onSelect(item.applicationId);
                    setMobileMode("detail");
                    requestAnimationFrame(() => detailRef.current?.focus());
                  }}
                />
              ))}
            </div>
          </QueryState>
        }
        detail={detail}
      />
    </PageFrame>
  );
}

function DecisionForm({
  siteName,
  state,
}: {
  siteName: string;
  state: AdministrationFormState<LaunchApprovalDecisionDraft>;
}) {
  const id = useId();
  const pending = state.command.kind === "pending";
  const { draft, onDraftChange } = state;
  const declining = draft.decision === "denied";
  return (
    <AdministrationCommandForm
      label={"Decision for " + siteName}
      state={state}
      submitLabel={declining ? "Decline request" : draft.decision === "approved" ? "Approve site" : "Record decision"}
      destructive={declining}
      fields={[
        { key: "decision", label: "Decision", id: id + "decision" },
        { key: "validUntil", label: "Last day", id: id + "validUntil" },
        { key: "note", label: "Note to the site's leaders", id: id + "note" },
      ]}
    >
      {(error) => (
        <>
          <Stack gap="compact" className="sm:col-span-2">
            <SegmentedControl
              label="Decision"
              name={id + "decision"}
              options={[
                { value: "approved", label: "Approve" },
                { value: "denied", label: "Decline" },
              ]}
              value={draft.decision}
              disabled={pending}
              onValueChange={(value) =>
                onDraftChange({ ...draft, decision: value === "approved" || value === "denied" ? value : "" })
              }
            />
            {error("decision") ? <Notice tone="danger">{error("decision")}</Notice> : null}
            {draft.decision === "approved" ? (
              <Typography as="p" tone="muted">
                Approving grants the site its operating authorization, so its leaders can place Classes.
              </Typography>
            ) : null}
          </Stack>
          {draft.decision === "approved" && draft.validUntil !== undefined ? (
            <Field
              label="Last day"
              description="Optional. Leave it empty for no end date. The site's leaders are reminded before it ends."
              error={error("validUntil")}
            >
              <Input
                id={id + "validUntil"}
                type="date"
                disabled={pending}
                value={draft.validUntil}
                onChange={(event) => onDraftChange({ ...draft, validUntil: event.target.value })}
              />
            </Field>
          ) : null}
          <Field
            label="Note to the site's leaders"
            className="sm:col-span-2"
            required={declining}
            description={
              declining
                ? "Required when you decline. The site's leaders will see it, so say what to change before they ask again."
                : "Optional. The site's leaders will see it."
            }
            error={error("note")}
          >
            <Textarea
              id={id + "note"}
              rows={4}
              disabled={pending}
              value={draft.note}
              onChange={(event) => onDraftChange({ ...draft, note: event.target.value })}
            />
          </Field>
        </>
      )}
    </AdministrationCommandForm>
  );
}

function WithdrawalForm({
  siteName,
  state,
}: {
  siteName: string;
  state: AdministrationFormState<LaunchApprovalWithdrawalDraft>;
}) {
  const id = useId();
  return (
    <AdministrationCommandForm
      label={"Withdraw approval for " + siteName}
      state={state}
      submitLabel="Withdraw approval"
      destructive
      fields={[{ key: "reason", label: "Reason", id: id + "reason" }]}
    >
      {(error) => (
        <Field
          label="Reason"
          className="sm:col-span-2"
          required
          description="Withdrawing closes the site's web address and stops new programs and Classes. Classes already running continue. The site's leaders will see your reason."
          error={error("reason")}
        >
          <Textarea
            id={id + "reason"}
            rows={3}
            disabled={state.command.kind === "pending"}
            value={state.draft.reason}
            onChange={(event) => state.onDraftChange({ reason: event.target.value })}
          />
        </Field>
      )}
    </AdministrationCommandForm>
  );
}
