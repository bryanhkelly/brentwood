import { useRef, useState } from "react";
import type { MenuItem } from "../ui/menu";
import type { ProductIconName } from "../ui/product-icon";
import type {
  ManagementAction,
  NotificationFeedControls,
  NotificationFeedProps,
  NotificationItem,
} from "./notification-feed-model";

const categoryIcons = {
  Learning: "program",
  Communications: "communication",
  Schedule: "calendar",
  Community: "people",
  Operations: "assessment",
  Commercial: "billing",
  "Account & security": "security",
  "Product updates": "ai",
} satisfies Record<string, ProductIconName>;

/** Offered only to an owner that lists them in `manageActions`. */
const optInActions: readonly ManagementAction[] = ["snooze-tomorrow", "unmute"];

/** Who or what a row is from: the sender's picture or initials, else the category. */
function NotificationMark({
  item,
  controls,
  linked = false,
}: {
  item: NotificationItem;
  controls: NotificationFeedControls;
  linked?: boolean;
}) {
  const { Avatar, Link, ProductIcon } = controls;
  if (item.sender) {
    const avatar = <Avatar name={item.sender.name} photoSrc={item.sender.photoSrc} />;
    return linked && item.sender.href ? (
      <Link variant="entity" href={item.sender.href} aria-label={item.sender.name}>
        {avatar}
      </Link>
    ) : (
      avatar
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
    >
      <ProductIcon name={item.category ? categoryIcons[item.category] : "notifications"} size="emphasis" />
    </span>
  );
}

/** One row composition for both the tray and history. Only the supplied destination grants navigation. */
function NotificationRow({
  item,
  busy,
  onStatus,
  onNavigate,
  canChangeStatus,
  onManage,
  manageActions,
  now,
  timeZone,
  selected,
  onSelect,
  controls,
}: {
  item: NotificationItem;
  busy: boolean;
  onStatus: (status: NotificationItem["status"]) => void;
  onNavigate?: () => void;
  canChangeStatus?: (item: NotificationItem, next: NotificationItem["status"]) => boolean;
  onManage?: (item: NotificationItem, action: ManagementAction) => void;
  manageActions?: readonly ManagementAction[];
  now?: string;
  timeZone?: string;
  selected?: boolean;
  onSelect?: (checked: boolean) => void;
  controls: NotificationFeedControls;
}) {
  const { cn, Checkbox, Link, Inline, Timestamp, Typography, OverflowMenu, useBrentwood } = controls;
  const { strings } = useBrentwood();
  const unread = item.status === "unread";
  const next = unread ? "read" : "unread";
  const mayChange = !canChangeStatus || canChangeStatus(item, next);
  const menu: MenuItem[] = [];
  if (mayChange) menu.push({ id: next, label: unread ? strings.feed.markRead : strings.feed.markUnread });
  if (item.status !== "dismissed" && (!canChangeStatus || canChangeStatus(item, "dismissed"))) {
    menu.push({ id: "dismissed", label: strings.common.dismiss });
  }
  if (onManage && item.status !== "dismissed") {
    const supports = (action: ManagementAction) => manageActions?.includes(action) ?? !optInActions.includes(action);
    const topic = item.topicName ?? "topic";
    const manage: { id: ManagementAction; label: string }[] = item.snoozedUntil
      ? [{ id: "resume", label: "Show now" }]
      : [
          { id: "snooze", label: "Remind me in 1 hour" },
          { id: "snooze-tomorrow", label: "Remind me tomorrow" },
        ];
    if (item.topic) {
      manage.push(
        item.topicState === "followed"
          ? { id: "unfollow", label: "Unfollow topic" }
          : { id: "follow", label: "Follow topic" },
        item.topicState === "muted"
          ? { id: "unmute", label: `Unmute ${topic}` }
          : { id: "mute", label: `Mute ${topic}` },
      );
    }
    const offered = manage.filter((action) => supports(action.id));
    menu.push(...offered.map((action, index) => ({ ...action, separatorBefore: index === 0 })));
  }
  const navigate = () => {
    if (unread && !busy && mayChange) onStatus("read");
    onNavigate?.();
  };
  return (
    <li
      className={cn(
        "flex min-w-0 items-start gap-[var(--space-standard)] p-[var(--space-standard)]",
        unread ? "bg-primary/5" : "bg-card",
      )}
    >
      {onSelect && (
        <Checkbox
          aria-label={"Select: " + item.title}
          checked={selected ?? false}
          onChange={(event) => onSelect(event.target.checked)}
        />
      )}
      <NotificationMark item={item} controls={controls} linked />
      <div className="min-w-0 flex-1">
        {item.context && (
          <Typography as="p" variant="caption" tone="muted" className="mb-0.5">
            {item.contextHref ? (
              <Link variant="entity" href={item.contextHref}>
                {item.context}
              </Link>
            ) : (
              item.context
            )}
          </Typography>
        )}
        <Typography as="h2" weight={unread ? "strong" : "medium"}>
          {item.href ? (
            <Link href={item.href} variant="entity" onClick={navigate}>
              {item.title}
            </Link>
          ) : (
            item.title
          )}
          {unread && <span className="sr-only"> · {strings.feed.unread}</span>}
        </Typography>
        <Typography as="p" tone="muted" className="mt-0.5 whitespace-pre-wrap">
          {item.body}
        </Typography>
        <Inline gap="compact" className="mt-1">
          <Timestamp
            value={item.occurredAt}
            relativeTo={now}
            timeZone={timeZone}
            className="text-xs text-muted-foreground"
          />
          {item.status === "dismissed" && (
            <Typography as="span" variant="caption" tone="muted">
              Dismissed
            </Typography>
          )}
          {item.snoozedUntil && (
            <Typography as="span" variant="caption" tone="muted">
              Snoozed until <Timestamp value={item.snoozedUntil} timeZone={timeZone} />
            </Typography>
          )}
          {item.topicState === "followed" && (
            <Typography as="span" variant="caption" tone="muted">
              Following
            </Typography>
          )}
          {item.topicState === "muted" && (
            <Typography as="span" variant="caption" tone="muted">
              Muted
            </Typography>
          )}
          {item.priority === "action-required" && (
            <Typography as="span" variant="caption">
              Action required
            </Typography>
          )}
        </Inline>
        {item.actionLabel && item.href && (
          <Link href={item.href} onClick={navigate} className="mt-1 inline-block">
            {item.actionLabel}
          </Link>
        )}
      </div>
      {unread && <span aria-hidden="true" className="mt-4 size-2 shrink-0 rounded-full bg-primary" />}
      {menu.length > 0 && (
        <OverflowMenu
          label={"Actions: " + item.title}
          appearance="ghost"
          items={menu}
          disabled={busy}
          onSelect={(id) => {
            if (id === "read" || id === "unread" || id === "dismissed") onStatus(id);
            else onManage?.(item, id as ManagementAction);
          }}
        />
      )}
    </li>
  );
}

/** Controlled activity feed. Recipient, permissions, destinations and mutations are owner-owned. */
export default function NotificationFeedContent({
  items,
  filter,
  onFilterChange,
  busy = false,
  onStatusChange,
  onReadAll,
  canChangeStatus,
  timeZone,
  compact = false,
  limit,
  includeDismissed = false,
  onNavigate,
  onManage,
  manageActions,
  snoozedItems,
  onBulkStatusChange,
  now,
  controls,
}: NotificationFeedProps & { controls: NotificationFeedControls }) {
  const { cn, Button, Inline, Input, Select, SegmentedControl, Typography, EmptyState, useBrentwood } = controls;
  const { strings, locale, timeZone: defaultZone } = useBrentwood();
  const filterGroup = useRef<HTMLDivElement>(null);
  const [requestedView, setView] = useState<"activity" | "archive" | "following" | "snoozed">("activity");
  const mayFollow = Boolean(onManage) && (manageActions?.includes("follow") ?? true);
  const view =
    (requestedView === "snoozed" && (!snoozedItems || compact)) ||
    (requestedView === "archive" && (!includeDismissed || compact)) ||
    (requestedView === "following" && (!mayFollow || compact))
      ? "activity"
      : requestedView;
  const archive = view === "archive";
  const focusFilter = () =>
    filterGroup.current?.querySelector<HTMLInputElement>('input[type="radio"]:checked')?.focus();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [context, setContext] = useState("");
  const [selecting, setSelecting] = useState(false);
  const [selection, setSelection] = useState<string[]>([]);
  const active = items.filter((item) => item.status !== "dismissed" && !item.snoozedUntil);
  const unread = active.filter((item) => item.status === "unread").length;
  const visible = (
    view === "snoozed"
      ? (snoozedItems ?? [])
      : archive
        ? items.filter((item) => item.status === "dismissed" || item.snoozedUntil)
        : active
  )
    .filter(
      (item) =>
        archive ||
        view === "snoozed" ||
        (view === "following" ? item.topicState === "followed" : filter === "all" || item.status === "unread"),
    )
    .filter(
      (item) =>
        compact ||
        ((!category || item.category === category) &&
          (!context || item.context === context) &&
          [item.title, item.body, item.sender?.name, item.context]
            .join(" ")
            .toLocaleLowerCase()
            .includes(query.trim().toLocaleLowerCase())),
    )
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
    .slice(0, limit);
  let dateFormat: Intl.DateTimeFormat;
  try {
    dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: timeZone ?? defaultZone });
  } catch {
    dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
  }
  const day = (value: string) => (Number.isFinite(Date.parse(value)) ? dateFormat.format(new Date(value)) : "Earlier");
  const today = now ? day(now) : "";
  const yesterday =
    now && Number.isFinite(Date.parse(now)) ? day(new Date(Date.parse(now) - 86400000).toISOString()) : "";
  const days = new Map<string, NotificationItem[]>();
  for (const item of visible) {
    const key = day(item.occurredAt);
    const rows = days.get(key) ?? [];
    rows.push(item);
    days.set(key, rows);
  }
  const selectedRows = visible.filter((item) => selection.includes(item.id));
  const bulk = (status: NotificationItem["status"]) => {
    const ids = selectedRows
      .filter((item) => (!canChangeStatus || canChangeStatus(item, status)) && item.status !== status)
      .map((item) => item.id);
    if (ids.length) onBulkStatusChange?.(ids, status);
    setSelection([]);
    focusFilter();
  };
  const renderRow = (item: NotificationItem) => (
    <NotificationRow
      key={item.id}
      controls={controls}
      item={item}
      busy={busy}
      canChangeStatus={canChangeStatus}
      manageActions={manageActions}
      now={now}
      timeZone={timeZone}
      onNavigate={onNavigate}
      selected={selection.includes(item.id)}
      onSelect={
        selecting && !compact
          ? (checked) =>
              setSelection((previous) =>
                checked ? [...new Set([...previous, item.id])] : previous.filter((id) => id !== item.id),
              )
          : undefined
      }
      onStatus={(status) => {
        if (status === "dismissed" || archive || filter === "unread") focusFilter();
        onStatusChange(item.id, status);
      }}
      onManage={
        onManage &&
        ((item, action) => {
          focusFilter();
          onManage(item, action);
        })
      }
    />
  );
  return (
    <section aria-label={strings.feed.feed} className="min-w-0 bg-card">
      <Inline justify="between" className="border-b border-border px-[var(--space-standard)] py-[var(--space-compact)]">
        <div ref={filterGroup} className="min-w-0 max-w-full">
          <SegmentedControl
            label={strings.feed.filter}
            hideLabel
            value={view === "activity" ? filter : view}
            options={[
              { value: "all", label: strings.feed.all },
              { value: "unread", label: strings.feed.unread },
              ...(includeDismissed && !compact ? [{ value: "archive", label: "Archived & snoozed" }] : []),
              ...(snoozedItems && !compact ? [{ value: "snoozed", label: "Snoozed" }] : []),
              ...(mayFollow && !compact ? [{ value: "following", label: "Following" }] : []),
            ]}
            onValueChange={(value) => {
              if (value === "all" || value === "unread") {
                setView("activity");
                onFilterChange(value);
              } else if (value === "archive" || value === "following" || value === "snoozed") {
                setView(value);
              }
            }}
          />
        </div>
        {!compact && onBulkStatusChange && (
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={selecting}
            onClick={() => {
              setSelecting(!selecting);
              setSelection([]);
            }}
          >
            {selecting ? "Done selecting" : "Select notifications"}
          </Button>
        )}
        {onReadAll && (
          <Button
            variant="ghost"
            size="sm"
            disabled={busy || unread === 0}
            onClick={() => {
              focusFilter();
              onReadAll();
            }}
          >
            {strings.feed.markAllRead}
          </Button>
        )}
      </Inline>
      <div className="px-[var(--space-standard)] py-[var(--space-compact)]">
        <Typography as="p" variant="caption" tone="muted" role="status">
          {strings.feed.unreadCount(unread)}
        </Typography>
        {!compact && (
          <Inline className="mt-[var(--space-compact)]">
            <Input
              className="flex-1 basis-48"
              type="search"
              aria-label="Search notifications"
              placeholder="Search notifications"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <Select
              className="w-auto max-w-full"
              aria-label="Notification category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">All categories</option>
              {Object.keys(categoryIcons).map((key) => (
                <option key={key}>{key}</option>
              ))}
            </Select>
            {new Set(items.map((item) => item.context).filter(Boolean)).size > 1 && (
              <Select
                className="w-auto max-w-full"
                aria-label="Notification context"
                value={context}
                onChange={(event) => setContext(event.target.value)}
              >
                <option value="">All contexts</option>
                {[...new Set(items.map((item) => item.context).filter(Boolean))].map((key) => (
                  <option key={key}>{key}</option>
                ))}
              </Select>
            )}
          </Inline>
        )}
      </div>
      {selecting && !compact && (
        <Inline className="border-b border-border px-[var(--space-standard)] py-[var(--space-compact)]">
          <Button variant="ghost" size="sm" onClick={() => setSelection(visible.map((item) => item.id))}>
            Select all shown
          </Button>
          <Typography as="span" variant="caption" role="status">
            {selectedRows.length} selected
          </Typography>
          <Button
            variant="outline"
            size="sm"
            disabled={
              busy ||
              !selectedRows.some(
                (item) => item.status !== "read" && (!canChangeStatus || canChangeStatus(item, "read")),
              )
            }
            onClick={() => bulk("read")}
          >
            Mark selected read
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={
              busy ||
              !selectedRows.some(
                (item) => item.status !== "dismissed" && (!canChangeStatus || canChangeStatus(item, "dismissed")),
              )
            }
            onClick={() => bulk("dismissed")}
          >
            Archive selected
          </Button>
        </Inline>
      )}
      {visible.length ? (
        [...days].map(([key, rows]) => (
          <div key={key}>
            <Typography
              as="p"
              variant="caption"
              weight="strong"
              tone="muted"
              className="border-y border-border bg-muted/30 px-[var(--space-standard)] py-[var(--space-compact)]"
            >
              {key === today ? "Today" : key === yesterday ? "Yesterday" : key}
            </Typography>
            <ul className="divide-y divide-border">
              {rows.map((item, index) => {
                if (!item.groupKey) return renderRow(item);
                const group = rows.filter((row) => row.groupKey === item.groupKey);
                if (group.length < 2) return renderRow(item);
                if (rows.findIndex((row) => row.groupKey === item.groupKey) !== index) return null;
                const groupUnread = group.some((row) => row.status === "unread");
                return (
                  <li key={item.id}>
                    <details className="min-w-0">
                      <summary
                        data-type="body"
                        data-weight={groupUnread ? "strong" : "medium"}
                        className={cn(
                          "v7-type flex cursor-pointer items-center gap-[var(--space-standard)] p-[var(--space-standard)] v7-focus-unbordered",
                          groupUnread && "bg-primary/5",
                        )}
                      >
                        <NotificationMark item={item} controls={controls} />
                        <span className="min-w-0 flex-1">
                          {group.length} related updates · {item.title}
                          {groupUnread && <span className="sr-only"> · {strings.feed.unread}</span>}
                        </span>
                        {groupUnread && <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-primary" />}
                      </summary>
                      <ul className="divide-y divide-border">{group.map(renderRow)}</ul>
                    </details>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      ) : (
        <div className="p-[var(--space-standard)]">
          <EmptyState
            kind={query || category || context || filter === "unread" ? "matches" : "records"}
            title={
              query || category || context
                ? "No matching notifications"
                : archive
                  ? "Nothing archived or snoozed"
                  : view === "snoozed"
                    ? "Nothing snoozed"
                    : view === "following"
                      ? "No followed-topic updates"
                      : filter === "unread"
                        ? strings.feed.noUnread
                        : strings.feed.none
            }
            description={strings.feed.noneHint}
          />
        </div>
      )}
    </section>
  );
}
