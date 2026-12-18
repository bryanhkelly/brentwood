import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Stack } from "../ui/layout";
import { NotificationFeed } from "./notification-feed";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { EmptyState } from "./empty-state";
import { ContentTabs } from "./content-tabs";

export type NotificationsPageProps = PageFrameOptions & {
  feed: ComponentProps<typeof NotificationFeed>;
  state?: QueryViewState;
  /** Caller-owned activation for content that has not been requested yet. */
  actions?: ReactNode;
  onRetry?: () => void;
  pagination?: ReactNode;
  preferences?: ReactNode;
  deliveryHistory?: ReactNode;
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
  frameId = "main-content",
}: NotificationsPageProps) {
  const titleId = useId();
  const [tab, setTab] = useState("activity");
  const activity = (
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
  return (
    <PageFrame id={frameId} width="wide" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Notifications"
        subtitle="Review updates and find your next action."
        actions={preferences}
      />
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
