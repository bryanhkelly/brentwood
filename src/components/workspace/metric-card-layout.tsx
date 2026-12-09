import { cloneElement, type ReactElement, type ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/utils";
import { cardSpacing, cardSurfaceClass } from "./card-foundation";
import { Typography } from "../ui/typography";

type LayoutProps = {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  details?: ReactNode;
  context?: ReactNode;
  surface?: "panel" | "plain";
  emphasis?: "standard" | "hero" | "compact";
  className?: string;
  asChild?: boolean;
  children?: ReactElement<{ children?: ReactNode }>;
};

/** Internal shared metric anatomy. Reporting owns all numerical interpretation. */
export function MetricCardLayout({
  label,
  value,
  hint,
  details,
  context,
  surface = "panel",
  emphasis = "standard",
  asChild = false,
  children,
  className,
}: LayoutProps) {
  const Comp = asChild ? Slot : "div";
  const content = (
    <>
      <Typography variant="body" className="block font-medium">
        {label}
      </Typography>
      <Typography
        variant="metric"
        className={cn("mt-2 block tabular-nums", emphasis === "hero" && "text-3xl sm:text-4xl")}
      >
        {value}
      </Typography>
      {details}
      {hint && (
        <Typography variant="caption" tone="muted" className="mt-2 block">
          {hint}
        </Typography>
      )}
      {context && (
        <Typography variant="caption" tone="muted" className="mt-2 block">
          {context}
        </Typography>
      )}
    </>
  );
  return (
    <Comp
      data-metric-emphasis={emphasis}
      data-card-size={emphasis === "compact" ? "sm" : emphasis === "hero" ? "lg" : "md"}
      data-card-orientation="vertical"
      className={cn(
        "block min-w-0 text-start [overflow-wrap:anywhere]",
        surface === "panel"
          ? cn(
              cardSurfaceClass(asChild ? "interactive" : "static"),
              cardSpacing[emphasis === "compact" ? "sm" : emphasis === "hero" ? "lg" : "md"],
            )
          : "border-t border-border py-3",
        asChild && "transition-colors hover:border-primary v7-focus-boundary",
        className,
      )}
    >
      {asChild && children ? cloneElement(children, {}, content) : content}
    </Comp>
  );
}

export function MetricComparisonLabel({
  label,
  tone = "neutral",
}: {
  label: ReactNode;
  tone?: "neutral" | "success" | "attention" | "danger";
}) {
  const tones = {
    neutral: "text-muted-foreground",
    success: "text-success",
    attention: "text-warning",
    danger: "text-danger",
  } as const;
  return <span className={cn("mt-2 block text-xs font-medium", tones[tone])}>{label}</span>;
}

/** Plain caller-provided operational values, without report formatting dependencies. */
export function OperationalMetricCard({
  comparison,
  ...props
}: Omit<LayoutProps, "details" | "context" | "asChild" | "children"> & { comparison?: { label: string } }) {
  return <MetricCardLayout {...props} details={comparison && <MetricComparisonLabel label={comparison.label} />} />;
}
