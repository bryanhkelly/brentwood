import { Link } from "../ui/link";
import { cn } from "../../lib/utils";
import { useId, useRef, useEffect, useLayoutEffect, type ReactNode, type ComponentProps } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack } from "../ui/layout";
import { Toolbar } from "../ui/toolbar";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { ConversationThread, MessageComposer, type ConversationMessage } from "./communication-fields";
import { EmptyState } from "./empty-state";
import { MasterDetailListItem, MasterDetailWorkspace } from "./master-detail-workspace";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { BackNavigation } from "./page-navigation";
import { QueryState } from "./query-state";
import { RecordAttribution, RecordFacts, type RecordFact } from "./record-layout";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";
import { queryProps, type ValueState } from "./window-state";

type Status = { label: string; tone: StatusTone };
type ThreadRow = {
  id: string;
  title: string;
  context: string;
  preview?: string;
  subject?: string;
  photoSrc?: string;
  kind?: "private" | "class_discussion";
  time?: string;
  unread?: string;
  status?: Status;
};
type ThreadDetail = {
  id: string;
  title: string;
  context: string;
  participant?: { name: string; photoSrc?: string; href?: string };
  contextHref?: string;
  subject?: string;
  status?: Status;
  facts?: readonly RecordFact[];
  messages: readonly ConversationMessage[];
  presentation?: "chat" | "reading";
  actions?: ReactNode;
  composer?: ComponentProps<typeof MessageComposer>;
  messageControls?: ReactNode;
};

