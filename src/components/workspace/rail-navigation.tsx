import { useId, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Typography } from "../ui/typography";

export type RailNavigationItem = {
  id: string;
  label: string;
  /** How many records the view holds, when the caller knows it. */
  count?: number;
  /** A link view. Without one the view is a button that calls `onSelect`. */
  href?: string;
  icon?: ReactNode;
};

export type RailNavigationGroup = {
  id: string;
  /** Omit for the leading group of everyday views. */
  title?: string;
  /** A command for the group, such as creating a list. */
  action?: ReactNode;
  items: readonly RailNavigationItem[];
  /** Shown when the group holds no views, such as "No saved lists yet." */
  empty?: ReactNode;
};

export type RailNavigationProps = {
  /** Accessible name of the navigation landmark. */
  label: string;
  groups: readonly RailNavigationGroup[];
  /** The id of the view the page shows; it is marked as current. */
  current?: string;
  onSelect?: (id: string) => void;
};

/**
 * Grouped views for a start rail: everyday views first, then titled groups such as circles,
 * saved lists or tags, each view with an optional count. The current view is marked for
 * assistive technology and with the selection surface. Views are plain labels: groups carry
 * meaning through their titles, not colour.
 */
export function RailNavigation({ label, groups, current, onSelect }: RailNavigationProps) {
  const prefix = useId();
  return (
    <nav aria-label={label} className="min-w-0">
      <div className="flex flex-col gap-[var(--space-standard)]">
        {groups.map((group) => {
          const headingId = prefix + group.id;
          return (
            <section key={group.id} aria-labelledby={group.title ? headingId : undefined} className="min-w-0">
              {(group.title || group.action) && (
                <div className="flex min-h-8 items-center justify-between gap-[var(--space-compact)]">
                  {group.title && (
                    <Typography as="h2" id={headingId} variant="caption" weight="medium" tone="muted">
                      {group.title}
                    </Typography>
                  )}
                  {group.action}
                </div>
              )}
              {group.items.length ? (
                <ul className="flex flex-col">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <RailNavigationLink item={item} current={item.id === current} onSelect={onSelect} />
                    </li>
                  ))}
                </ul>
              ) : (
                group.empty && (
                  <Typography as="p" variant="caption" tone="muted">
                    {group.empty}
                  </Typography>
                )
              )}
            </section>
          );
        })}
      </div>
    </nav>
  );
}

function RailNavigationLink({
  item,
  current,
  onSelect,
}: {
  item: RailNavigationItem;
  current: boolean;
  onSelect?: (id: string) => void;
}) {
  const className = cn(
    "flex min-h-10 w-full min-w-0 items-center gap-[var(--space-compact)] border-s-2 px-[var(--space-compact)] text-start",
    "hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
    current
      ? "border-selection bg-selection-surface text-selection forced-colors:border-[Highlight]"
      : "border-transparent",
  );
  const content = (
    <>
      {item.icon}
      <Typography weight={current ? "medium" : "normal"} tone="inherit" className="min-w-0 flex-1 truncate">
        {item.label}
      </Typography>
      {item.count !== undefined && (
        <Typography variant="caption" tone={current ? "inherit" : "muted"} className="tabular-nums">
          {item.count}
        </Typography>
      )}
    </>
  );
  return item.href ? (
    <a
      href={item.href}
      aria-current={current ? "page" : undefined}
      className={className}
      onClick={onSelect ? () => onSelect(item.id) : undefined}
    >
      {content}
    </a>
  ) : (
    <button
      type="button"
      aria-current={current ? "true" : undefined}
      className={className}
      onClick={() => onSelect?.(item.id)}
    >
      {content}
    </button>
  );
}
