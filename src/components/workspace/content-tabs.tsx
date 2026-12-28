import { useId, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { RailLayout } from "./rail-layout";
import { TabList, TabPanels } from "./tab-list";

export type ContentTab = {
  id: string;
  label: string;
  content: ReactNode;
  guidanceId?: string;
  /** Mount this expensive panel on its first selection and retain it thereafter. */
  deferUntilSelected?: boolean;
};

/** Controlled local content tabs. Selection does not imply navigation or persistence. */
export function ContentTabs({
  tabs,
  selected,
  onChange,
  label,
  leading,
  trailing,
  sidebar,
  sidebarDisclosure,
}: {
  tabs: readonly ContentTab[];
  selected: string;
  onChange: (id: string) => void;
  label: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  sidebar?: ReactNode;
  /** Folds the sidebar behind a disclosure on narrow screens instead of stacking it above the panels. */
  sidebarDisclosure?: { label: string; summary?: string };
}) {
  const prefix = useId();
  const activeIndex = tabs.findIndex((tab) => tab.id === selected);
  const active = activeIndex < 0 ? 0 : activeIndex;
  return (
    <div className="min-w-0">
      <div
        className={cn(
          (leading || trailing) &&
            "flex flex-wrap items-center justify-between gap-x-[var(--space-relaxed)] gap-y-[var(--space-compact)] border-b border-border",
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
      <PanelArea sidebar={sidebar} disclosure={sidebarDisclosure}>
        <div className={cn("min-w-0", !sidebar && "pt-[var(--space-relaxed)]")}>
          <TabPanels tabs={tabs} active={active} prefix={prefix} />
        </div>
      </PanelArea>
    </div>
  );
}

/** A sidebar leads the panels as a navigation column; without one the panels are unwrapped. */
function PanelArea({
  sidebar,
  disclosure,
  children,
}: {
  sidebar?: ReactNode;
  disclosure?: { label: string; summary?: string };
  children: ReactNode;
}) {
  if (!sidebar) return <>{children}</>;
  return (
    <div className="pt-[var(--space-standard)]">
      <RailLayout placement="start" rail={sidebar} collapsible={disclosure}>
        {children}
      </RailLayout>
    </div>
  );
}
