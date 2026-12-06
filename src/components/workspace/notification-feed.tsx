import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { Timestamp } from "../workflow/recorded-time";
import { EmptyState } from "./empty-state";
import { StatusBadge, Panel } from "./workspace-panel";
import { Link } from "../ui/link";
import { useBrentwood } from "../ui/provider";

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  occurredAt: string;
  status: "read" | "unread" | "dismissed";
  href?: string;
};
/** Controlled activity feed; state changes and authorized destinations are owner-owned. */
export function NotificationFeed({
  items,
  filter,
  onFilterChange,
  busy = false,
  onStatusChange,
  onReadAll,
  canChangeStatus,
  timeZone = "UTC",
}: {
  items: readonly NotificationItem[];
  filter: "all" | "unread";
  onFilterChange: (filter: "all" | "unread") => void;
  busy?: boolean;
  onStatusChange: (id: string, status: NotificationItem["status"]) => void;
  onReadAll?: () => void;
  canChangeStatus?: (item: NotificationItem, next: NotificationItem["status"]) => boolean;
  timeZone?: string;
}) {
  const { strings } = useBrentwood();
  const unread = items.filter((item) => item.status === "unread").length;
  const visible = items.filter((item) => item.status !== "dismissed" && (filter === "all" || item.status === "unread"));
  return (
    <Panel
      title={strings.feed.feed}
      description={strings.feed.unreadCount(unread)}
      actions={
        onReadAll && (
          <Button variant="outline" size="sm" disabled={busy || unread === 0} onClick={onReadAll}>
            {strings.feed.markAllRead}
          </Button>
        )
      }
    >
      <Stack>
        <Inline role="group" aria-label={strings.feed.filter}>
          <Button
            variant={filter === "all" ? "outline-selected" : "outline"}
            aria-pressed={filter === "all"}
            onClick={() => onFilterChange("all")}
          >
            {strings.feed.all}
          </Button>
          <Button
            variant={filter === "unread" ? "outline-selected" : "outline"}
            aria-pressed={filter === "unread"}
            onClick={() => onFilterChange("unread")}
          >
            {strings.feed.unread}
          </Button>
        </Inline>
        {visible.length ? (
          <ul className="divide-y divide-border border border-border bg-card">
            {visible.map((item) => (
              <li key={item.id} className="min-w-0 p-4">
                <Stack gap="compact">
                  <Inline justify="between" align="start">
                    <Typography as="h3" variant="subheading" className="min-w-0 [overflow-wrap:anywhere]">
                      {item.href ? <Link href={item.href}>{item.title}</Link> : item.title}
                    </Typography>
                    <StatusBadge tone={item.status === "unread" ? "info" : "neutral"}>
                      {item.status === "unread" ? strings.feed.unread : strings.feed.read}
                    </StatusBadge>
                  </Inline>
                  <Typography as="p" variant="body" className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {item.body}
                  </Typography>
                  <Timestamp value={item.occurredAt} timeZone={timeZone} className="text-xs text-muted-foreground" />
                  <Inline>
                    {(!canChangeStatus || canChangeStatus(item, item.status === "unread" ? "read" : "unread")) && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => onStatusChange(item.id, item.status === "unread" ? "read" : "unread")}
                        aria-label={
                          (item.status === "unread" ? strings.feed.markRead : strings.feed.markUnread) +
                          ": " +
                          item.title
                        }
                      >
                        {item.status === "unread" ? strings.feed.markRead : strings.feed.markUnread}
                      </Button>
                    )}
                    {(!canChangeStatus || canChangeStatus(item, "dismissed")) && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() => onStatusChange(item.id, "dismissed")}
                        aria-label={strings.dismiss(item.title)}
                      >
                        {strings.common.dismiss}
                      </Button>
                    )}
                  </Inline>
                </Stack>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title={filter === "unread" ? strings.feed.noUnread : strings.feed.none}
            description={strings.feed.noneHint}
          />
        )}
      </Stack>
    </Panel>
  );
}
