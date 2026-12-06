import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { RecordedTime } from "../workflow/recorded-time";
import { EmptyState } from "./empty-state";
import { StatusBadge, WorkspacePanel } from "./workspace-panel";
import { Link } from "../ui/link";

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
  timeZone = "UTC",
}: {
  items: readonly NotificationItem[];
  filter: "all" | "unread";
  onFilterChange: (filter: "all" | "unread") => void;
  busy?: boolean;
  onStatusChange: (id: string, status: NotificationItem["status"]) => void;
  onReadAll: () => void;
  timeZone?: string;
}) {
  const unread = items.filter((item) => item.status === "unread").length;
  const visible = items.filter((item) => item.status !== "dismissed" && (filter === "all" || item.status === "unread"));
  return (
    <WorkspacePanel
      title="Activity feed"
      description={unread + " unread " + (unread === 1 ? "update" : "updates")}
      actions={
        <Button variant="outline" size="sm" disabled={busy || unread === 0} onClick={onReadAll}>
          Mark all as read
        </Button>
      }
    >
      <Stack>
        <Inline role="group" aria-label="Notification filter">
          <Button
            variant={filter === "all" ? "outline-selected" : "outline"}
            aria-pressed={filter === "all"}
            onClick={() => onFilterChange("all")}
          >
            All updates
          </Button>
          <Button
            variant={filter === "unread" ? "outline-selected" : "outline"}
            aria-pressed={filter === "unread"}
            onClick={() => onFilterChange("unread")}
          >
            Unread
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
                      {item.status === "unread" ? "Unread" : "Read"}
                    </StatusBadge>
                  </Inline>
                  <Typography as="p" variant="body" className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {item.body}
                  </Typography>
                  <RecordedTime value={item.occurredAt} timeZone={timeZone} className="text-xs text-muted-foreground" />
                  <Inline>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => onStatusChange(item.id, item.status === "unread" ? "read" : "unread")}
                      aria-label={(item.status === "unread" ? "Mark as read" : "Mark unread") + ": " + item.title}
                    >
                      {item.status === "unread" ? "Mark as read" : "Mark unread"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => onStatusChange(item.id, "dismissed")}
                      aria-label={"Dismiss " + item.title}
                    >
                      Dismiss
                    </Button>
                  </Inline>
                </Stack>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title={filter === "unread" ? "No unread updates" : "No notifications"}
            description="New updates will appear here."
          />
        )}
      </Stack>
    </WorkspacePanel>
  );
}
