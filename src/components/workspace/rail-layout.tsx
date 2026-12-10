import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

type RailLayoutProps = {
  children: ReactNode;
  rail?: ReactNode;
  railId?: string;
  /** A caller-controlled disclosure may hide the rail; the primary column then fills the row. */
  railHidden?: boolean;
  gap?: "standard" | "relaxed";
} & (
  | {
      /** Supporting rail after the primary content (default). */
      placement?: "end";
      /** Accessible name of the complementary landmark. */
      railLabel: string;
      /** Keeps the rail in view while primary content scrolls, only while it sits beside it. */
      stickyRail?: boolean;
      /** Separates the rail with an inline-start rule, only while it sits beside the content. */
      dividedRail?: boolean;
    }
  | {
      /** Navigation column before the primary content. The caller supplies its landmark (nav or aside). */
      placement: "start";
      railLabel?: never;
      stickyRail?: never;
      dividedRail?: never;
    }
);

/**
 * Two-column physical geometry: primary content with a supporting rail or a navigation column.
 *
 * Columns sit side by side only when this layout's own inline size has room (a container
 * query, not a viewport breakpoint) and stack in reading order otherwise. An end rail is
 * supporting content: 17-24rem, beside the content from 56rem, and it honors the workspace
 * "stacked" rail preference. A start column is navigation: 13-16rem, beside the content from
 * 48rem, first in reading order, and unaffected by that preference. Internal: compositions own
 * labels and content; this component owns only geometry. It deliberately accepts no className
 * or style: callers place it with their own wrapper and cannot override its tracks or gaps.
 */
export function RailLayout(props: RailLayoutProps) {
  const { children, rail, railId, railHidden = false, gap = "standard" } = props;
  const start = props.placement === "start";
  const beside = !!rail && !railHidden;
  const column =
    rail &&
    (start ? (
      <div id={railId} hidden={railHidden} className="min-w-0">
        {rail}
      </div>
    ) : (
      <aside
        id={railId}
        aria-label={props.railLabel}
        hidden={railHidden}
        className="min-w-0"
        data-rail-sticky={props.stickyRail || undefined}
        data-rail-divided={props.dividedRail || undefined}
      >
        {rail}
      </aside>
    ));
  return (
    <div className="can-rail-layout min-w-0">
      <div
        className={cn(
          "can-rail-grid grid min-w-0 items-start",
          gap === "relaxed" ? "gap-[var(--space-relaxed)]" : "gap-[var(--space-standard)]",
        )}
        data-rail={beside}
        data-rail-placement={start ? "start" : "end"}
      >
        {start && column}
        <div className="min-w-0">{children}</div>
        {!start && column}
      </div>
    </div>
  );
}
