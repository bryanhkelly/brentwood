import type { formatDate } from "../ui/format-date";
import type { cn } from "../../lib/utils";
import type { Button } from "../ui/button";
import type { Inline } from "../ui/layout";
import type { Input } from "../ui/input";
import type { Select } from "../ui/select";
import type { SegmentedControl } from "../ui/segmented-control";
import type { Checkbox } from "../ui/choice";
import type { OverflowMenu } from "../ui/menu";
import type { ProductIcon } from "../ui/product-icon";
import type { Typography } from "../ui/typography";
import type { Timestamp } from "../workflow/recorded-time";
import type { EmptyState } from "./empty-state";
import type { Avatar } from "./workspace-panel";
import type { Link } from "../ui/link";
import type { useBrentwood } from "../ui/full-context";

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  occurredAt: string;
  status: "read" | "unread" | "dismissed";
  href?: string;
  category?:
    | "Learning"
    | "Communications"
    | "Schedule"
    | "Community"
    | "Operations"
    | "Commercial"
    | "Account & security"
    | "Product updates";
  context?: string;
  contextHref?: string;
  sender?: { name: string; photoSrc?: string; href?: string };
  topic?: string;
  groupKey?: string;
  priority?: "routine" | "action-required";
  actionLabel?: string;
  snoozedUntil?: string;
  topicState?: "muted" | "followed";
  /** What the mute choice names, such as a class; without it the menu says "topic". */
  topicName?: string;
};

export type ManagementAction = "snooze" | "snooze-tomorrow" | "resume" | "mute" | "unmute" | "follow" | "unfollow";

export type NotificationFeedProps = {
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
  /**
   * The management actions the owner supports. Without it the menu offers one-hour snooze,
   * follow and mute; `snooze-tomorrow` and `unmute` appear only when listed.
   */
  manageActions?: readonly ManagementAction[];
  /** Snoozed notifications the owner loads apart from `items`; adds a Snoozed view to the full feed. */
  snoozedItems?: readonly NotificationItem[];
  onBulkStatusChange?: (ids: readonly string[], status: NotificationItem["status"]) => void;
  /** Owner-supplied clock keeps relative times and groups stable across rendering. */
  now?: string;
};

export type NotificationFeedControls = {
  cn: typeof cn;
  Button: typeof Button;
  Inline: typeof Inline;
  Input: typeof Input;
  Select: typeof Select;
  SegmentedControl: typeof SegmentedControl;
  Checkbox: typeof Checkbox;
  OverflowMenu: typeof OverflowMenu;
  ProductIcon: typeof ProductIcon;
  Typography: typeof Typography;
  Timestamp: typeof Timestamp;
  EmptyState: typeof EmptyState;
  Avatar: typeof Avatar;
  Link: typeof Link;
  formatDate: typeof formatDate;
  useBrentwood: typeof useBrentwood;
};
