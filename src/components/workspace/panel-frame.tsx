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
          "flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-border/70 px-3 py-3 sm:gap-3 sm:px-5 sm:py-4",
          !dashboard && "sm:py-5",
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
        {actions && <Inline className={dashboard ? "max-w-full text-sm" : "max-w-full"}>{actions}</Inline>}
      </header>
      <div className={dashboard ? "min-w-0 p-3 sm:p-5" : "min-w-0 p-3 sm:p-6"}>{children}</div>
    </section>
  );
}
