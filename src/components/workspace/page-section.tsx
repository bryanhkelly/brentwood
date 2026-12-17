import { useId, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { ProductIcon } from "../ui/product-icon";
import { useBrentwood } from "../ui/full-context";
import { Typography } from "../ui/typography";

export type PageSectionProps = {
  title: string;
  description?: ReactNode;
  /** Commands that act on the whole section, after any View all destination. */
  actions?: ReactNode;
  /** h2 for a page's own sections; h3 inside a panel, tab or another section. */
  headingLevel?: "h2" | "h3";
  /** Space between the header and each content block: compact for dense detail, relaxed for form steps. */
  gap?: "compact" | "standard" | "relaxed";
  id?: string;
  className?: string;
  children: ReactNode;
} & ({ href?: string; onViewAll?: never } | { onViewAll?: () => void; href?: never });

/**
 * An unframed page section: heading, optional description, View all and section commands, then content.
 * Arrangement belongs to the content (CardCollection, RecordList, RecordFacts); a framed section is a Panel.
 */
export function PageSection({
  title,
  description,
  actions,
  headingLevel = "h2",
  gap = "standard",
  id,
  className,
  href,
  onViewAll,
  children,
}: PageSectionProps) {
  const { strings } = useBrentwood();
  const titleId = useId();
  const label = (
    <>
      {strings.profile.viewAll}
      <span className="sr-only"> {title}</span>
    </>
  );
  return (
    <section id={id} aria-labelledby={titleId} data-page-section="" className={cn("min-w-0", className)}>
      <Stack gap={gap}>
        <Inline justify="between" gap="standard">
          <Stack gap="compact" className="min-w-0">
            <Typography
              as={headingLevel}
              id={titleId}
              variant={headingLevel === "h2" ? "section" : "subheading"}
              className="min-w-0 wrap-break-word"
            >
              {title}
            </Typography>
            {description && (
              <Typography as="p" tone="muted">
                {description}
              </Typography>
            )}
          </Stack>
          {(href || onViewAll || actions) && (
            <Inline>
              {(href || onViewAll) && (
                <Inline className="text-primary">
                  {href ? (
                    <Link variant="standalone" href={href} className="text-primary">
                      {label}
                    </Link>
                  ) : (
                    <Link asChild variant="standalone" className="text-primary">
                      <button type="button" onClick={onViewAll}>
                        {label}
                      </button>
                    </Link>
                  )}
                  <ProductIcon name="forward" />
                </Inline>
              )}
              {actions}
            </Inline>
          )}
        </Inline>
        {children}
      </Stack>
    </section>
  );
}
