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
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { Button } from "../ui/button";
import { DropdownMenu, type MenuItem } from "../ui/menu";
import { Avatar } from "./workspace-panel";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Tooltip } from "../ui/tooltip";
import { Modal } from "../ui/modal";
import { Popover } from "../ui/popover";
import { Inline } from "../ui/layout";
import { Link } from "../ui/link";
import { NotificationFeed } from "./notification-feed";
import { cn } from "../../lib/utils";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { Notice } from "./notice";
import { SystemAnnouncementChannel } from "./system-announcement-channel";
import { useBrentwood } from "../ui/provider";
import { HomePresentationContext, type HomePresentation } from "./home-presentation-context";
import { SupplementalPanelContext } from "./supplemental-panel-context";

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
                        if (
                          event.defaultPrevented ||
                          event.button !== 0 ||
                          event.metaKey ||
                          event.ctrlKey ||
                          event.shiftKey ||
                          event.altKey
                        )
                          return;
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

export type ProductContextOption = { id: string; label: string; detail?: string; disabled?: boolean; group?: string };
/** Owner-observed state. Current value changes only after the application confirms the new scope. */
export type ProductContextState =
  { kind: "idle" } | { kind: "pending" } | { kind: "failed"; detail: string } | { kind: "unavailable"; detail: string };

/** Caller-owned choices. This control neither discovers nor grants workspace/account access. */
export function ProductContextSwitcher({
  label,
  kind = "workspace",
  options,
  value,
  onChange,
  disabled = false,
  state = { kind: "idle" },
  recovery,
  searchable = false,
  currentLabel,
}: {
  label: string;
  kind?: "workspace" | "account";
  options: readonly ProductContextOption[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  state?: ProductContextState;
  recovery?: ReactNode;
  searchable?: boolean;
  currentLabel?: string;
}) {
  const { strings } = useBrentwood();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const dialogId = useId(),
    titleId = useId();
  const selected = options.find((option) => option.id === value);
  const matching = options.filter(
    (option) =>
      !searchable ||
      [option.label, option.detail, option.group]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const groups = Array.from(new Set(matching.map((option) => option.group ?? "")));
  const blocked = state.kind === "pending" || state.kind === "unavailable";
  const statusId = useId();
  return (
    <div className="min-w-0 max-w-full">
      <Button
        variant="ghost"
        disabled={disabled}
        aria-disabled={blocked || undefined}
        aria-describedby={state.kind !== "idle" ? statusId : undefined}
        aria-busy={state.kind === "pending" || undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        onClick={() => {
          if (!blocked) {
            setQuery("");
            setOpen(true);
          }
        }}
        className="max-w-full justify-start gap-[var(--space-compact)] px-[var(--space-compact)] text-start"
      >
        <span
          className="hidden size-8 shrink-0 items-center justify-center border border-border bg-muted text-foreground sm:flex"
          aria-hidden="true"
        >
          <ProductIcon name={kind === "workspace" ? "organization" : "people"} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="sr-only">{label}: </span>
          <Typography weight="strong" tone="inherit" className="block truncate">
            {selected?.label ?? currentLabel ?? strings.shell.chooseContext}
          </Typography>
          {selected?.detail && (
            <Typography variant="caption" tone="muted" className="block truncate">
              {selected.detail}
            </Typography>
          )}
        </span>
        <ProductIcon name="expand" size="compact" />
      </Button>
      {state.kind !== "idle" && (
        <div id={statusId} className="mt-1 px-[var(--space-compact)] text-xs">
          {state.kind === "pending" ? (
            <p role="status" className="text-muted-foreground">
              {strings.shell.switchingContext}
            </p>
          ) : (
            <Notice tone={state.kind === "failed" ? "danger" : "attention"}>
              <p>{state.detail}</p>
              {recovery}
            </Notice>
          )}
        </div>
      )}
      <Modal id={dialogId} open={open} onClose={() => setOpen(false)} label={label} labelledBy={titleId}>
        <header className="flex items-start justify-between gap-[var(--space-standard)] border-b border-border p-[var(--space-standard)]">
          <Typography id={titleId} as="h2" variant="section">
            {label}
          </Typography>
          <Button
            variant="ghost"
            size="icon"
            aria-label={"Close " + label.toLowerCase()}
            onClick={() => setOpen(false)}
          >
            <X aria-hidden="true" />
          </Button>
        </header>
        <div className="space-y-[var(--space-standard)] p-[var(--space-standard)]">
          {searchable && (
            <Field label={strings.shell.searchContexts}>
              <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
            </Field>
          )}
          {!matching.length && (
            <Typography as="p" role="status" tone="muted" className="p-[var(--space-standard)]">
              {options.length ? strings.shell.noMatchingContexts : strings.shell.noOtherContexts}
            </Typography>
          )}
          {groups.map((group) => (
            <div key={group} className="space-y-1">
              {group && (
                <Typography
                  as="p"
                  variant="caption"
                  weight="strong"
                  tone="muted"
                  className="px-[var(--space-standard)]"
                >
                  {group}
                </Typography>
              )}
              <ul aria-label={group || undefined} className="space-y-1">
                {matching
                  .filter((option) => (option.group ?? "") === group)
                  .map((option) => (
                    <li key={option.id}>
                      <Button
                        variant="ghost"
                        disabled={option.disabled || blocked}
                        aria-pressed={option.id === value}
                        onClick={() => {
                          setOpen(false);
                          if (option.id !== value) onChange(option.id);
                        }}
                        className={cn(
                          "w-full justify-start px-3 py-3 text-start",
                          option.id === value && "bg-selection-surface text-selection",
                        )}
                      >
                        <ProductIcon name={kind === "workspace" ? "organization" : "people"} />
                        <span className="min-w-0 flex-1">
                          <Typography tone="inherit" className="block">
                            {option.label}
                          </Typography>
                          {option.detail && (
                            <Typography variant="caption" tone="muted" className="block">
                              {option.detail}
                            </Typography>
                          )}
                        </span>
                        {option.id === value && (
                          <Typography variant="caption" weight="medium" tone="inherit">
                            {strings.shell.current}
                          </Typography>
                        )}
                      </Button>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          {recovery && state.kind === "idle" && (
            <div className="border-t border-border pt-[var(--space-standard)]">{recovery}</div>
          )}
        </div>
      </Modal>
    </div>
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
            <div data-product-account="" className="min-w-0 max-w-full shrink-0 sm:border-s sm:ps-3">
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
              onClick={(event) => onNavigate?.(item, event)}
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
        <Modal
          id={mobileId}
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          label={strings.shell.productNavigation}
          className="fixed inset-y-0 start-0 end-auto m-0 h-dvh max-h-dvh w-[min(20rem,90vw)] max-w-none p-0"
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-border p-[var(--space-standard)]">
              <ProductWordmark />
              <Button
                variant="ghost"
                size="icon"
                aria-label={strings.shell.closeNavigation}
                onClick={() => setMobileOpen(false)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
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
            {footer && <div className="border-t border-border p-[var(--space-standard)]">{footer}</div>}
          </div>
        </Modal>
      )}
    </div>
  );
}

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
