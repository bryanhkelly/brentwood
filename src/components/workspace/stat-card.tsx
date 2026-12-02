import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { cn } from "../../lib/utils";
import { Typography } from "../ui/typography";

type StatCardContent = {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  className?: string;
};

export type StatCardProps = StatCardContent & (
  | { asChild: true; children: React.ReactElement<{ children?: React.ReactNode }> }
  | { asChild?: false; children?: never }
);

function StatCard({ label, value, hint, asChild = false, children, className }: StatCardProps) {
  const Comp = asChild ? Slot : "div";
  const content = <>
    <Typography variant="metric" className="block">{value}</Typography>
    <Typography variant="caption" tone="muted" className="mt-1 block">{label}</Typography>
    {hint && <Typography variant="caption" tone="muted" className="mt-1 block">{hint}</Typography>}
  </>;
  return (
    <Comp className={cn(
      "block min-w-0 border border-border bg-card p-5 [overflow-wrap:anywhere]",
      asChild && "transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      className,
    )}>
      {asChild && children ? React.cloneElement(children, {}, content) : content}
    </Comp>
  );
}

export { StatCard };
