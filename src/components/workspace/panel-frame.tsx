import { useId, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";

export type PanelFrameProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
  headingLevel?: "h2" | "h3" | "h4" | "h5" | "h6";
};

/** Internal panel structure. The two public variants preserve their existing spacing and naming semantics. */
export function PanelFrame({
  title,
  description,
  actions,
  children,
  className,
  id,
  headingLevel: Heading = "h2",
  variant,
}: PanelFrameProps & { variant: "standard" | "dashboard" }) {
  const generatedId = useId();
  const dashboard = variant === "dashboard";
  const titleId = dashboard ? (id ? `${id}-title` : generatedId) : undefined;
  return (
    <section
      id={id}
      aria-label={dashboard ? undefined : title}
      aria-labelledby={titleId}
      className={cn(
        dashboard ? "min-w-0 border border-border bg-card" : "min-w-0 overflow-hidden border border-border/70 bg-card",
        className,
      )}
    >
      <header
        className={cn(
          "flex min-w-0 flex-wrap items-center justify-between gap-[var(--space-compact)] border-b border-border/70 p-[var(--space-standard)] sm:gap-[var(--space-standard)]",
          !dashboard && "sm:py-[var(--space-relaxed)]",
        )}
      >
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <Typography as={Heading} id={titleId} variant="subheading">
            {title}
          </Typography>
          {description && (
            <Typography as="p" variant={dashboard ? "caption" : "body"} tone="muted" className="mt-1">
              {description}
            </Typography>
          )}
        </div>
        {actions && <Inline className="max-w-full">{actions}</Inline>}
      </header>
      <div
        className={cn("min-w-0 p-[var(--space-standard)]", !dashboard && "sm:p-[var(--space-relaxed)]")}
      >
        {children}
      </div>
    </section>
  );
}
