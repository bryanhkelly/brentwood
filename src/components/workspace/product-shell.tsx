import {
  useEffect,
  useCallback,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type Ref,
  type ComponentProps,
  type FocusEvent,
  type MouseEvent,
} from "react";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "../ui/button";
import { Drawer } from "./drawer";
import { cn } from "../../lib/utils";
import { SystemAnnouncementChannel } from "./system-announcement-channel";
import { useBrentwood } from "../ui/full-context";
import { HomePresentationContext, type HomePresentation } from "./home-presentation-context";
import { SupplementalPanelContext } from "./supplemental-panel-context";
import {
  ProductNavigation,
  isProductNavigationActivation,
  type ProductNavigationGroup,
  type ProductNavigationItem,
} from "./product-navigation";

// Keep the existing internal and public module contract stable.
export { ProductNavigation, type ProductNavigationGroup, type ProductNavigationItem } from "./product-navigation";
export {
  ProductContextSwitcher,
  type ProductContextOption,
  type ProductContextState,
} from "./product-context-switcher";
export { ProductAccountMenu, ProductNotificationLink } from "./product-shell-actions";

/** Fixed product wordmark. The compact letter is a typographic shorthand, not a new brand logo. */
function ProductWordmark({ compact = false }: { compact?: boolean }) {
  return compact ? (
    <span
      aria-label="Becomuna"
      className="inline-flex size-8 shrink-0 items-center justify-center bg-ink font-serif text-2xl text-card"
    >
      B
    </span>
  ) : (
    <span className="font-serif text-2xl leading-none text-foreground">Becomuna</span>
  );
}

