import type { ReactNode } from "react";
import { Check, Sparkles } from "lucide-react";
import { compactControlHeight, focusRingClasses, standardControlHeight } from "../ui/control-styles";
import { Inline } from "../ui/layout";
import { cn } from "../../lib/utils";
import { useCoreBrentwood } from "../ui/core-context";

export type SelectionChipProps = {
  children: ReactNode;
  selected: boolean;
  onChange: (selected: boolean) => void;
  disabled?: boolean;
  density?: "standard" | "compact";
  recommended?: boolean;
};

/** Controlled V6.1 toggle: feature owns values, limits and persistence. */
export function SelectionChip({
  children,
  selected,
  onChange,
  disabled = false,
  density = "compact",
  recommended = false,
}: SelectionChipProps) {
  const { strings } = useCoreBrentwood();
  return (
    <button
      type="button"
      data-type={density === "compact" ? "caption" : "label"}
      data-weight="medium"
      aria-pressed={selected}
      disabled={disabled}
      onClick={() => onChange(!selected)}
      data-selection-chip={density}
      className={cn(
        "v7-type inline-flex min-w-0 max-w-full items-center justify-start gap-[calc(var(--space-compact)/2)] whitespace-normal break-words border px-[var(--space-compact)] py-1 text-start transition-colors",
        focusRingClasses,
        density === "compact" ? compactControlHeight : standardControlHeight,
        selected
          ? "border-selection bg-selection-surface text-selection"
          : recommended
            ? "border-selection bg-card text-selection"
            : "border-input bg-card text-foreground",
        !disabled && (selected ? "hover:bg-selection-surface" : "hover:bg-muted"),
        disabled && "cursor-not-allowed text-muted-foreground",
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-[var(--icon-size-compact)] shrink-0 items-center justify-center [&_svg]:size-full"
      >
        {selected ? <Check /> : recommended ? <Sparkles /> : null}
      </span>
      <span>{children}</span>
      {recommended && <span className="sr-only"> {strings.forms.recommended}</span>}
    </button>
  );
}

export function SelectionChipGroup({
  children,
  density = "compact",
}: {
  children: ReactNode;
  density?: "standard" | "compact";
}) {
  return (
    <Inline gap={density === "compact" ? "compact" : "standard"} className="min-w-0">
      {children}
    </Inline>
  );
}
