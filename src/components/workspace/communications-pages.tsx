import { useId, useRef, useEffect, type ReactNode, type ComponentProps } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Toolbar } from "../ui/toolbar";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import {
  ConversationThread,
  MessageComposer,
  AnnouncementFields,
  type ConversationMessage,
} from "./communication-fields";
import { DirectoryTable, type DirectoryRowAction } from "./directory-table";
import { EmptyState } from "./empty-state";
import { MasterDetailListItem, MasterDetailWorkspace } from "./master-detail-workspace";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { RecordFacts, type RecordFact } from "./record-layout";
import { Avatar, Panel, StatusBadge, type StatusTone } from "./workspace-panel";

type Status = { label: string; tone: StatusTone };
type WindowState<T> =
  | { kind: "ready"; value: T; partial?: string }
  | { kind: "loading" }
  | { kind: "restricted" | "error"; message: string };
type ThreadRow = {
  id: string;
  title: string;
  context: string;
  preview?: string;
  subject?: string;
  photoSrc?: string;
  time?: string;
  unread?: string;
  status?: Status;
};
type ThreadDetail = {
  id: string;
  title: string;
  context: string;
  participant?: { name: string; photoSrc?: string };
  subject?: string;
  status?: Status;
  facts?: readonly RecordFact[];
  messages: readonly ConversationMessage[];
  actions?: ReactNode;
  composer?: ComponentProps<typeof MessageComposer>;
  messageControls?: ReactNode;
};

export type CommunicationsPageProps = {
  mode: "messages" | "discussions";
  context: string;
  threads: WindowState<readonly ThreadRow[]>;
  detail: WindowState<ThreadDetail> | { kind: "none" };
  selected: string;
  mobileMode: "list" | "detail";
  onSelect: (id: string) => void;
  onBack: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  filters?: ReactNode;
  actions?: ReactNode;
  navigation?: readonly { id: string; label: string; count?: string }[];
  activeView?: string;
  onViewChange?: (id: string) => void;
  onCompose?: () => void;
  onRefresh?: () => void;
  listToolbar?: ReactNode;
  pagination?: ReactNode;
  onRetryThreads?: () => void;
  onRetryDetail?: () => void;
  detailPagination?: ReactNode;
  onRetryDelivery?: (id: string) => void;
  attachmentActions?: ComponentProps<typeof ConversationThread>["attachmentActions"];
};

/** The route owns authorization, selections, per-thread drafts, ordering and persistence.
 * Unavailable list/detail state never renders stale conversation content. */
