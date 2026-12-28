import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { logicalArrowKey } from "../../lib/direction";

/** Ids shared by a tab and the panel it controls. */
export const tabId = (prefix: string, index: number) => prefix + "-tab-" + index;
export const tabPanelId = (prefix: string, index: number) => prefix + "-panel-" + index;

/** Internal tab strip shared by ContentTabs and ProfileLayout; not a public component contract. */
export function TabList({
  tabs,
  active,
  onChange,
  label,
  prefix,
  repeated = false,
  className,
}: {
  tabs: readonly { id: string; label: string; guidanceId?: string }[];
  /** Index of the selected tab. */
  active: number;
  onChange: (id: string) => void;
  label: string;
  /** Connects each tab to its panel through tabId and tabPanelId. */
  prefix: string;
  /** A second strip for the same panels. The first strip keeps the ids that name the panels. */
  repeated?: boolean;
  className?: string;
}) {
  const tabList = useRef<HTMLDivElement>(null);
  // Reveal a selected deep-linked tab without scrolling the containing page or moving focus.
  useEffect(() => {
    const list = tabList.current;
    const tab = list?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[active];
    if (!list || !tab) return;
    function reveal() {
      if (!list || !tab || !list.clientWidth) return;
      const viewport = list.getBoundingClientRect();
      const item = tab.getBoundingClientRect();
      if (item.left < viewport.left) list.scrollBy({ left: item.left - viewport.left, behavior: "instant" });
      else if (item.right > viewport.right) list.scrollBy({ left: item.right - viewport.right, behavior: "instant" });
    }
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(list);
    observer.observe(tab);
    return () => observer.disconnect();
  }, [active]);
  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (logicalArrowKey(event.key, event.currentTarget)) {
      case "ArrowRight":
        next = (index + 1) % tabs.length;
        break;
      case "ArrowLeft":
        next = (index + tabs.length - 1) % tabs.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const list = event.currentTarget.parentElement;
    list?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
    onChange(tabs[next]!.id);
  }
  return (
    <div ref={tabList} role="tablist" aria-label={label} className={cn("flex min-w-0 overflow-x-auto", className)}>
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          id={repeated ? undefined : tabId(prefix, index)}
          type="button"
          role="tab"
          data-guidance-id={repeated ? undefined : tab.guidanceId}
          aria-selected={index === active}
          aria-controls={tabPanelId(prefix, index)}
          tabIndex={index === active ? 0 : -1}
          onClick={() => onChange(tab.id)}
          onKeyDown={(event) => handleKey(event, index)}
          className={cn(
            "min-h-11 shrink-0 border-b-2 px-3 py-[var(--space-compact)] text-sm font-medium v7-focus-boundary",
            index === active
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/** The panels a TabList controls. Hidden panels stay mounted after their first
 * selection. Expensive opt-in panels do not mount until they are selected. */
type PanelTab = { id: string; content: ReactNode; deferUntilSelected?: boolean };

function TabPanel({
  tab,
  selected,
  index,
  prefix,
}: {
  tab: PanelTab;
  selected: boolean;
  index: number;
  prefix: string;
}) {
  const [hasMounted, setHasMounted] = useState(selected || !tab.deferUntilSelected);
  // Adjust state during this component's render only when it first becomes
  // visible (or is changed to eager). Preserve its subtree on later switches.
  if (!hasMounted && (selected || !tab.deferUntilSelected)) setHasMounted(true);
  return (
    <div
      id={tabPanelId(prefix, index)}
      role="tabpanel"
      aria-labelledby={tabId(prefix, index)}
      tabIndex={selected ? 0 : -1}
      hidden={!selected}
      className="min-w-0 v7-focus-unbordered"
    >
      {(hasMounted || selected || !tab.deferUntilSelected) && tab.content}
    </div>
  );
}

export function TabPanels({ tabs, active, prefix }: { tabs: readonly PanelTab[]; active: number; prefix: string }) {
  return (
    <>
      {tabs.map((tab, index) => (
        <TabPanel key={tab.id} tab={tab} index={index} selected={index === active} prefix={prefix} />
      ))}
    </>
  );
}

/** Record pages place the strip in their header and the panels in the page body. */
export function headerTabs({
  prefix,
  tabs,
  selected,
  onChange,
  label,
}: {
  prefix: string;
  tabs: readonly (PanelTab & { label: string; guidanceId?: string })[];
  selected?: string;
  onChange?: (id: string) => void;
  label: string;
}) {
  const active = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === selected),
  );
  if (tabs.length < 2 || !onChange) return { navigation: undefined, panels: tabs[0]?.content };
  return {
    navigation: <TabList tabs={tabs} active={active} onChange={onChange} label={label} prefix={prefix} />,
    panels: <TabPanels tabs={tabs} active={active} prefix={prefix} />,
  };
}
