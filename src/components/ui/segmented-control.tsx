import { useId } from "react";
import { cn } from "../../lib/utils";

export type SegmentedOption = { value: string; label: string; disabled?: boolean };

/**
 * Single choice among two to five short, mutually exclusive options that change a view
 * (for example Day / Week / Month). Built from native radio buttons: one Tab stop and
 * arrow-key selection come from the browser. Use ContentTabs when each option reveals a
 * different panel, and Select or RadioGroup-style fields for form answers.
 */
export function SegmentedControl({
  label,
  options,
  value,
  onValueChange,
  hideLabel = false,
  disabled = false,
  name,
  size = "standard",
  className,
}: {
  label: string;
  options: readonly SegmentedOption[];
  value: string;
  onValueChange: (value: string) => void;
  hideLabel?: boolean;
  disabled?: boolean;
  name?: string;
  size?: "compact" | "standard";
  className?: string;
}) {
  const generated = useId();
  const group = name ?? generated;
  return (
    <fieldset className={cn("min-w-0", className)} disabled={disabled}>
      <legend className={hideLabel ? "sr-only" : "mb-2 text-sm font-medium"}>{label}</legend>
      <div className="inline-flex max-w-full flex-wrap border border-input bg-card">
        {options.map((option) => (
          <label key={option.value} className="relative min-w-0">
            <input
              type="radio"
              name={group}
              value={option.value}
              checked={value === option.value}
              disabled={option.disabled}
              onChange={() => onValueChange(option.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-center px-4 text-sm font-medium text-muted-foreground transition-colors [overflow-wrap:anywhere]",
                size === "compact" && "min-h-9 px-3 text-xs",
                "hover:bg-muted hover:text-foreground",
                "peer-checked:bg-selection-surface peer-checked:text-selection peer-checked:shadow-[inset_0_-2px_0_var(--selection)]",
                "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-ring",
                "peer-disabled:cursor-not-allowed peer-disabled:opacity-50 peer-disabled:hover:bg-transparent",
                // Forced colors drop backgrounds and shadows; mark the selection with system colors.
                "forced-colors:peer-checked:bg-[Highlight] forced-colors:peer-checked:text-[HighlightText] forced-colors:peer-checked:[forced-color-adjust:none]",
              )}
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
