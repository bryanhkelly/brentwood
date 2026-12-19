import { useId, useState, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";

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
      collapsible?: never;
      /** Separates the rail with an inline-start rule, only while it sits beside the content. */
      dividedRail?: boolean;
    }
  | {
      /** Navigation column before the primary content. The caller supplies its landmark (nav or aside). */
      placement: "start";
      /**
       * Below the side-by-side width, the column folds behind a disclosure with this label instead of
       * stacking in full above the content. `summary` names what the column currently shows, such as
       * the current view. Beside the content the column is always shown.
       */
      collapsible?: { label: string; summary?: string };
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
  const collapsible = props.placement === "start" ? props.collapsible : undefined;
  const generatedId = useId();
  const [open, setOpen] = useState(false);
  const beside = !!rail && !railHidden;
  const bodyId = generatedId + "-rail";
  const column =
    rail &&
    (start ? (
      <div
        id={railId}
        hidden={railHidden}
        className="can-rail-start min-w-0"
        data-rail-collapsed={collapsible ? !open : undefined}
      >
        {collapsible && (
          <button
            type="button"
            className="can-rail-start-toggle flex min-h-10 w-full items-center gap-[var(--space-compact)] border border-border bg-card px-[var(--space-standard)] text-start"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => setOpen((value) => !value)}
          >
            <ProductIcon name="expand" size="compact" className={cn("transition-transform", open && "rotate-180")} />
            <Typography weight="medium" tone="inherit">
              {collapsible.label}
            </Typography>
            {collapsible.summary && (
              <Typography tone="muted" className="min-w-0 truncate">
                {collapsible.summary}
              </Typography>
            )}
          </button>
        )}
        {collapsible ? (
          <div id={bodyId} className="can-rail-start-body min-w-0">
            {rail}
          </div>
        ) : (
          rail
        )}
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
