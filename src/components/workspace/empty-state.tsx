import * as React from "react";
import { cn } from "../../lib/utils";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";

export interface EmptyStateProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  kind?: "records" | "matches";
  actions?: React.ReactNode;
  className?: string;
}
function EmptyState({ title, description, kind = "records", actions, className }: EmptyStateProps) {
  return (
    <div
      data-empty-kind={kind}
      className={cn(
        "min-w-0 border border-border border-dashed bg-muted/20 p-[var(--space-relaxed)] [overflow-wrap:anywhere]",
        className,
      )}
    >
      <Typography as="div" variant="subheading">
        {title ?? (kind === "matches" ? "No matching records" : "No records yet")}
      </Typography>
      {description && (
        <Typography as="div" variant="body" tone="muted" className="mt-1">
          {description}
        </Typography>
      )}
      {actions && <Inline className="mt-[var(--space-standard)]">{actions}</Inline>}
    </div>
  );
}
export { EmptyState };
