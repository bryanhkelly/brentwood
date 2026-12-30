import { useId, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";

export type PanelFrameProps = {
  title: string;
  description?: string;
  /** A decorative icon element. Passing the element keeps the icon set out of every panel. */
  icon?: ReactNode;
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
  icon,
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
          // The title starts on the same line as the content below it.
          !dashboard && "sm:px-[var(--space-relaxed)]",
        )}
      >
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <Typography
            as={Heading}
            id={titleId}
            variant="subheading"
            className={icon ? "flex items-center gap-[var(--space-compact)]" : undefined}
          >
            {icon}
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
      <div className={cn("min-w-0 p-[var(--space-standard)]", !dashboard && "sm:p-[var(--space-relaxed)]")}>
        {children}
      </div>
    </section>
  );
}
