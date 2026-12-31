import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Typography } from "../ui/typography";
import { EmptyState } from "./empty-state";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { PageSection } from "./page-section";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { StatusBadge, type StatusTone } from "./workspace-panel";

/** One thing that waits for the reader. It leaves the list when its own record says it is done. */
export type WorkQueueItem = {
  id: string;
  title: string;
  /** The kind of work, such as "Work to grade". */
  kind: string;
  /** What it is about: a class, a person or an organization the reader may already see. */
  detail?: string;
  /** When it is due, already formatted, such as "Due Fri, Jan 15 · 5:00 PM". */
  due?: string;
  status?: { label: string; tone: StatusTone };
  /** Opens the exact place where it is done. */
  action: { label: string } & ({ href: string; onSelect?: () => void } | { href?: never; onSelect: () => void });
};

/** Work of one urgency, such as "Overdue" or "This week", in the caller's order. */
export type WorkQueueGroup = {
  id: string;
  title: string;
  description?: string;
  /** Every item of this urgency, when it is more than the ones shown. */
  total?: number;
  items: readonly WorkQueueItem[];
};

export type WorkQueuePageProps = PageFrameOptions & {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  /** Totals for the whole queue, not only for the items shown. */
  summary?: readonly { id: string; label: string; value: number; tone?: StatusTone }[];
  /** The kinds of work that are waiting. One kind needs no filter. */
  kinds?: readonly { id: string; label: string; count?: number }[];
  /** The chosen kind; an empty string shows all work. */
  kind?: string;
  onKindChange?: (kind: string) => void;
  /** Caller-owned saved views. */
  savedViews?: ReactNode;
  groups: readonly WorkQueueGroup[];
  /** Use `retained` when some of the work could not be read or the list may be out of date. */
  state: QueryViewState;
  onRetry?: () => void;
  /** Says how much is shown, and loads the rest. */
  more?: { shown: number; total: number; onMore: () => void; loading?: boolean };
  empty?: { title: string; description?: string; actions?: ReactNode };
  /** Caller-owned sections after the queue, such as class gradebooks. */
  related?: ReactNode;
  /** Caller-owned drawers and dialogs. */
  overlays?: ReactNode;
};

/**
 * Everything that waits for one person, whatever their role: the most urgent first, narrowed to one kind of work
 * when they choose, each item opening where it is done. The caller owns urgency, totals and permission.
 */
export function WorkQueuePage({
  title = "Work queue",
  subtitle = "What is waiting for you, in one place.",
  actions,
  summary,
  kinds = [],
  kind = "",
  onKindChange,
  savedViews,
  groups,
  state,
  onRetry,
  more,
  empty,
  related,
  overlays,
  frameId = "main-content",
}: WorkQueuePageProps) {
  const titleId = useId();
  const filled = groups.filter((group) => group.items.length > 0);
  const filterable = !!onKindChange && (kinds.length > 1 || kind !== "");
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader titleId={titleId} title={title} subtitle={subtitle} actions={actions} />
      <Stack gap="relaxed" className="mt-[var(--space-standard)]">
        {!!summary?.length && (
          <Inline role="group" aria-label="What is waiting">
            {summary.map((entry) => (
              <StatusBadge key={entry.id} tone={entry.tone ?? "neutral"}>
                {entry.value} {entry.label}
              </StatusBadge>
            ))}
          </Inline>
        )}
        {(filterable || savedViews) && (
          <Inline align="end" gap="standard">
            {filterable && (
              <Field label="Show">
                <Select value={kind} onChange={(event) => onKindChange(event.target.value)}>
                  <option value="">All work</option>
                  {kinds.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.count === undefined ? entry.label : `${entry.label} (${entry.count})`}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            {savedViews}
          </Inline>
        )}
        <QueryState
          state={state.kind === "ready" ? { ...state, isEmpty: filled.length === 0 } : state}
          onRetry={onRetry}
          empty={
            <EmptyState
              title={empty?.title ?? (kind ? "Nothing of this kind is waiting for you" : "Nothing is waiting for you")}
              description={empty?.description}
              actions={empty?.actions}
            />
          }
        >
          <Stack gap="relaxed">
            {filled.map((group) => (
              <PageSection
                key={group.id}
                title={`${group.title} (${group.total ?? group.items.length})`}
                description={group.description}
                gap="compact"
              >
                <RecordList label={group.title}>
                  {group.items.map((item) => (
                    <WorkQueueRow key={item.id} item={item} />
                  ))}
                </RecordList>
              </PageSection>
            ))}
            {more && (
              <Inline justify="between">
                <Typography as="p" variant="caption" tone="muted" role="status">
                  Showing {more.shown} of {more.total}
                </Typography>
                <Button type="button" variant="secondary" loading={more.loading} onClick={more.onMore}>
                  Show more
                </Button>
              </Inline>
            )}
          </Stack>
        </QueryState>
        {related}
      </Stack>
      {overlays}
    </PageFrame>
  );
}

function WorkQueueRow({ item }: { item: WorkQueueItem }) {
  const { action } = item;
  const label = (
    <>
      {action.label}
      <span className="sr-only">: {item.title}</span>
    </>
  );
  return (
    <RecordRow
      title={item.title}
      headingLevel="h3"
      context={item.kind}
      detail={[item.detail, item.due].filter(Boolean).join(" · ")}
      status={item.status && <StatusBadge tone={item.status.tone}>{item.status.label}</StatusBadge>}
      actions={
        action.href === undefined ? (
          <Button type="button" variant="outline" size="sm" onClick={action.onSelect}>
            {label}
          </Button>
        ) : (
          <Button asChild variant="outline" size="sm">
            <a href={action.href} onClick={action.onSelect}>
              {label}
            </a>
          </Button>
        )
      }
    />
  );
}
