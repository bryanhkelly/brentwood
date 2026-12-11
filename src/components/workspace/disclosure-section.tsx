import { useId, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "../ui/button";
import type { ProductIconName } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { useCoreBrentwood } from "../ui/core-context";
import { IconTile } from "../ui/icon-tile";
import { cn } from "../../lib/utils";

/** V6.1 rectangular, independently expandable section. Keeps child state mounted while hidden. */
export function DisclosureSection({
  title,
  description,
  icon,
  collapsedSummary,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  className,
  id,
  headingLevel: Heading = "h3",
}: {
  title: string;
  description?: string;
  /** Identifies a primary section; omit it in a stack of similar sections. */
  icon?: ProductIconName;
  /** What the closed section contains. It gives way to the content when the section opens. */
  collapsedSummary?: string;
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  className?: string;
  id?: string;
  headingLevel?: "h2" | "h3" | "h4" | "h5" | "h6";
}) {
  const { strings } = useCoreBrentwood();
  const reactId = useId();
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const expanded = open ?? localOpen;
  const panelId = id ?? `disclosure-panel-${reactId}`;
  const change = () => {
    const next = !expanded;
    if (open === undefined) setLocalOpen(next);
    onOpenChange?.(next);
  };
  return (
    <section className={cn("min-w-0 border border-border bg-card", className)}>
      <Heading className="m-0">
        <Button
          type="button"
          variant="ghost"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={change}
          size="lg"
          className={cn(
            "flex min-h-14 h-auto w-full justify-between gap-4 text-start",
            icon ? "items-center py-[var(--space-compact)]" : "items-start",
          )}
        >
          {icon && <IconTile name={icon} />}
          <span className="min-w-0 flex-1 whitespace-normal [overflow-wrap:anywhere]">
            <Typography variant={icon ? "subheading" : "body"} weight="strong" className="block">
              {title}
            </Typography>
            {description && (
              <Typography variant="caption" tone="muted" className="mt-1 block">
                {description}
              </Typography>
            )}
            {collapsedSummary && !expanded && (
              <Typography variant="caption" tone="muted" className="block">
                {collapsedSummary}
              </Typography>
            )}
          </span>
          {collapsedSummary && expanded && (
            // The expanded state already tells assistive technology what the button does.
            <Typography variant="caption" tone="muted" aria-hidden="true">
              {strings.common.collapse}
            </Typography>
          )}
          {expanded ? (
            <ChevronUp aria-hidden="true" className={cn("size-4", !icon && "mt-1")} />
          ) : (
            <ChevronDown aria-hidden="true" className={cn("size-4", !icon && "mt-1")} />
          )}
        </Button>
      </Heading>
      <div id={panelId} hidden={!expanded} className="min-w-0 border-t border-border p-[var(--space-standard)]">
        {children}
      </div>
    </section>
  );
}
