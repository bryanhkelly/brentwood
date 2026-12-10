import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { useBrentwood } from "../ui/provider";
import { Button } from "../ui/button";
import { ProductIcon } from "../ui/product-icon";

export function PreviousNextNavigation({
  label,
  previous,
  next,
  children,
  showUnavailable = false,
  previousLabel: previousLabelProp,
  nextLabel: nextLabelProp,
  className,
}: {
  label: string;
  previous?: ReactNode;
  next?: ReactNode;
  children?: ReactNode;
  showUnavailable?: boolean;
  previousLabel?: string;
  nextLabel?: string;
  className?: string;
}) {
  const { strings } = useBrentwood();
  const nextLabel = nextLabelProp ?? strings.navigation.nextPage;
  const previousLabel = previousLabelProp ?? strings.navigation.previousPage;
  return (
    <nav
      aria-label={label}
      data-type="body"
      className={cn("v7-type flex flex-wrap items-center gap-[var(--space-standard)]", className)}
    >
      {previous ||
        (showUnavailable && (
          <span aria-disabled="true" className="border px-3 py-[var(--space-compact)] opacity-50">
            {previousLabel}
          </span>
        ))}
      {children}
      {next ||
        (showUnavailable && (
          <span aria-disabled="true" className="border px-3 py-[var(--space-compact)] opacity-50">
            {nextLabel}
          </span>
        ))}
    </nav>
  );
}

/** @deprecated Use PreviousNextNavigation. Same canonical implementation; retained for V1 migration. */
export const PageNavigation = PreviousNextNavigation;

/** Contextual back navigation belongs at the leading edge, not in the record command group. */
export function BackNavigation({
  onBack,
  label = "Back",
  presentation = "standard",
}: {
  onBack: () => void;
  label?: string;
  presentation?: "standard" | "icon";
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size={presentation === "icon" ? "icon" : "default"}
      aria-label={label}
      onClick={onBack}
    >
      <ProductIcon name="back" />
      {presentation === "standard" && <span className="hidden sm:inline">{label}</span>}
    </Button>
  );
}
