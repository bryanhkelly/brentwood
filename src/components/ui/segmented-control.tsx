import { useId, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { compactControlHeight, comfortableControlHeight } from "./control-styles";

/** `label` is always the accessible name; with `display="icon"` it is visually hidden and shown as a tooltip. */
export type SegmentedOption = { value: string; label: string; disabled?: boolean; icon?: ReactNode };

/**
 * Single choice among two to five short, mutually exclusive options that change a view
 * (for example Day / Week / Month). Built from native radio buttons: one Tab stop and
 * arrow-key selection come from the browser. Use ContentTabs when each option reveals a
 * different panel, and Select or RadioGroup-style fields for form answers.
 *
 * `display="icon"` shows each option's icon in a square cell (for example Table / Grid);
 * every option must then supply an icon, and its label stays the radio's accessible name.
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
  display = "text",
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
  display?: "text" | "icon";
  className?: string;
}) {
  if (display === "icon" && options.some((option) => !option.icon))
    throw new Error('SegmentedControl: display="icon" requires an icon for every option.');
  const generated = useId();
  const group = name ?? generated;
  return (
    <fieldset className={cn("min-w-0", className)} disabled={disabled}>
      <legend data-type="label" className={hideLabel ? "sr-only" : "v7-type mb-[var(--space-compact)]"}>
        {label}
      </legend>
      <div className="inline-flex max-w-full flex-wrap border border-input bg-card">
        {options.map((option) => (
          <label key={option.value} data-type="label" className="v7-type relative min-w-0">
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
              data-type={size === "compact" ? "caption" : "label"}
              data-weight="medium"
              className={cn(
                "v7-type flex cursor-pointer items-center justify-center text-muted-foreground transition-colors [overflow-wrap:anywhere]",
                display === "icon"
                  ? size === "compact"
                    ? "size-[var(--control-height-compact)]"
                    : "size-[var(--control-height-comfortable)]"
                  : size === "compact"
                    ? cn(compactControlHeight, "px-3")
                    : cn(comfortableControlHeight, "px-4"),
                "[&_svg]:pointer-events-none [&_svg]:size-[var(--icon-size-standard)] [&_svg]:shrink-0 [&_svg]:stroke-2",
                "hover:bg-muted hover:text-foreground",
                "peer-checked:bg-selection-surface peer-checked:text-selection peer-checked:shadow-[inset_0_-2px_0_var(--selection)]",
                "v7-segment-focus",
                "peer-disabled:cursor-not-allowed peer-disabled:opacity-50 peer-disabled:hover:bg-transparent",
                // Forced colors drop backgrounds and shadows; mark the selection with system colors.
                "forced-colors:peer-checked:bg-[Highlight] forced-colors:peer-checked:text-[HighlightText] forced-colors:peer-checked:[forced-color-adjust:none]",
              )}
              title={display === "icon" ? option.label : undefined}
            >
              {display === "icon" ? (
                <>
                  <span aria-hidden="true" className="inline-flex">
                    {option.icon}
                  </span>
                  <span className="sr-only">{option.label}</span>
                </>
              ) : (
                option.label
              )}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
