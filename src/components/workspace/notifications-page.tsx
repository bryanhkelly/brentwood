import { useId, type ComponentProps, type ReactNode } from "react";
import { Stack } from "../ui/layout";
import { NotificationFeed } from "./notification-feed";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";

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
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        eyebrow="Workspace"
        title="Notifications"
        subtitle="Review updates and find your next action."
        actions={preferences}
      />
      <Stack className="mt-6">
        <QueryState loading={loading && "Loading notifications…"} error={error} onRetry={onRetry}>
          <NotificationFeed {...feed} />
          {pagination}
        </QueryState>
        {deliveryHistory}
      </Stack>
    </PageFrame>
  );
}
