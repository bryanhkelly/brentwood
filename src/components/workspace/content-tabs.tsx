import { useId, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { RailLayout } from "./rail-layout";
import { TabList, tabId, tabPanelId } from "./tab-list";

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
  const activeIndex = tabs.findIndex((tab) => tab.id === selected);
  const active = activeIndex < 0 ? 0 : activeIndex;
  return (
    <div className="min-w-0">
      <div
        className={cn(
          (leading || trailing) &&
            "flex flex-wrap items-center justify-between gap-x-4 gap-y-[var(--space-compact)] border-b border-border",
        )}
      >
        {leading}
        <TabList
          tabs={tabs}
          active={active}
          onChange={onChange}
          label={label}
          prefix={prefix}
          className={cn(!(leading || trailing) && "border-b border-border")}
        />
        {trailing}
      </div>
      <PanelArea sidebar={sidebar}>
        <div className="min-w-0">
          {tabs.map((tab, index) => (
            <div
              key={tab.id}
              id={tabPanelId(prefix, index)}
              role="tabpanel"
              aria-labelledby={tabId(prefix, index)}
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
