import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { useBrentwood } from "../ui/provider";

/**
 * Domain-neutral directory/filter controls. Feature owners supply filters,
 * state and callbacks; this component never filters or fetches records.
 */
export function FilterBar({
  query,
  onQueryChange,
  searchLabel: searchLabelProp,
  searchPlaceholder,
  filters,
  views,
  view,
  onViewChange,
  label: labelProp,
  className = "",
}: {
  query: string;
  onQueryChange: (query: string) => void;
  searchLabel?: string;
  searchPlaceholder?: string;
  filters?: ReactNode;
  views?: readonly { value: string; label: string; icon: ReactNode }[];
  view?: string;
  onViewChange?: (view: string) => void;
  label?: string;
  className?: string;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.collection.directory;
  const searchLabel = searchLabelProp ?? strings.collection.search;
  return (
    <div
      role="search"
      aria-label={`${label} search`}
      className={`mt-3 flex min-w-0 flex-wrap items-end gap-2 sm:mt-6 sm:gap-4 ${className}`}
    >
      <Field label={searchLabel} className="min-w-0 flex-[1_1_14rem] sm:max-w-sm">
        <Input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={searchPlaceholder}
        />
      </Field>
      {filters}
      {views && onViewChange && (
        <div role="group" aria-label={strings.collection.directoryView} className="flex shrink-0 gap-1">
          {views.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="icon"
              variant={view === option.value ? "outline-selected" : "ghost"}
              aria-pressed={view === option.value}
              aria-label={option.label}
              title={option.label}
              onClick={() => onViewChange(option.value)}
            >
              {option.icon}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
