import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Inline } from "../ui/layout";

/**
 * Canonical action placement for forms, dialogs, inline actions and multi-step workflows.
 * Inline owns wrapping, logical alignment and density-aware spacing.
 * Consumers retain authority over commands, validation, pending state and button order.
 */
export function ActionFooter({
  children,
  layout = "form",
  sticky = false,
  mobilePersistent = false,
  className,
}: {
  children: ReactNode;
  layout?: "form" | "dialog" | "inline" | "step";
  /** Opt in for long forms; caller must verify focus is not obscured. */
  sticky?: boolean;
  /** Keep the same caller-owned primary action reachable on narrow screens. */
  mobilePersistent?: boolean;
  className?: string;
}) {
  return (
    <Inline
      gap="standard"
      justify={layout === "step" ? "between" : "end"}
      data-action-footer={layout}
      data-mobile-persistent-action={mobilePersistent && layout !== "dialog" ? "" : undefined}
      data-form-actions={layout === "form" ? "" : undefined}
      data-dialog-actions={layout === "dialog" ? "" : undefined}
      className={cn(
        "min-w-0",
        layout === "form"
          ? "mt-[var(--space-standard)] border-t border-border/60 pt-[var(--space-standard)] sm:mt-[var(--space-section)] sm:pt-[var(--space-relaxed)]"
          : layout === "dialog"
            ? "mt-[var(--space-standard)]"
            : layout === "step"
              ? "mt-[var(--space-standard)] border-t border-border/60 pt-[var(--space-standard)] [&>:last-child]:ms-auto"
              : "mt-[var(--space-compact)]",
        sticky &&
          layout !== "dialog" &&
          "sticky bottom-[var(--mobile-navigation-reserve,0px)] z-10 border-t border-border bg-background py-[var(--space-standard)]",
        className,
      )}
    >
      {children}
    </Inline>
  );
}
