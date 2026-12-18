import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { NotificationFeed } from "./notification-feed";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { EmptyState } from "./empty-state";
import { ContentTabs } from "./content-tabs";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { Panel } from "./workspace-panel";

/** Cursor paging for the notification window. The caller owns the cursors. */
export type NotificationsPaging = {
  /** Returns to the newest notifications. */
  onFirstPage: () => void;
  onNextPage: () => void;
  hasEarlierPages: boolean;
  hasNextPage: boolean;
  busy?: boolean;
};

export type NotificationsPageProps = PageFrameOptions & {
  feed: ComponentProps<typeof NotificationFeed>;
  state?: QueryViewState;
  /** Caller-owned activation for content that has not been requested yet. */
  actions?: ReactNode;
  onRetry?: () => void;
  pagination?: ReactNode;
  preferences?: ReactNode;
  deliveryHistory?: ReactNode;
  /** Replaces the default subtitle; `null` shows none. */
  subtitle?: ReactNode;
  /** Puts the activity feed in a titled panel, such as "Notifications". */
  feedPanel?: { title: string; description?: string };
  /** Read and dismiss commands issued from the feed. */
  command?: PageCommandState;
  /** First-page and next-page controls, shown under the feed. */
  paging?: NotificationsPaging;
};

/** Caller supplies the authorized notification window and permitted commands. */
export function NotificationsPage({
  feed,
  state = { kind: "ready" },
  actions,
  onRetry,
  pagination,
  preferences,
  deliveryHistory,
  subtitle = "Review updates and find your next action.",
  feedPanel,
  command,
  paging,
  frameId = "main-content",
}: NotificationsPageProps) {
  const titleId = useId();
  const [tab, setTab] = useState("activity");
  const feedState = (
    <QueryState
      state={state}
      actions={actions}
      onRetry={onRetry}
      empty={<EmptyState title="No notifications" description="New updates will appear here." />}
    >
      <NotificationFeed {...feed} />
      {pagination}
    </QueryState>
  );
  const feedContent =
    command || paging ? (
      <Stack>
        {command && <PageCommandNotice state={command} />}
        {feedState}
        {paging && (
          <Inline>
            <Button
              type="button"
              variant="outline"
              disabled={!paging.hasEarlierPages || paging.busy}
              onClick={paging.onFirstPage}
            >
              First page
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!paging.hasNextPage || paging.busy}
              onClick={paging.onNextPage}
            >
              Next page
            </Button>
          </Inline>
        )}
      </Stack>
    ) : (
      feedState
    );
  const activity = feedPanel ? (
    <Panel title={feedPanel.title} description={feedPanel.description}>
      {feedContent}
    </Panel>
  ) : (
    feedContent
  );
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader titleId={titleId} title="Notifications" subtitle={subtitle} actions={preferences} />
      <Stack className="mt-6">
        {deliveryHistory ? (
          <ContentTabs
            label="Notification views"
            selected={tab}
            onChange={setTab}
            tabs={[
              { id: "activity", label: "Activity", content: activity },
              { id: "delivery", label: "Delivery history", content: deliveryHistory },
            ]}
          />
        ) : (
          activity
        )}
      </Stack>
    </PageFrame>
  );
}
