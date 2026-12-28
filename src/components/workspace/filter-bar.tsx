import type { ReactNode } from "react";
import { SegmentedControl } from "../ui/segmented-control";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { useScopedBrentwood } from "../ui/core-context";
import { collectionStrings } from "../ui/pattern-strings";
import { cn } from "../../lib/utils";

const scopedStrings = { collection: collectionStrings };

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
  const { strings } = useScopedBrentwood(scopedStrings);
  const label = labelProp ?? strings.collection.directory;
  const searchLabel = searchLabelProp ?? strings.collection.search;
  return (
    <div
      role="search"
      aria-label={`${label} search`}
      className={cn(
        "mt-[var(--space-standard)] flex min-w-0 flex-wrap items-end gap-[var(--space-compact)] sm:mt-[var(--space-relaxed)] sm:gap-[var(--space-standard)]",
        className,
      )}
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
        <SegmentedControl
          label={strings.collection.directoryView}
          hideLabel
          display="icon"
          options={views}
          value={view ?? ""}
          onValueChange={onViewChange}
          className="shrink-0"
        />
      )}
    </div>
  );
}
