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
  leading,
  layout = "form",
  sticky = false,
  mobilePersistent = false,
}: {
  children: ReactNode;
  /** Step navigation at inline-start; draft and forward commands remain trailing. */
  leading?: ReactNode;
  layout?: "form" | "dialog" | "inline" | "step";
  /** Opt in for long forms. The page reserves room so focus and typing stay above the bar. */
  sticky?: boolean;
  /** Keep the same caller-owned primary action reachable on narrow screens. */
  mobilePersistent?: boolean;
}) {
  const pinned = sticky && layout !== "dialog";
  return (
    <Inline
      // A pinned bar covers content, so its commands sit closer to stay on one row.
      gap={pinned ? "compact" : "standard"}
      justify="end"
      data-action-footer={layout}
      data-pinned-actions={pinned ? "" : undefined}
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
              ? "mt-[var(--space-standard)] border-t border-border/60 pt-[var(--space-standard)]"
              : "mt-[var(--space-compact)]",
        pinned &&
          "sticky bottom-[var(--mobile-navigation-reserve,0px)] z-10 border-t border-border bg-background py-[var(--space-standard)]",
      )}
    >
      {layout === "step" ? (
        <>
          {leading && (
            <Inline gap="standard" className="me-auto min-w-0" data-step-leading="">
              {leading}
            </Inline>
          )}
          <Inline gap={pinned ? "compact" : "standard"} justify="end" className="ms-auto min-w-0" data-step-actions="">
            {children}
          </Inline>
        </>
      ) : (
        children
      )}
    </Inline>
  );
}
