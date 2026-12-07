import { useId, type ReactNode, type KeyboardEvent } from "react";
import { cn } from "../../lib/utils";
import { logicalArrowKey } from "../../lib/direction";

export type ContentTab = { id: string; label: string; content: ReactNode; guidanceId?: string };

/** Controlled local content tabs. Selection does not imply navigation or persistence. */
export function ContentTabs({
  tabs,
  selected,
  onChange,
  label,
}: {
  tabs: readonly ContentTab[];
  selected: string;
  onChange: (id: string) => void;
  label: string;
}) {
  const prefix = useId();
  const activeIndex = tabs.findIndex((tab) => tab.id === selected);
  const active = activeIndex < 0 ? 0 : activeIndex;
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
      <div role="tablist" aria-label={label} className="flex min-w-0 overflow-x-auto border-b border-border">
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
              "min-h-11 shrink-0 border-b-2 px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-[-3px]",
              index === active
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.id}
          id={prefix + "-panel-" + index}
          role="tabpanel"
          aria-labelledby={prefix + "-tab-" + index}
          tabIndex={index === active ? 0 : -1}
          hidden={index !== active}
          className="min-w-0 pt-4 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
