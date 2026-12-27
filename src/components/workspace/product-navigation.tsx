import { useId, type MouseEvent, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Tooltip } from "../ui/tooltip";
import { Typography } from "../ui/typography";
import { ProductIcon } from "../ui/product-icon";
import { useBrentwood } from "../ui/full-context";
import { cn } from "../../lib/utils";

/** Browser-owned modified or canceled links must never be intercepted by a caller's router. */
export function isProductNavigationActivation(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export type ProductNavigationItem = {
  id: string;
  label: string;
  icon: ReactNode;
  href: string;
  current?: boolean;
  guidanceId?: string;
};
export type ProductNavigationGroup = { id: string; label?: string; items: readonly ProductNavigationItem[] };

/** Presentation only. The consuming application supplies authorized destinations and current state. */
export function ProductNavigation({
  groups,
  collapsed = false,
  mode = "workspace",
  collapsedGroupIds,
  onGroupToggle,
  onNavigate,
}: {
  groups: readonly ProductNavigationGroup[];
  collapsed?: boolean;
  mode?: "workspace" | "account";
  collapsedGroupIds?: readonly string[];
  onGroupToggle?: (id: string) => void;
  onNavigate?: (item: ProductNavigationItem, event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const { strings } = useBrentwood();
  const groupId = useId();
  return (
    <nav
      aria-label={strings.shell.primaryNavigation}
      className={cn(
        "min-h-0 flex-1 overflow-y-auto p-[var(--space-standard)]",
        mode === "account" ? "space-y-[var(--space-standard)]" : "space-y-[var(--space-relaxed)]",
      )}
    >
      {groups
        .filter((group) => group.items.length > 0)
        .map((group, index) => {
          const canToggle = !collapsed && !!group.label && !!onGroupToggle;
          const active = group.items.some((item) => item.current);
          const hidden = canToggle && !active && !!collapsedGroupIds?.includes(group.id);
          const listId = groupId + "-" + index;
          return (
            <div key={group.id}>
              {group.label &&
                (canToggle ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mb-1 w-full justify-between text-muted-foreground"
                    aria-expanded={!hidden}
                    aria-controls={listId}
                    disabled={active}
                    onClick={() => onGroupToggle?.(group.id)}
                  >
                    {group.label}
                    <ProductIcon name="expand" className={hidden ? "-rotate-90 rtl:rotate-90" : undefined} />
                  </Button>
                ) : (
                  <Typography
                    as="p"
                    variant="caption"
                    weight="strong"
                    tone="muted"
                    className={cn("mb-[var(--space-compact)] px-[var(--space-standard)]", collapsed && "sr-only")}
                  >
                    {group.label}
                  </Typography>
                ))}
              <ul id={listId} hidden={hidden} className="space-y-1">
                {group.items.map((item) => {
                  const link = (
                    <a
                      href={item.href}
                      data-guidance-id={item.guidanceId}
                      aria-current={item.current ? "page" : undefined}
                      data-type="body"
                      data-weight={item.current ? "strong" : "medium"}
                      onClick={(event) => {
                        if (!isProductNavigationActivation(event)) return;
                        onNavigate?.(item, event);
                      }}
                      className={cn(
                        "v7-type flex min-h-11 items-center gap-[var(--space-standard)] border-s-2 border-transparent px-[var(--space-standard)] py-[var(--space-compact)] v7-focus-boundary",
                        mode === "account" && "min-h-9 gap-[var(--space-compact)] py-1.5",
                        item.current
                          ? "border-sidebar-primary bg-sidebar-accent text-sidebar-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        collapsed && "justify-center px-1",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="flex size-5 shrink-0 items-center justify-center [&_svg]:size-4"
                      >
                        {item.icon}
                      </span>
                      <span className={cn("min-w-0 break-words", collapsed && "sr-only")}>{item.label}</span>
                    </a>
                  );
                  return (
                    <li key={item.id}>
                      {collapsed ? (
                        <Tooltip
                          content={item.label}
                          describe={false}
                          placement="right"
                          className="flex w-full [&>a]:w-full"
                        >
                          {link}
                        </Tooltip>
                      ) : (
                        link
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
    </nav>
  );
}
