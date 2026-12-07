import { useRef, useState } from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Inline } from "../ui/layout";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Checkbox } from "../ui/choice";
import { OverflowMenu, type MenuItem } from "../ui/menu";
import { ProductIcon, type ProductIconName } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { Timestamp } from "../workflow/recorded-time";
import { EmptyState } from "./empty-state";
import { Avatar } from "./workspace-panel";
import { Link } from "../ui/link";
import { useBrentwood } from "../ui/provider";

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

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  occurredAt: string;
  status: "read" | "unread" | "dismissed";
  href?: string;
  category?: keyof typeof categoryIcons;
  context?: string;
  sender?: { name: string; photoSrc?: string };
  topic?: string;
  groupKey?: string;
  priority?: "routine" | "action-required";
  actionLabel?: string;
  snoozedUntil?: string;
  topicState?: "muted" | "followed";
};

type ManagementAction = "snooze" | "resume" | "mute" | "follow" | "unfollow";

/** One row composition for both the tray and history. Only the supplied destination grants navigation. */
function NotificationRow({
  item,
  busy,
  onStatus,
  onNavigate,
  canChangeStatus,
  onManage,
  now,
  timeZone,
  selected,
  onSelect,
}: {
  item: NotificationItem;
  busy: boolean;
  onStatus: (status: NotificationItem["status"]) => void;
  onNavigate?: () => void;
  canChangeStatus?: (item: NotificationItem, next: NotificationItem["status"]) => boolean;
  onManage?: (item: NotificationItem, action: ManagementAction) => void;
  now?: string;
  timeZone?: string;
  selected?: boolean;
  onSelect?: (checked: boolean) => void;
}) {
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
    menu.push({
      id: item.snoozedUntil ? "resume" : "snooze",
      label: item.snoozedUntil ? "Show now" : "Remind me in 1 hour",
      separatorBefore: true,
    });
    if (item.topic) {
      menu.push({
        id: item.topicState === "followed" ? "unfollow" : "follow",
        label: item.topicState === "followed" ? "Unfollow topic" : "Follow topic",
      });
      if (item.topicState !== "muted") menu.push({ id: "mute", label: "Mute topic" });
    }
  }
  const navigate = () => {
    if (unread && !busy && mayChange) onStatus("read");
    onNavigate?.();
  };
  return (
    <li className={cn("flex min-w-0 items-start gap-3 px-3 py-3", unread ? "bg-primary/5" : "bg-card")}>
      {onSelect && (
        <Checkbox
          aria-label={"Select: " + item.title}
          checked={selected ?? false}
          onChange={(event) => onSelect(event.target.checked)}
        />
      )}
      {item.sender ? (
        <Avatar name={item.sender.name} photoSrc={item.sender.photoSrc} />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
        >
          <ProductIcon name={item.category ? categoryIcons[item.category] : "notifications"} size="emphasis" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        {item.context && (
          <p className="mb-0.5 text-xs text-muted-foreground [overflow-wrap:anywhere]">{item.context}</p>
        )}
        <h2 className={cn("text-sm leading-5 [overflow-wrap:anywhere]", unread ? "font-semibold" : "font-medium")}>
          {item.href ? (
            <Link href={item.href} variant="standalone" onClick={navigate}>
              {item.title}
            </Link>
          ) : (
            item.title
          )}
          {unread && <span className="sr-only"> · {strings.feed.unread}</span>}
        </h2>
        <p className="mt-0.5 whitespace-pre-wrap text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]">
          {item.body}
        </p>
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
              Snoozed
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
          <Link href={item.href} onClick={navigate} className="mt-1 inline-block text-sm">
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
export function NotificationFeed({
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
  onBulkStatusChange,
  now,
}: {
  items: readonly NotificationItem[];
  filter: "all" | "unread";
  onFilterChange: (filter: "all" | "unread") => void;
  busy?: boolean;
  onStatusChange: (id: string, status: NotificationItem["status"]) => void;
  onReadAll?: () => void;
  canChangeStatus?: (item: NotificationItem, next: NotificationItem["status"]) => boolean;
  timeZone?: string;
  compact?: boolean;
  limit?: number;
  includeDismissed?: boolean;
  onNavigate?: () => void;
  onManage?: (item: NotificationItem, action: ManagementAction) => void;
  onBulkStatusChange?: (ids: readonly string[], status: NotificationItem["status"]) => void;
  /** Owner-supplied clock keeps relative times and groups stable across rendering. */
  now?: string;
}) {
  const { strings, locale, timeZone: defaultZone } = useBrentwood();
  const firstFilter = useRef<HTMLButtonElement>(null);
  const [view, setView] = useState<"activity" | "archive" | "following">("activity");
  const archive = view === "archive";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [context, setContext] = useState("");
  const [selecting, setSelecting] = useState(false);
  const [selection, setSelection] = useState<string[]>([]);
  const active = items.filter((item) => item.status !== "dismissed" && !item.snoozedUntil);
  const unread = active.filter((item) => item.status === "unread").length;
  const visible = (archive ? items.filter((item) => item.status === "dismissed" || item.snoozedUntil) : active)
    .filter(
      (item) =>
        archive ||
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
    firstFilter.current?.focus();
  };
  const renderRow = (item: NotificationItem) => (
    <NotificationRow
      key={item.id}
      item={item}
      busy={busy}
      canChangeStatus={canChangeStatus}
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
        if (status === "dismissed" || archive || filter === "unread") firstFilter.current?.focus();
        onStatusChange(item.id, status);
      }}
      onManage={
        onManage &&
        ((item, action) => {
          firstFilter.current?.focus();
          onManage(item, action);
        })
      }
    />
  );
  return (
    <section aria-label={strings.feed.feed} className="min-w-0 bg-card">
      <Inline justify="between" className="border-b border-border px-3 py-2">
        <Inline role="group" aria-label={strings.feed.filter} gap="none">
          <Button
            ref={firstFilter}
            size="tab"
            variant={view === "activity" && filter === "all" ? "local-tab-selected" : "local-tab"}
            aria-pressed={view === "activity" && filter === "all"}
            onClick={() => {
              setView("activity");
              onFilterChange("all");
            }}
          >
            {strings.feed.all}
          </Button>
          <Button
            size="tab"
            variant={view === "activity" && filter === "unread" ? "local-tab-selected" : "local-tab"}
            aria-pressed={view === "activity" && filter === "unread"}
            onClick={() => {
              setView("activity");
              onFilterChange("unread");
            }}
          >
            {strings.feed.unread}
          </Button>
          {includeDismissed && !compact && (
            <Button
              size="tab"
              variant={archive ? "local-tab-selected" : "local-tab"}
              aria-pressed={archive}
              onClick={() => setView("archive")}
            >
              Archived & snoozed
            </Button>
          )}
          {onManage && !compact && (
            <Button
              size="tab"
              variant={view === "following" ? "local-tab-selected" : "local-tab"}
              aria-pressed={view === "following"}
              onClick={() => setView("following")}
            >
              Following
            </Button>
          )}
        </Inline>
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
              firstFilter.current?.focus();
              onReadAll();
            }}
          >
            {strings.feed.markAllRead}
          </Button>
        )}
      </Inline>
      <div className="px-3 py-2">
        <Typography as="p" variant="caption" tone="muted" role="status">
          {strings.feed.unreadCount(unread)}
        </Typography>
        {!compact && (
          <Inline className="mt-2">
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
        <Inline className="border-b border-border px-3 py-2">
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
            <p className="border-y border-border bg-muted/30 px-3 py-1.5 text-xs font-semibold text-muted-foreground">
              {key === today ? "Today" : key === yesterday ? "Yesterday" : key}
            </p>
            <ul className="divide-y divide-border">
              {rows.map((item, index) => {
                if (!item.groupKey) return renderRow(item);
                const group = rows.filter((row) => row.groupKey === item.groupKey);
                if (group.length < 2) return renderRow(item);
                if (rows.findIndex((row) => row.groupKey === item.groupKey) !== index) return null;
                return (
                  <li key={item.id}>
                    <details className="min-w-0">
                      <summary className="cursor-pointer px-3 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring">
                        {group.length} related updates · {item.title}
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
        <div className="p-4">
          <EmptyState
            title={
              query || category || context
                ? "No matching notifications"
                : archive
                  ? "Nothing archived or snoozed"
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
