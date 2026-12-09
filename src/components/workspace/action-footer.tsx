import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

/**
 * V6.1 action-row geometry, shared across forms, dialogs, inline actions and multi-step workflows.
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
    <div
      data-action-footer={layout}
      data-mobile-persistent-action={mobilePersistent && layout !== "dialog" ? "" : undefined}
      data-form-actions={layout === "form" ? "" : undefined}
      data-dialog-actions={layout === "dialog" ? "" : undefined}
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-3",
        layout === "form"
          ? "mt-4 justify-end border-t border-border/60 pt-3 sm:mt-8 sm:pt-6"
          : layout === "dialog"
            ? "mt-3 justify-end sm:mt-5"
            : layout === "step"
              ? "mt-3 justify-between border-t border-border/60 pt-3 sm:pt-5"
              : "mt-3",
        sticky &&
          layout !== "dialog" &&
          "sticky bottom-[var(--mobile-navigation-reserve,0px)] z-10 border-t border-border bg-background py-3",
        className,
      )}
    >
      {children}
    </div>
  );
}
