import { useEffect, useId, useRef, type ReactNode, type KeyboardEvent } from "react";
import { cn } from "../../lib/utils";
import { logicalArrowKey } from "../../lib/direction";
import { RailLayout } from "./rail-layout";

export type ContentTab = { id: string; label: string; content: ReactNode; guidanceId?: string };

/** Controlled local content tabs. Selection does not imply navigation or persistence. */
export function ContentTabs({
  tabs,
  selected,
  onChange,
  label,
  leading,
  trailing,
  sidebar,
}: {
  tabs: readonly ContentTab[];
  selected: string;
  onChange: (id: string) => void;
  label: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  sidebar?: ReactNode;
}) {
  const prefix = useId();
  const tabList = useRef<HTMLDivElement>(null);
  const activeIndex = tabs.findIndex((tab) => tab.id === selected);
  const active = activeIndex < 0 ? 0 : activeIndex;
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
    <div className="min-w-0">
      <div
        className={cn(
          (leading || trailing) &&
            "flex flex-wrap items-center justify-between gap-x-4 gap-y-[var(--space-compact)] border-b border-border",
        )}
      >
        {leading}
        <div
          ref={tabList}
          role="tablist"
          aria-label={label}
          className={cn("flex min-w-0 overflow-x-auto", !(leading || trailing) && "border-b border-border")}
        >
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              id={prefix + "-tab-" + index}
              type="button"
              role="tab"
              data-guidance-id={tab.guidanceId}
              aria-selected={index === active}
              aria-controls={prefix + "-panel-" + index}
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
        {trailing}
      </div>
      <PanelArea sidebar={sidebar}>
        <div className="min-w-0">
          {tabs.map((tab, index) => (
            <div
              key={tab.id}
              id={prefix + "-panel-" + index}
              role="tabpanel"
              aria-labelledby={prefix + "-tab-" + index}
              tabIndex={index === active ? 0 : -1}
              hidden={index !== active}
              className={cn("min-w-0 v7-focus-unbordered", !sidebar && "pt-4")}
            >
              {tab.content}
            </div>
          ))}
        </div>
      </PanelArea>
    </div>
  );
}

/** A sidebar leads the panels as a navigation column; without one the panels are unwrapped. */
function PanelArea({ sidebar, children }: { sidebar?: ReactNode; children: ReactNode }) {
  if (!sidebar) return <>{children}</>;
  return (
    <div className="pt-[var(--space-standard)]">
      <RailLayout placement="start" rail={sidebar}>
        {children}
      </RailLayout>
    </div>
  );
}
