import { useState, type ComponentProps } from "react";
import { Button } from "../ui/button";
import { DropdownMenu, type MenuItem } from "../ui/menu";
import { Avatar } from "./workspace-panel";
import { Tooltip } from "../ui/tooltip";
import { Popover } from "../ui/popover";
import { Inline } from "../ui/layout";
import { Link } from "../ui/link";
import { NotificationFeed } from "./notification-feed";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";

/** Shared authenticated account flyout. Identity and destinations are supplied by the application. */
export function ProductAccountMenu({
  name,
  detail,
  email,
  photoSrc,
  label,
  items,
  onSelect,
}: {
  name: string;
  detail?: string;
  email?: string;
  photoSrc?: string;
  label: string;
  items: readonly MenuItem[];
  onSelect: (id: string) => void;
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return (
    <DropdownMenu
      label={label}
      triggerLabel={initials ? initials + " — " + label + " for " + name : label + " for " + name}
      appearance="ghost"
      triggerContent={
        <>
          <Avatar name={name} photoSrc={photoSrc} />
          <ProductIcon name="expand" size="compact" className="hidden sm:block" />
        </>
      }
      header={
        <div aria-hidden="true" className="flex min-w-0 items-center gap-[var(--space-standard)]">
          <Avatar name={name} photoSrc={photoSrc} />
          <div className="min-w-0">
            <Typography as="p" weight="strong">
              {name}
            </Typography>
            {detail && (
              <Typography as="p" variant="caption" tone="muted">
                {detail}
              </Typography>
            )}
            {email && (
              <Typography as="p" variant="caption" tone="muted">
                {email}
              </Typography>
            )}
          </div>
        </div>
      }
      items={items}
      onSelect={onSelect}
    />
  );
}

/** Icon-only global navigation action with a visible tooltip and accessible link name. */
export function ProductNotificationLink({
  href,
  label,
  unread = 0,
  feed,
  preferencesHref,
}: {
  href: string;
  label: string;
  unread?: number;
  feed?: Omit<ComponentProps<typeof NotificationFeed>, "filter" | "onFilterChange">;
  preferencesHref?: string;
}) {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [trayOpen, setTrayOpen] = useState(false);
  const name = unread > 0 ? `${label}, ${unread} unread` : label;
  const bell = (
    <>
      <ProductIcon name="notifications" size="emphasis" />
      {unread > 0 && (
        <span aria-hidden="true" className="absolute end-1 top-1 size-2 rounded-full bg-primary ring-2 ring-card" />
      )}
    </>
  );
  if (feed) {
    return (
      <Popover
        wide
        label="Notifications"
        onOpenChange={setTrayOpen}
        footer={(close) => (
          <Inline justify="between">
            <Link href={href} onClick={close}>
              View all notifications
            </Link>
            {preferencesHref && (
              <Link href={preferencesHref} onClick={close}>
                Preferences
              </Link>
            )}
          </Inline>
        )}
        trigger={(props) => (
          <Button {...props} variant="ghost" size="icon" aria-label={name} className="relative">
            {bell}
          </Button>
        )}
      >
        {(close) =>
          trayOpen && (
            <NotificationFeed
              {...feed}
              filter={filter}
              onFilterChange={setFilter}
              compact
              limit={6}
              includeDismissed={false}
              onNavigate={close}
            />
          )
        }
      </Popover>
    );
  }
  return (
    <Tooltip content={label} describe={false}>
      <Button asChild variant="ghost" size="icon" className="relative">
        <a href={href} aria-label={name}>
          {bell}
        </a>
      </Button>
    </Tooltip>
  );
}
