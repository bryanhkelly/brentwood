import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Stack } from "../ui/layout";
import { NotificationFeed } from "./notification-feed";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { ContentTabs } from "./content-tabs";

export type NotificationsPageProps = {
  feed: ComponentProps<typeof NotificationFeed>;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  pagination?: ReactNode;
  preferences?: ReactNode;
  deliveryHistory?: ReactNode;
};

/** Caller supplies the authorized notification window and permitted commands. */
export function NotificationsPage({
  feed,
  loading,
  error,
  onRetry,
  pagination,
  preferences,
  deliveryHistory,
}: NotificationsPageProps) {
  const titleId = useId();
  const [tab, setTab] = useState("activity");
  const activity = (
    <QueryState loading={loading && "Loading notifications…"} error={error} onRetry={onRetry}>
      <NotificationFeed {...feed} />
      {pagination}
    </QueryState>
  );
  return (
    <PageFrame width="standard" id="main-content" aria-labelledby={titleId}>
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
