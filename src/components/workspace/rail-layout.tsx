import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

/**
 * Two-column physical geometry: primary content with a supporting rail.
 *
 * The rail sits beside the primary content only when this layout's own inline size has
 * room (a container query, not a viewport breakpoint), follows it in reading order
 * otherwise, and honors the workspace "stacked" rail preference. Internal: compositions
 * such as RecordLayout own labels and content; this component owns only geometry.
 */
export function RailLayout({
  children,
  rail,
  railLabel,
  railId,
  railHidden = false,
  stickyRail = false,
  dividedRail = false,
  gap = "standard",
  className,
}: {
  children: ReactNode;
  rail?: ReactNode;
  /** Accessible name of the complementary landmark. */
  railLabel: string;
  railId?: string;
  /** A caller-controlled disclosure may hide the rail; the primary column then fills the row. */
  railHidden?: boolean;
  /** Keeps the rail in view while primary content scrolls, only while it sits beside it. */
  stickyRail?: boolean;
  /** Separates the rail with an inline-start rule, only while it sits beside the content. */
  dividedRail?: boolean;
  gap?: "standard" | "relaxed";
  className?: string;
}) {
  const beside = !!rail && !railHidden;
  return (
    <div className={cn("can-rail-layout min-w-0", className)}>
      <div
        className={cn(
          "can-rail-grid grid min-w-0 items-start",
          gap === "relaxed" ? "gap-[var(--space-relaxed)]" : "gap-[var(--space-standard)]",
        )}
        data-rail={beside}
      >
        <div className="min-w-0">{children}</div>
        {rail && (
          <aside
            id={railId}
            aria-label={railLabel}
            hidden={railHidden}
            className="min-w-0"
            data-rail-sticky={stickyRail || undefined}
            data-rail-divided={dividedRail || undefined}
          >
            {rail}
          </aside>
        )}
      </div>
    </div>
  );
}
