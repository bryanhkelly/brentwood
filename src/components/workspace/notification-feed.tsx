import { Suspense } from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Inline } from "../ui/layout";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { SegmentedControl } from "../ui/segmented-control";
import { Checkbox } from "../ui/choice";
import { OverflowMenu } from "../ui/menu";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { Timestamp } from "../workflow/recorded-time";
import { EmptyState } from "./empty-state";
import { Avatar } from "./workspace-panel";
import { Link } from "../ui/link";
import { formatDate } from "../ui/format-date";
import { useBrentwood } from "../ui/full-context";
import { QueryState } from "./query-state";
import { DeferredFeatureBoundary, useRetryableLazy } from "./deferred-feature-boundary";
import type { NotificationFeedProps } from "./notification-feed-model";

export type { NotificationItem } from "./notification-feed-model";

const loadFeed = () => import("./notification-feed-content");
// Pass canonical controls rather than creating new shared chunks that compress poorly.
const controls = {
  cn,
  Button,
  Inline,
  Input,
  Select,
  SegmentedControl,
  Checkbox,
  OverflowMenu,
  ProductIcon,
  Typography,
  Timestamp,
  EmptyState,
  Avatar,
  Link,
  formatDate,
  useBrentwood,
};

/** Controlled activity feed; presentation is deferred until an owning surface needs it. */
export function NotificationFeed(props: NotificationFeedProps) {
  const { strings } = useBrentwood();
  const [Feed, retry] = useRetryableLazy(loadFeed);
  return (
    <DeferredFeatureBoundary
      onRetry={retry}
      fallback={(reload) => (
        <QueryState state={{ kind: "error", message: strings.common.loadFailed }} onRetry={reload} />
      )}
    >
      <Suspense fallback={<QueryState state={{ kind: "loading", message: strings.loading, skeleton: "list" }} />}>
        <Feed {...props} controls={controls} />
      </Suspense>
    </DeferredFeatureBoundary>
  );
}
