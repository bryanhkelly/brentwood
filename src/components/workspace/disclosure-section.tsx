import { useId, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "../ui/button";
import { Typography } from "../ui/typography";
import { cn } from "../../lib/utils";

/** V6.1 rectangular, independently expandable section. Keeps child state mounted while hidden. */
export function DisclosureSection({
  title,
  description,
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
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  className?: string;
  id?: string;
  headingLevel?: "h2" | "h3" | "h4" | "h5" | "h6";
}) {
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
          className="flex min-h-14 h-auto w-full items-start justify-between gap-4 text-start"
        >
          <span className="min-w-0 flex-1 whitespace-normal [overflow-wrap:anywhere]">
            <Typography weight="strong" className="block">
              {title}
            </Typography>
            {description && (
              <Typography variant="caption" tone="muted" className="mt-1 block">
                {description}
              </Typography>
            )}
          </span>
          {expanded ? (
            <ChevronUp aria-hidden="true" className="mt-1 size-4" />
          ) : (
            <ChevronDown aria-hidden="true" className="mt-1 size-4" />
          )}
        </Button>
      </Heading>
      <div id={panelId} hidden={!expanded} className="min-w-0 border-t border-border p-[var(--space-standard)]">
        {children}
      </div>
    </section>
  );
}