const compactDesktopQuery = "(min-width: 1024px) and (max-width: 1279px)";
function subscribeCompactDesktop(notify: () => void) {
  const media = window.matchMedia(compactDesktopQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
function compactDesktopSnapshot() {
  return window.matchMedia(compactDesktopQuery).matches;
}

/** Forward React's callback and object ref contracts without mutating a component prop in render. */
function assignSupportPanelRef(ref: Ref<HTMLDivElement> | undefined, node: HTMLDivElement | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

export function ProductShell({
  groups,
  context,
  actions,
  account,
  footer,
  children,
  supportPanelRef,
  supportPanelSize = "standard",
  supportPanelExpanded = false,
  supportPanelOccupied = false,
  onSupportPanelRequest,
  collapsedGroupIds,
  onGroupToggle,
  collapsed,
  automaticCollapse = false,
  onCollapsedChange,
  navigationMode = "workspace",
  homePresentation,
  systemAnnouncements,
  mobileDestinations = [],
  onNavigate,
}: {
  groups: readonly ProductNavigationGroup[];
  context?: ReactNode;
  actions?: ReactNode;
  /** Persistent, caller-owned account context; available on mobile and desktop. */
  account?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  /** Optional supplemental dock; a portaled panel participates in layout, not an overlay. */
  supportPanelRef?: Ref<HTMLDivElement>;
  supportPanelSize?: "compact" | "standard" | "wide";
  /** Expand the supplemental dock without unmounting the originating workspace. */
  supportPanelExpanded?: boolean;
  /** A caller-owned tool (such as Ask) currently occupies the shared dock. */
  supportPanelOccupied?: boolean;
  /** Release the current tool when a contextual workspace requests the dock. */
  onSupportPanelRequest?: () => void;
  collapsedGroupIds?: readonly string[];
  onGroupToggle?: (id: string) => void;
  collapsed?: boolean;
  /** Responsive default when no explicit collapsed state has been supplied. */
  automaticCollapse?: boolean;
  onCollapsedChange?: (value: boolean) => void;
  navigationMode?: "workspace" | "account" | "none";
  homePresentation?: HomePresentation;
  /** Caller-selected primary destinations. Remaining routes stay in the navigation drawer. */
  mobileDestinations?: readonly ProductNavigationItem[];
  /** Authorized active broadcasts, independent of personal notification preferences and unread counts. */
  systemAnnouncements?: ComponentProps<typeof SystemAnnouncementChannel>;
  onNavigate?: (item: ProductNavigationItem, event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const { strings } = useBrentwood();
  const [localCollapsed, setLocalCollapsed] = useState<boolean | undefined>(undefined);
  const [mobileOpen, setMobileOpen] = useState(false);
  const compactDesktop = useSyncExternalStore(subscribeCompactDesktop, compactDesktopSnapshot, () => false);
  const isCollapsed = collapsed ?? localCollapsed ?? (automaticCollapse && compactDesktop);
  const hasNavigation = navigationMode !== "none";
  const showMobileNavigation = navigationMode === "workspace" && mobileDestinations.length > 0;
  const mode = navigationMode === "account" ? "account" : "workspace";
  const navId = useId(),
    mobileId = useId(),
    contentId = useId();
  const [dockTarget, setDockTarget] = useState<HTMLDivElement | null>(null);
  const dockRef = useCallback(
    (node: HTMLDivElement | null) => {
      setDockTarget(node);
      assignSupportPanelRef(supportPanelRef, node);
    },
    [supportPanelRef],
  );
  const contentRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const topbarRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = topbarRef.current,
      shell = shellRef.current;
    if (!header || !shell) return;
    const update = () =>
      shell.style.setProperty("--product-header-height", header.getBoundingClientRect().height + "px");
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  function revealContentFocus(event: FocusEvent<HTMLDivElement>) {
    const target = event.target,
      header = topbarRef.current,
      content = event.currentTarget;
    if (!(target instanceof HTMLElement) || !header) return;
    requestAnimationFrame(() => {
      if (target.ownerDocument.activeElement !== target) return;
      // A profile pins its own bar below the product header, or at the top where that header scrolls away.
      const pinned = content.querySelector("[data-pinned-header]");
      if (pinned?.contains(target)) return;
      if (!pinned && getComputedStyle(header).position !== "sticky") return;
      const obstruction = (pinned ?? header).getBoundingClientRect().bottom;
      const bounds = target.getBoundingClientRect();
      if (bounds.top < obstruction + 4) window.scrollBy({ top: bounds.top - obstruction - 8, behavior: "instant" });
    });
  }
  function toggleCollapsed() {
    if (collapsed === undefined && !(automaticCollapse && onCollapsedChange)) setLocalCollapsed(!isCollapsed);
    onCollapsedChange?.(!isCollapsed);
  }
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const close = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false);
    };
    media.addEventListener("change", close);
    return () => media.removeEventListener("change", close);
  }, []);
  return (
    <div
      ref={shellRef}
      data-product-shell=""
      data-mobile-navigation-active={showMobileNavigation ? "" : undefined}
      className={cn(
        "min-h-dvh bg-background text-foreground lg:grid",
        !hasNavigation
          ? "lg:grid-cols-1"
          : isCollapsed
            ? "lg:grid-cols-[var(--sidebar-collapsed-width)_minmax(0,1fr)]"
            : "lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]",
      )}
    >
      <a
        href={"#" + contentId}
        onClick={(event) => {
          const main = supportPanelExpanded
            ? shellRef.current?.querySelector<HTMLElement>("[data-support-panel-size] main")
            : contentRef.current?.querySelector<HTMLElement>("main");
          if (!main) return; // Retain native link behavior for embedded content.
          event.preventDefault();
          main.focus({ preventScroll: true });
          main.scrollIntoView({ block: "start" });
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:bg-card focus:p-3 focus:outline-2"
      >
        {strings.shell.skipToContent}
      </a>
      {hasNavigation && (
        <aside
          aria-label={strings.shell.sidebar}
          className="hidden border-e border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col"
        >
          <div
            className={cn(
              "flex shrink-0 items-center justify-between gap-[var(--space-compact)] border-b border-border px-3",
              isCollapsed ? "flex-col py-3" : "h-[var(--product-header-height,var(--topbar-height))]",
            )}
          >
            <ProductWordmark compact={isCollapsed} />
            <Button
              variant="ghost"
              size="icon"
              aria-label={isCollapsed ? strings.shell.expandNavigation : strings.shell.collapseNavigation}
              aria-controls={navId}
              aria-expanded={!isCollapsed}
              onClick={toggleCollapsed}
            >
              {isCollapsed ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
            </Button>
          </div>
          <div id={navId} className="flex min-h-0 flex-1 flex-col">
            <ProductNavigation
              groups={groups}
              collapsed={isCollapsed}
              mode={mode}
              collapsedGroupIds={collapsedGroupIds}
              onGroupToggle={onGroupToggle}
              onNavigate={onNavigate}
            />
          </div>
          {footer && !isCollapsed && <div className="border-t border-border p-[var(--space-standard)]">{footer}</div>}
        </aside>
      )}
      <div className="min-w-0">
        <header
          ref={topbarRef}
          aria-label={strings.shell.topBar}
          className={cn(
            "lg:sticky lg:top-0 z-20 flex flex-wrap min-h-[var(--topbar-height)] min-w-0 items-center gap-1 border-b border-border bg-card px-[var(--page-gutter)] py-[var(--space-compact)] sm:gap-[var(--space-compact)]",
            !hasNavigation && "sm:flex-wrap",
          )}
        >
          {!hasNavigation && <ProductWordmark />}
          {hasNavigation && (
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={strings.shell.openNavigation}
              aria-expanded={mobileOpen}
              aria-controls={mobileOpen ? mobileId : undefined}
              onClick={() => setMobileOpen(true)}
            >
              <Menu aria-hidden="true" />
            </Button>
          )}
          <div data-product-context="" className="min-w-0 flex-[1_1_auto] sm:flex-[1_1_12rem]">
            {context ?? (hasNavigation ? <ProductWordmark /> : null)}
          </div>
          {actions && (
            <div
              data-product-actions=""
              className="ms-auto flex min-w-0 max-w-full flex-wrap items-center justify-end gap-1 sm:gap-[var(--space-compact)]"
            >
              {actions}
            </div>
          )}
          {account && (
            <div data-product-account="" className="min-w-0 max-w-full shrink-0 border-border sm:border-s sm:ps-3">
              {account}
            </div>
          )}
        </header>
        {systemAnnouncements && <SystemAnnouncementChannel {...systemAnnouncements} />}
        <div className="flex min-w-0 flex-col xl:flex-row">
          <div
            ref={dockRef}
            data-support-panel-size={supportPanelSize}
            data-support-panel-expanded={supportPanelExpanded ? "" : undefined}
            data-mobile-context-sheet={supportPanelOccupied && !supportPanelExpanded ? "" : undefined}
            className={cn(
              "empty:hidden min-w-0",
              supportPanelExpanded
                ? "w-full flex-1"
                : "border-b border-border bg-card xl:order-2 xl:sticky xl:top-[var(--product-header-height)] xl:max-h-[var(--workspace-available-height)] xl:w-80 xl:shrink-0 xl:self-start xl:overflow-y-auto xl:border-b-0 xl:border-s",
            )}
          />
          <div
            ref={contentRef}
            id={contentId}
            onFocusCapture={revealContentFocus}
            tabIndex={-1}
            hidden={supportPanelExpanded}
            className="min-w-0 flex-1 focus:outline-none"
          >
            <SupplementalPanelContext.Provider
              value={{
                target: dockTarget,
                occupied: supportPanelOccupied || supportPanelExpanded,
                request: () => onSupportPanelRequest?.(),
              }}
            >
              <HomePresentationContext.Provider value={homePresentation}>{children}</HomePresentationContext.Provider>
            </SupplementalPanelContext.Provider>
          </div>
        </div>
      </div>
      {showMobileNavigation && (
        <nav
          data-mobile-bottom-navigation=""
          aria-label="Mobile primary destinations"
          className="fixed inset-x-0 bottom-0 z-30 flex min-h-16 items-stretch border-t border-border bg-card sm:hidden"
        >
          {mobileDestinations.slice(0, 4).map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={item.current ? "page" : undefined}
              onClick={(event) => {
                if (isProductNavigationActivation(event)) onNavigate?.(item, event);
              }}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-[var(--space-compact)] text-center text-xs v7-focus-boundary",
                item.current ? "font-semibold text-primary" : "text-muted-foreground",
              )}
            >
              {item.icon}
              <span className="max-w-full truncate">{item.label}</span>
            </a>
          ))}
          <Button
            variant="ghost"
            size="sm"
            className="h-auto min-w-0 flex-1 flex-col gap-1 rounded-none px-1 py-[var(--space-compact)]"
            aria-expanded={mobileOpen}
            aria-controls={mobileOpen ? mobileId : undefined}
            onClick={() => setMobileOpen(true)}
          >
            <Menu aria-hidden="true" />
            More
          </Button>
        </nav>
      )}
      {hasNavigation && (
        <Drawer
          id={mobileId}
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          title={strings.shell.productNavigation}
          side="start"
          footer={footer}
        >
          <ProductNavigation
            groups={groups}
            mode={mode}
            collapsedGroupIds={collapsedGroupIds}
            onGroupToggle={onGroupToggle}
            onNavigate={(item, event) => {
              setMobileOpen(false);
              onNavigate?.(item, event);
            }}
          />
        </Drawer>
      )}
    </div>
  );
}