export type CommunicationsPageProps = {
  context: string;
  threads: ValueState<readonly ThreadRow[]>;
  detail: ValueState<ThreadDetail> | { kind: "none" };
  selected: string;
  mobileMode: "list" | "detail";
  queueSize?: ComponentProps<typeof MasterDetailWorkspace>["queueSize"];
  onQueueSizeChange?: ComponentProps<typeof MasterDetailWorkspace>["onQueueSizeChange"];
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
  const title = "Messages";
  const queue = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const history = useRef<HTMLElement>(null);
  const historyPositions = useRef(new Map<string, number>());
  const lastSelection = useRef(props.selected);
  const focusIntent = useRef<"list" | "detail" | null>(null);
  const detail =
    props.detail.kind === "ready" && props.detail.value.id === props.selected ? props.detail.value : undefined;
  const detailId = detail?.id;
  useLayoutEffect(() => {
    const element = history.current;
    if (!element || !detailId) return;
    element.scrollTop = historyPositions.current.get(detailId) ?? 0;
  }, [detailId]);
  useEffect(() => {
    if (focusIntent.current === "detail" && detail) {
      heading.current?.focus({ preventScroll: true });
      focusIntent.current = null;
    } else if (focusIntent.current === "list") {
      const rows = queue.current?.querySelectorAll<HTMLElement>("[data-conversation-id]");
      const prior = Array.from(rows ?? []).find((row) => row.dataset.conversationId === lastSelection.current);
      (prior?.querySelector<HTMLElement>("button") ?? queue.current?.querySelector<HTMLElement>("button"))?.focus();
      focusIntent.current = null;
    }
  }, [props.selected, props.mobileMode, detail]);
  const ready = props.threads.kind === "ready";
  const back = (
    <div className="shrink-0 md:hidden">
      <BackNavigation
        label="Back to conversations"
        presentation="icon"
        onBack={() => {
          focusIntent.current = "list";
          lastSelection.current = props.selected;
          props.onBack();
        }}
      />
    </div>
  );
  return (
    <PageFrame width="dashboard" id="main-content" aria-labelledby={titleId}>
      <PageHeader
        title={title}
        titleId={titleId}
        className={cn(ready && props.mobileMode === "detail" && "hidden md:block")}
        actions={
          ready && (
            <Inline>
              {props.actions}
              {props.onCompose && (
                <Button onClick={props.onCompose} aria-label="New message">
                  <ProductIcon name="edit" />
                  <span className="hidden sm:inline">New message</span>
                </Button>
              )}
            </Inline>
          )
        }
      />
      <Stack gap="standard" className="mt-[var(--space-compact)] md:mt-6">
        <QueryState {...queryProps(props.threads, "Loading conversations…")} onRetry={props.onRetryThreads}>
          {props.threads.kind === "ready" && (
            <>
              {props.threads.partial && <Notice tone="attention">{props.threads.partial}</Notice>}
              <MasterDetailWorkspace
                title="Conversations"
                mobileMode={props.mobileMode}
                queueSize={props.queueSize}
                presentation="conversation"
                list={
                  <div ref={queue} className="min-w-0">
                    <Stack gap="compact" className="border-b border-border p-3">
                      <Field label="Search conversations" visuallyHiddenLabel>
                        <Input
                          type="search"
                          placeholder="Search conversations"
                          value={props.query}
                          onChange={(event) => props.onQueryChange(event.target.value)}
                        />
                      </Field>
                      {props.filters}
                      <nav aria-label="Conversation views" className="overflow-x-auto">
                        <div className="flex w-max min-w-full items-center gap-1">
                          {props.navigation?.map((item) => (
                            <Button
                              key={item.id}
                              variant={props.activeView === item.id ? "outline-selected" : "ghost"}
                              size="sm"
                              aria-pressed={props.activeView === item.id}
                              disabled={!props.onViewChange}
                              onClick={() => props.onViewChange?.(item.id)}
                            >
                              <span className="whitespace-nowrap">{item.label}</span>
                              {item.count && <Typography variant="caption">{item.count}</Typography>}
                            </Button>
                          ))}
                        </div>
                      </nav>
                      {(props.onRefresh || props.listToolbar) && (
                        <Toolbar label="Conversation commands">
                          {props.onRefresh && (
                            <Button variant="ghost" size="sm" onClick={props.onRefresh}>
                              Refresh
                            </Button>
                          )}
                          {props.listToolbar}
                        </Toolbar>
                      )}
                    </Stack>
                    {props.threads.value.length ? (
                      <ul>
                        {props.threads.value.map((row) => (
                          <li key={row.id} data-conversation-id={row.id}>
                            <MasterDetailListItem
                              title={row.title}
                              leading={
                                row.kind === "class_discussion" ? (
                                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
                                    <ProductIcon name="communication" />
                                  </span>
                                ) : (
                                  <Avatar name={row.title} photoSrc={row.photoSrc} />
                                )
                              }
                              subject={
                                row.subject && row.subject !== row.title && row.subject !== row.context
                                  ? [row.subject, row.context].filter(Boolean).join(" · ")
                                  : row.context !== row.title
                                    ? row.context
                                    : undefined
                              }
                              description={row.preview}
                              timestamp={row.time}
                              unread={!!row.unread}
                              selected={row.id === props.selected}
                              status={
                                row.unread ? (
                                  <span className="inline-flex items-center gap-[var(--space-compact)]">
                                    <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
                                    <span className="sr-only">{row.unread}</span>
                                  </span>
                                ) : (
                                  row.status && <StatusBadge tone={row.status.tone}>{row.status.label}</StatusBadge>
                                )
                              }
                              onSelect={() => {
                                focusIntent.current = "detail";
                                lastSelection.current = row.id;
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
                  <div className="flex h-full min-h-0 min-w-0 flex-col p-3 sm:p-5">
                    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-[var(--space-compact)]">
                      {!detail && back}
                      <QueryState
                        {...queryProps(props.detail, "Loading conversation…")}
                        onRetry={props.onRetryDetail}
                        isEmpty={!detail}
                        empty={<EmptyState title="Select a conversation" />}
                      >
                        {detail && (
                          <>
                            <div className="shrink-0 border-b border-border pb-[var(--space-compact)]">
                              <Inline wrap={false} align="center">
                                {back}
                                {detail.participant && (
                                  <Avatar name={detail.participant.name} photoSrc={detail.participant.photoSrc} />
                                )}
                                <Stack gap="none" className="min-w-0 flex-1">
                                  <h2 ref={heading} tabIndex={-1} data-type="subheading" className="v7-type">
                                    {detail.participant?.href ? (
                                      <Link variant="entity" href={detail.participant.href}>
                                        {detail.title}
                                      </Link>
                                    ) : (
                                      detail.title
                                    )}
                                  </h2>
                                  <Typography variant="caption" tone="muted">
                                    <RecordAttribution name={detail.context} href={detail.contextHref} />
                                  </Typography>
                                  {detail.status && (
                                    <StatusBadge tone={detail.status.tone}>{detail.status.label}</StatusBadge>
                                  )}
                                </Stack>
                              </Inline>
                            </div>
                            <section
                              ref={history}
                              data-conversation-history={detail.id}
                              onScroll={() => historyPositions.current.set(detail.id, history.current?.scrollTop ?? 0)}
                              aria-label="Conversation content"
                              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- independently scrollable history
                              tabIndex={0}
                              className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain py-[var(--space-compact)] v7-focus-boundary"
                            >
                              {detail.subject && detail.subject !== detail.title && (
                                <Typography as="h3" variant="subheading">
                                  {detail.subject}
                                </Typography>
                              )}
                              {(detail.actions || !!detail.facts?.length) && (
                                <details className="min-w-0 text-sm">
                                  <summary className="min-h-11 cursor-pointer py-3 text-muted-foreground">
                                    Conversation details and actions
                                  </summary>
                                  <Stack gap="standard">
                                    {detail.actions && (
                                      <Toolbar label="Selected conversation actions">{detail.actions}</Toolbar>
                                    )}
                                    {!!detail.facts?.length && <RecordFacts items={detail.facts} />}
                                  </Stack>
                                </details>
                              )}
                              {props.detail.kind === "ready" && props.detail.partial && (
                                <Notice tone="attention">{props.detail.partial}</Notice>
                              )}
                              {props.detailPagination}
                              <ConversationThread
                                presentation={detail.presentation ?? "reading"}
                                messages={detail.messages}
                                onRetry={props.onRetryDelivery}
                                attachmentActions={props.attachmentActions}
                              />
                              {detail.messageControls}
                            </section>
                            {detail.composer && (
                              <div className="shrink-0 border-t border-border bg-card pt-[var(--space-compact)]">
                                <MessageComposer compact {...detail.composer} />
                              </div>
                            )}
                          </>
                        )}
                      </QueryState>
                    </div>
                  </div>
                }
              />
            </>
          )}
        </QueryState>
      </Stack>
    </PageFrame>
  );
}
