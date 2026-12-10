import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Typography } from "../ui/typography";
import { useBrentwood } from "../ui/provider";
import { PaneWidthControl, type WorkspacePaneSize } from "./pane-width-control";

/**
 * Master/detail explorer for triage-heavy queues (admissions, staff, actions).
 * Selection lives in URL/router state owned by the route, not in this shell.
 * At narrow widths the caller controls which pane is visible and supplies a return action.
 */
export function MasterDetailWorkspace({
  title,
  description,
  toolbar,
  navigation,
  list,
  detail,
  footer,
  mobileMode = "list",
  queueSize = "standard",
  onQueueSizeChange,
  className,
  presentation = "standard",
}: {
  title: string;
  presentation?: "standard" | "conversation";
  description?: string;
  toolbar?: ReactNode;
  navigation?: ReactNode;
  list: ReactNode;
  detail: ReactNode;
  /** Keep mobile selected records in the initial viewport; the route controls this using URL state. */
  mobileMode?: "list" | "detail";
  queueSize?: WorkspacePaneSize;
  onQueueSizeChange?: (size: WorkspacePaneSize) => void;
  footer?: ReactNode;
  className?: string;
}) {
  const { strings } = useBrentwood();
  const detailPane = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const pane = detailPane.current;
    if (!pane || presentation !== "conversation" || mobileMode !== "detail") return;
    const shell = pane.closest("[data-product-shell]");
    const mobile = window.matchMedia("(max-width: 767px)");
    function measure() {
      if (!pane || !mobile.matches || !pane.getClientRects().length) return;
      const top = pane.getBoundingClientRect().top + window.scrollY;
      const nav = shell?.querySelector("[data-mobile-bottom-navigation]");
      const reserve = nav?.getBoundingClientRect().height ?? 0;
      const viewport = window.visualViewport?.height ?? window.innerHeight;
      pane.style.setProperty("--conversation-available-height", `${Math.max(0, viewport - top - reserve - 2)}px`);
    }
    const observer = new ResizeObserver(measure);
    if (shell) observer.observe(shell);
    observer.observe(document.documentElement);
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    mobile.addEventListener("change", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
      mobile.removeEventListener("change", measure);
      pane.style.removeProperty("--conversation-available-height");
    };
  }, [mobileMode, presentation]);
  return (
    <section aria-label={title} className={cn("min-w-0 border border-border bg-card", className)}>
      {presentation !== "conversation" && (
        <header className="flex flex-wrap items-center justify-between gap-[var(--space-standard)] border-b border-border p-[var(--space-standard)]">
          <div className="min-w-0">
            <Typography as="h2" variant="section">
              {title}
            </Typography>
            {description && (
              <Typography as="p" variant="caption" tone="muted" className="mt-1">
                {description}
              </Typography>
            )}
          </div>
          {toolbar}
          {onQueueSizeChange && (
            <div className="hidden xl:block">
              <PaneWidthControl label="Queue width" value={queueSize} onChange={onQueueSizeChange} />
            </div>
          )}
        </header>
      )}
      <div
        data-master-queue={queueSize}
        data-master-navigation={!!navigation}
        className={cn(
          "grid min-w-0 md:grid-cols-[minmax(14rem,18rem)_minmax(0,1fr)]",
          navigation && "lg:grid-cols-[minmax(10rem,13rem)_minmax(17rem,22rem)_minmax(0,1fr)]",
          presentation === "conversation" && "md:h-[75dvh] md:min-h-0 md:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)]",
        )}
      >
        {navigation && (
          <aside
            aria-label="Workspace navigation"
            className={cn(
              "min-w-0 border-b border-border lg:border-b-0 lg:border-e",
              mobileMode === "detail" ? "hidden lg:block" : "md:col-span-2 lg:col-span-1",
            )}
          >
            {navigation}
          </aside>
        )}
        <section
          aria-label={strings.records.queue}
          className={cn(
            "min-w-0 border-b border-border md:block md:border-b-0 md:border-e",
            mobileMode === "detail" && "hidden",
            presentation === "conversation" && "md:min-h-0 md:overflow-y-auto",
          )}
        >
          {list}
        </section>
        <section
          ref={detailPane}
          aria-label={strings.records.selectedDetails}
          className={cn(
            "min-w-0 md:block",
            mobileMode === "list" && "hidden",
            presentation === "conversation" &&
              "h-[max(12rem,var(--conversation-available-height,60dvh))] md:h-full md:min-h-0 md:overflow-hidden",
          )}
        >
          {detail}
        </section>
      </div>
      {footer && (
        <footer className="border-t border-border p-[var(--space-standard)] text-xs text-muted-foreground">
          {footer}
        </footer>
      )}
    </section>
  );
}

/** Route links and in-place selection have distinct native semantics. */
type ListItemProps = {
  title: string;
  description?: string;
  leading?: ReactNode;
  subject?: string;
  timestamp?: string;
  unread?: boolean;
  status?: ReactNode;
  selected?: boolean;
  className?: string;
} & ({ href: string; onSelect?: never } | { href?: never; onSelect: () => void });

export function MasterDetailListItem({
  title,
  description,
  leading,
  subject,
  timestamp,
  unread,
  status,
  selected = false,
  href,
  onSelect,
  className,
}: ListItemProps) {
  const classes = cn(
    "block w-full min-w-0 border-b border-border border-s-[3px] p-[var(--space-standard)] text-start transition-colors hover:bg-muted/40 v7-focus-boundary",
    selected ? "border-s-primary bg-accent/60" : "border-s-transparent",
    className,
  );
  const content =
    leading || subject || timestamp || unread ? (
      <span className="flex min-w-0 items-start gap-[var(--space-standard)]">
        {leading}
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-[var(--space-compact)]">
            <Typography weight={unread ? "strong" : "medium"} className="min-w-0 truncate">
              {title}
            </Typography>
            {timestamp && (
              <Typography variant="caption" tone="muted" className="shrink-0">
                {timestamp}
              </Typography>
            )}
          </span>
          {subject && (
            <Typography weight={unread ? "strong" : "normal"} className="mt-1 block truncate">
              {subject}
            </Typography>
          )}
          {description && (
            <Typography variant="caption" tone="muted" className="mt-1 block truncate">
              {description}
            </Typography>
          )}
          {status && <span className="mt-1 block">{status}</span>}
        </span>
      </span>
    ) : (
      <>
        <span className="flex flex-wrap items-start justify-between gap-[var(--space-compact)]">
          <Typography weight="strong" className="min-w-0">
            {title}
          </Typography>
          {status}
        </span>
        {description && (
          <Typography variant="caption" tone="muted" className="mt-1 block">
            {description}
          </Typography>
        )}
      </>
    );
  return href !== undefined ? (
    <a href={href} aria-current={selected ? "page" : undefined} className={classes}>
      {content}
    </a>
  ) : (
    <button type="button" aria-pressed={selected} onClick={onSelect} className={classes}>
      {content}
    </button>
  );
}