export function CommunicationsPage(props: CommunicationsPageProps) {
  const titleId = useId();
  const title = props.mode === "messages" ? "Messages" : "Class discussions";
  const queue = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusIntent = useRef<"list" | "detail" | null>(null);
  const detail =
    props.detail.kind === "ready" && props.detail.value.id === props.selected ? props.detail.value : undefined;
  useEffect(() => {
    if (focusIntent.current === "detail" && detail) {
      heading.current?.focus();
      focusIntent.current = null;
    } else if (focusIntent.current === "list") {
      queue.current?.querySelector<HTMLElement>('button[aria-pressed="true"]')?.focus();
      focusIntent.current = null;
    }
  }, [props.selected, props.mobileMode, detail]);
  const ready = props.threads.kind === "ready";
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      <PageHeader
        title={title}
        titleId={titleId}
        eyebrow="Communications"
        subtitle={props.context}
        actions={ready ? props.actions : undefined}
      />
      <Stack gap="relaxed" className="mt-6">
        {props.threads.kind === "restricted" ? (
          <Notice tone="attention">{props.threads.message}</Notice>
        ) : (
          <QueryState
            loading={props.threads.kind === "loading" && "Loading conversations…"}
            error={props.threads.kind === "error" ? props.threads.message : undefined}
            onRetry={props.onRetryThreads}
          >
            {props.threads.kind === "ready" && (
              <>
                {props.threads.partial && <Notice tone="attention">{props.threads.partial}</Notice>}
                <Inline align="end" justify="between">
                  <div className="min-w-0 flex-1">
                    <Field label="Search conversations">
                      <Input
                        type="search"
                        value={props.query}
                        onChange={(event) => props.onQueryChange(event.target.value)}
                      />
                    </Field>
                  </div>
                  {props.filters}
                </Inline>
                <MasterDetailWorkspace
                  title={props.mode === "messages" ? "Conversations" : "Discussion topics"}
                  mobileMode={props.mobileMode}
                  toolbar={
                    <Toolbar label="Conversation commands">
                      {props.onRefresh && (
                        <Button variant="ghost" size="sm" onClick={props.onRefresh}>
                          Refresh
                        </Button>
                      )}
                      {props.listToolbar}
                    </Toolbar>
                  }
                  navigation={
                    props.navigation?.length || props.onCompose ? (
                      <Stack gap="compact" className="p-3">
                        {props.onCompose && (
                          <Button onClick={props.onCompose}>
                            <ProductIcon name="add" />
                            {props.mode === "messages" ? "New message" : "New discussion"}
                          </Button>
                        )}
                        <Typography variant="caption" tone="muted" className="px-2">
                          VIEWS
                        </Typography>
                        <nav aria-label="Conversation views">
                          <Stack gap="none">
                            {props.navigation?.map((item) => (
                              <Button
                                key={item.id}
                                variant={props.activeView === item.id ? "outline-selected" : "ghost"}
                                className="justify-between text-start"
                                aria-pressed={props.activeView === item.id}
                                disabled={!props.onViewChange}
                                onClick={() => props.onViewChange?.(item.id)}
                              >
                                <span>{item.label}</span>
                                {item.count && <Typography variant="caption">{item.count}</Typography>}
                              </Button>
                            ))}
                          </Stack>
                        </nav>
                      </Stack>
                    ) : undefined
                  }
                  list={
                    <div ref={queue} className="min-w-0">
                      <Inline justify="between" className="border-b border-border px-4 py-3">
                        <Typography variant="subheading">
                          {props.navigation?.find((item) => item.id === props.activeView)?.label ?? "All conversations"}
                        </Typography>
                        <Typography variant="caption" tone="muted">
                          {props.threads.value.length} shown
                        </Typography>
                      </Inline>
                      {props.threads.value.length ? (
                        <ul>
                          {props.threads.value.map((row) => (
                            <li key={row.id}>
                              <MasterDetailListItem
                                title={row.title}
                                leading={
                                  <Avatar
                                    name={row.title}
                                    photoSrc={row.photoSrc}
                                    shape={props.mode === "discussions" ? "square" : "circle"}
                                  />
                                }
                                subject={row.subject ?? row.context}
                                description={row.preview ?? row.context}
                                timestamp={row.time}
                                unread={!!row.unread}
                                selected={row.id === props.selected}
                                status={
                                  row.unread ? (
                                    <StatusBadge tone="info">{row.unread}</StatusBadge>
                                  ) : (
                                    row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>
                                  )
                                }
                                onSelect={() => {
                                  focusIntent.current = "detail";
                                  props.onSelect(row.id);
                                  if (detail?.id === row.id && props.mobileMode === "detail") heading.current?.focus();
                                }}
                              />
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <EmptyState title="No matching conversations" />
                      )}
                      {props.pagination}
                    </div>
                  }
                  detail={
                    <div className="p-4 sm:p-5">
                      <Stack gap="relaxed">
                        <Button
                          variant="outline"
                          className="self-start md:hidden"
                          onClick={() => {
                            focusIntent.current = "list";
                            props.onBack();
                          }}
                        >
                          Back to conversations
                        </Button>
                        {props.detail.kind === "restricted" ? (
                          <Notice tone="attention">{props.detail.message}</Notice>
                        ) : (
                          <QueryState
                            loading={props.detail.kind === "loading" && "Loading conversation…"}
                            error={props.detail.kind === "error" ? props.detail.message : undefined}
                            onRetry={props.onRetryDetail}
                            isEmpty={!detail}
                            empty={<EmptyState title="Select a conversation" />}
                          >
                            {detail && (
                              <>
                                <Stack gap="compact" className="border-b border-border pb-4">
                                  {detail.subject && (
                                    <Typography as="h2" variant="section">
                                      {detail.subject}
                                    </Typography>
                                  )}
                                  <Inline justify="between" align="start">
                                    <Inline wrap={false}>
                                      {detail.participant && (
                                        <Avatar name={detail.participant.name} photoSrc={detail.participant.photoSrc} />
                                      )}
                                      <Stack gap="compact">
                                        <h3 ref={heading} tabIndex={-1}>
                                          <Typography variant="section">{detail.title}</Typography>
                                        </h3>
                                        <Typography variant="caption" tone="muted">
                                          {detail.context}
                                        </Typography>
                                        {detail.status && (
                                          <StatusBadge tone={detail.status.tone}>{detail.status.label}</StatusBadge>
                                        )}
                                      </Stack>
                                    </Inline>
                                    {detail.actions && (
                                      <Toolbar label="Selected conversation actions">{detail.actions}</Toolbar>
                                    )}
                                  </Inline>
                                </Stack>
                                {detail.facts && <RecordFacts items={detail.facts} />}
                                {props.detail.kind === "ready" && props.detail.partial && (
                                  <Notice tone="attention">{props.detail.partial}</Notice>
                                )}
                                {props.detailPagination}
                                <ConversationThread
                                  presentation="reading"
                                  messages={detail.messages}
                                  onRetry={props.onRetryDelivery}
                                  attachmentActions={props.attachmentActions}
                                />
                                {detail.messageControls}
                                {detail.composer && <MessageComposer compact {...detail.composer} />}
                              </>
                            )}
                          </QueryState>
                        )}
                      </Stack>
                    </div>
                  }
                />
              </>
            )}
          </QueryState>
        )}
      </Stack>
    </PageFrame>
  );
}

export type CommunicationComposePageProps = {
  kind: "private" | "discussion" | "announcement";
  context: string;
  message?: ComponentProps<typeof MessageComposer>;
  announcement?: ComponentProps<typeof AnnouncementFields>;
  actions?: ReactNode;
  notice?: ReactNode;
  review?: ReactNode;
};

/** Recipient selection and command outcomes remain owner-controlled. */
export function CommunicationComposePage(props: CommunicationComposePageProps) {
  const id = useId();
  const title =
    props.kind === "private" ? "New message" : props.kind === "discussion" ? "Start discussion" : "New announcement";
  return (
    <PageFrame width="standard" id="main-content" aria-labelledby={id}>
      <PageHeader title={title} titleId={id} eyebrow="Communications" subtitle={props.context} />
      <Stack gap="relaxed" className="mt-6">
        {props.notice}
        <Panel title="Compose">
          {props.kind === "announcement"
            ? props.announcement && (
                <Stack>
                  <AnnouncementFields {...props.announcement} />
                  {props.actions}
                </Stack>
              )
            : props.message && <MessageComposer {...props.message} />}
        </Panel>
        {props.review}
      </Stack>
    </PageFrame>
  );
}

type QueueRow = {
  id: string;
  title: string;
  context: string;
  author: string;
  date: string;
  status: Status;
  detail?: string;
};
export type CommunicationQueuePageProps = {
  kind: "announcements" | "moderation";
  context: string;
  state: WindowState<readonly QueueRow[]>;
  query: string;
  onQueryChange: (value: string) => void;
  filters?: ReactNode;
  actions?: ReactNode;
  pagination?: ReactNode;
  rowActions?: readonly DirectoryRowAction<QueueRow>[];
  onRetry?: () => void;
  review?: ReactNode;
};

/** Publication, moderation and delivery decisions are independent commands. */
export function CommunicationQueuePage(props: CommunicationQueuePageProps) {
  const id = useId();
  const title = props.kind === "announcements" ? "Announcements" : "Discussion moderation";
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={id}>
      <PageHeader
        title={title}
        titleId={id}
        eyebrow="Communications"
        subtitle={props.context}
        actions={props.state.kind === "ready" ? props.actions : undefined}
      />
      <Stack gap="relaxed" className="mt-6">
        {props.state.kind === "restricted" ? (
          <Notice tone="attention">{props.state.message}</Notice>
        ) : (
          <QueryState
            loading={props.state.kind === "loading" && "Loading records…"}
            error={props.state.kind === "error" ? props.state.message : undefined}
            onRetry={props.onRetry}
          >
            {props.state.kind === "ready" && (
              <>
                <Inline align="end">
                  <Field label="Search records">
                    <Input
                      type="search"
                      value={props.query}
                      onChange={(event) => props.onQueryChange(event.target.value)}
                    />
                  </Field>
                  {props.filters}
                </Inline>
                {props.state.partial && <Notice tone="attention">{props.state.partial}</Notice>}
                <DirectoryTable
                  label={title}
                  caption="Authorized records in this view"
                  rows={props.state.value}
                  rowKey={(row) => row.id}
                  columns={[
                    {
                      id: "title",
                      title: props.kind === "announcements" ? "Announcement" : "Reported post",
                      render: (row) => (
                        <Stack gap="compact">
                          <Typography className="font-semibold">{row.title}</Typography>
                          {row.detail && (
                            <Typography variant="caption" tone="muted">
                              {row.detail}
                            </Typography>
                          )}
                        </Stack>
                      ),
                    },
                    { id: "context", title: "Context", render: (row) => row.context },
                    { id: "author", title: "Author", render: (row) => row.author },
                    { id: "date", title: "Date", render: (row) => row.date },
                    {
                      id: "state",
                      title: "Status",
                      render: (row) => <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>,
                    },
                  ]}
                  rowActions={props.rowActions}
                  rowActionsPresentation="menu"
                  rowActionLabel={(row) => "Actions for " + row.title}
                  pagination={props.pagination}
                />
                {props.review}
              </>
            )}
          </QueryState>
        )}
      </Stack>
    </PageFrame>
  );
}
