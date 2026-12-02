import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { cn } from "../../lib/utils";
import { Typography } from "../ui/typography";

type StatCardContent = {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  /** Caller supplies comparison text and meaning; an increase is not inherently favorable. */
  comparison?: { label: string; tone?: "neutral" | "success" | "attention" | "danger" };
  surface?: "panel" | "plain";
  className?: string;
};

export type StatCardProps = StatCardContent & (
  | { asChild: true; children: React.ReactElement<{ children?: React.ReactNode }> }
  | { asChild?: false; children?: never }
);

function StatCard({ label, value, hint, comparison, surface = "panel", asChild = false, children, className }: StatCardProps) {
  const Comp = asChild ? Slot : "div";
  const content = <>
    <Typography variant="body" className="block font-medium">{label}</Typography>
    <Typography variant="metric" className="mt-2 block">{value}</Typography>
    {comparison && <span className={cn("mt-2 block text-xs font-medium", {
      neutral: "text-muted-foreground", success: "text-success",
      attention: "text-warning", danger: "text-danger",
    }[comparison.tone ?? "neutral"])}>{comparison.label}</span>}
    {hint && <Typography variant="caption" tone="muted" className="mt-1 block">{hint}</Typography>}
  </>;
  return (
    <Comp className={cn(
      "block min-w-0 [overflow-wrap:anywhere]",
      surface === "panel" ? "border border-border bg-card p-5" : "border-t border-border py-3",
      asChild && "transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      className,
    )}>
      {asChild && children ? React.cloneElement(children, {}, content) : content}
    </Comp>
  );
}

export { StatCard };
