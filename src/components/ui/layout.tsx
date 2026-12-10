import type { ComponentProps } from "react";
import { cn } from "../../lib/utils";
import { foundationClassName, foundationStyle } from "../../lib/foundation-style";

export type LayoutGap = "none" | "compact" | "standard" | "relaxed" | "section";
export type LayoutAlign = "start" | "center" | "end" | "stretch";
type LayoutProps = ComponentProps<"div"> & { gap?: LayoutGap; align?: LayoutAlign };

/** Vertical flow with semantic spacing. Keep native HTML when a semantic element is needed. */
export function Stack({ gap = "standard", align = "stretch", className, style, ...props }: LayoutProps) {
  return (
    <div
      {...props}
      data-gap={gap}
      data-align={align}
      className={cn("v7-layout v7-stack", foundationClassName("Stack", className))}
      style={foundationStyle("Stack", style)}
    />
  );
}

/** Horizontal composition wraps by default so action groups remain usable on narrow screens. */
export function Inline({
  gap = "compact",
  align = "center",
  wrap = true,
  justify = "start",
  className,
  style,
  ...props
}: LayoutProps & {
  wrap?: boolean;
  justify?: "start" | "center" | "end" | "between";
}) {
  return (
    <div
      {...props}
      data-gap={gap}
      data-align={align}
      data-wrap={wrap}
      data-justify={justify}
      className={cn("v7-layout v7-inline", foundationClassName("Inline", className))}
      style={foundationStyle("Inline", style)}
    />
  );
}

/** Columns is a maximum. Fit tracks to the actual available width with the canonical minimum column size. */
export function Grid({
  gap = "standard",
  align = "stretch",
  columns = 2,
  mobilePaging,
  className,
  style,
  ...props
}: LayoutProps & { columns?: 1 | 2 | 3 | 4; mobilePaging?: string }) {
  return (
    <div
      {...props}
      data-gap={gap}
      data-align={align}
      data-columns={columns}
      data-mobile-paging={mobilePaging ? "" : undefined}
      role={mobilePaging ? "region" : props.role}
      aria-label={mobilePaging ?? props["aria-label"]}
      tabIndex={mobilePaging ? 0 : props.tabIndex}
      className={cn("v7-layout v7-grid", mobilePaging && "v7-focus-boundary", foundationClassName("Grid", className))}
      style={foundationStyle("Grid", style)}
    />
  );
}

/** Plain by default: a container does not imply a card, boundary or elevation. */
export function Surface({
  tone = "plain",
  padding = "none",
  className,
  style,
  ...props
}: ComponentProps<"div"> & {
  tone?: "plain" | "panel" | "subtle" | "editorial";
  padding?: "none" | "compact" | "standard" | "relaxed";
}) {
  return (
    <div
      {...props}
      data-tone={tone}
      data-padding={padding}
      className={cn("v7-surface", foundationClassName("Surface", className))}
      style={foundationStyle("Surface", style)}
    />
  );
}

/** Divided, responsive setting rows within a panel. No application-specific styling is needed. */
export function SettingsList({ children }: { children: ComponentProps<"div">["children"] }) {
  return (
    <div className="min-w-0 divide-y divide-border [&>*]:py-[var(--space-standard)] [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
      {children}
    </div>
  );
}
