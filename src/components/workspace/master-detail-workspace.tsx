import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { ProductIcon, type ProductIconName } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { useScopedBrentwood } from "../ui/core-context";
import { navigationStrings, recordsStrings } from "../ui/pattern-strings";
import { IconTile } from "../ui/icon-tile";
import { PaneWidthControl, type WorkspacePaneSize } from "./pane-width-control";

const scopedStrings = { navigation: navigationStrings, records: recordsStrings };

/**
 * Master/detail explorer for triage-heavy queues (admissions, staff, actions).
 * Selection lives in URL/router state owned by the route, not in this shell.
 * Panes sit side by side when the workspace itself has room (a container query); stacked, the caller
 * controls which pane is visible with mobileMode and supplies a return action.
 */
export function MasterDetailWorkspace({
  title,
  description,
  toolbar,
  navigation,
  list,
  detail,
  footer,
  feedback,
  mobileMode = "list",
  queueSize = "standard",
  onQueueSizeChange,
  className,
  presentation = "standard",
  emphasis = "detail",
}: {
  title: string;
  presentation?: "standard" | "conversation";
  /** Which pane takes the remaining width. `queue` is a feed that is read in place, with its detail as a side panel. */
  emphasis?: "detail" | "queue";
  description?: string;
  toolbar?: ReactNode;
  navigation?: ReactNode;
  list: ReactNode;
  /** Omit to give the list the whole workspace until something is opened. */
  detail?: ReactNode;
  /** Keep mobile selected records in the initial viewport; the route controls this using URL state. */
  mobileMode?: "list" | "detail";
  queueSize?: WorkspacePaneSize;
  onQueueSizeChange?: (size: WorkspacePaneSize) => void;
  footer?: ReactNode;
  /** Persistent command feedback when a record leaves the queue. */
  feedback?: ReactNode;
  className?: string;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const detailPane = useRef<HTMLElement>(null);
  const queuePane = useRef<HTMLElement>(null);
  const previousMode = useRef(mobileMode);
  const lastQueueControl = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const before = previousMode.current;
    previousMode.current = mobileMode;
    if (before === mobileMode) return;
    const queue = queuePane.current,
      detail = detailPane.current;
    const active = document.activeElement;
    if (
      mobileMode === "detail" &&
      detail?.getClientRects().length &&
      !queue?.getClientRects().length &&
      (active === document.body || queue?.contains(active))
    ) {
      detail.focus();
    } else if (
      mobileMode === "list" &&
      queue?.getClientRects().length &&
      (active === document.body || detail?.contains(active))
    ) {
      const origin = lastQueueControl.current;
      if (origin?.isConnected && queue.contains(origin) && origin.getClientRects().length) origin.focus();
      else queue.focus();
    }
  }, [mobileMode]);
  useLayoutEffect(() => {
    const pane = detailPane.current;
    if (!pane || presentation !== "conversation" || mobileMode !== "detail") return;
    const shell = pane.closest("[data-product-shell]");
    const queue = pane.parentElement?.querySelector("[data-split-queue]");
    function measure() {
      // Only the stacked detail view sizes itself to the viewport; beside the queue the grid owns height.
      if (!pane || !pane.getClientRects().length) return;
      if (queue?.getClientRects().length) {
        pane.style.removeProperty("--conversation-available-height");
        return;
      }
      const top = Math.max(0, pane.getBoundingClientRect().top - (window.visualViewport?.offsetTop ?? 0));
      const nav = shell?.querySelector("[data-mobile-bottom-navigation]");
      const reserve = nav?.getBoundingClientRect().height ?? 0;
      const viewport = window.visualViewport?.height ?? window.innerHeight;
      pane.style.setProperty("--conversation-available-height", `${Math.max(0, viewport - top - reserve - 2)}px`);
    }
    const observer = new ResizeObserver(measure);
    if (shell) observer.observe(shell);
    observer.observe(document.documentElement);
    if (pane.parentElement) observer.observe(pane.parentElement);
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("scroll", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("scroll", measure);
      pane.style.removeProperty("--conversation-available-height");
    };
  }, [mobileMode, presentation]);
  return (
    <section aria-label={title} className={cn("can-split-pane min-w-0 border border-border bg-card", className)}>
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
            <div className="can-split-pane-size">
              <PaneWidthControl label={strings.navigation.queueWidth} value={queueSize} onChange={onQueueSizeChange} />
            </div>
          )}
        </header>
      )}
      {feedback ? <div className="p-[var(--space-standard)]">{feedback}</div> : null}
      <div
        className="can-split-grid"
        data-split-visible={mobileMode}
        data-split-queue-size={queueSize}
        data-split-presentation={presentation}
        data-split-emphasis={emphasis}
        data-split-detail-absent={detail === undefined ? "" : undefined}
        data-split-navigation-present={navigation ? "" : undefined}
      >
        {navigation && (
          <aside aria-label={strings.navigation.workspaceNavigation} data-split-navigation="">
            {navigation}
          </aside>
        )}
        <section
          ref={queuePane}
          tabIndex={-1}
          aria-label={strings.records.queue}
          data-split-queue=""
          onFocusCapture={(event) => {
            if (event.target instanceof HTMLElement && event.target !== queuePane.current)
              lastQueueControl.current = event.target;
          }}
        >
          {list}
        </section>
        {detail !== undefined && (
          <section ref={detailPane} tabIndex={-1} aria-label={strings.records.selectedDetails} data-split-detail="">
            {detail}
          </section>
        )}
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
  /** A document or resource that opens beside its list: an icon tile, a full title and a forward cue. */
  icon?: ProductIconName;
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
  icon,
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
    icon && "px-[var(--space-compact)] last:border-b-0",
    className,
  );
  const content = icon ? (
    <span className="flex min-w-0 items-center gap-[var(--space-compact)]">
      <IconTile name={icon} />
      <span className="min-w-0 flex-1">
        <span className="block text-primary">
          <Typography weight="strong" tone="inherit">
            {title}
          </Typography>
        </span>
        {description && (
          <Typography variant="caption" tone="muted" className="block">
            {description}
          </Typography>
        )}
      </span>
      <ProductIcon name="forward" />
    </span>
  ) : leading || subject || timestamp || unread ? (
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
