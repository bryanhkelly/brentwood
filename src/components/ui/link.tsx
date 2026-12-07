import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ExternalLink } from "lucide-react";
import { cn } from "../../lib/utils";

const focus = "rounded-none v7-focus-unbordered";
const variants = {
  /** Within running text: always underlined so it is not identified by color alone (WCAG 1.4.1). */
  inline: "font-medium text-primary underline underline-offset-4 hover:text-primary-hover",
  /** Stands alone (lists, cards, record titles): underline appears on hover and focus. */
  standalone: "font-semibold text-foreground underline-offset-4 hover:underline focus-visible:underline",
  /** Named record references use an always-visible underline, not a color change. */
  entity: "text-foreground underline underline-offset-4 hover:decoration-2",
} as const;

export type LinkProps = React.ComponentProps<"a"> & {
  variant?: keyof typeof variants;
  /** Opens in a new tab, adds rel="noopener noreferrer", an icon and a spoken hint. */
  external?: boolean;
  /** Text announced after the link name for external links. */
  externalHint?: string;
  /** Render the child element (for example a router link) with link styling. */
  asChild?: boolean;
  guidanceId?: string;
};

/**
 * Navigation to another page or resource. Use Button for actions that change data,
 * even when they look like text. Router integration: <Link asChild><RouterLink to="…"/></Link>.
 */
export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      variant = "inline",
      external = false,
      externalHint = "(opens in a new tab)",
      asChild = false,
      guidanceId,
      className,
      children,
      target,
      rel,
      ...props
    },
    ref,
  ) => {
    const Component = asChild ? Slot : "a";
    return (
      <Component
        ref={ref}
        data-guidance-id={guidanceId}
        className={cn(variants[variant], focus, "[overflow-wrap:anywhere]", className)}
        target={external ? "_blank" : target}
        rel={external ? [rel, "noopener noreferrer"].filter(Boolean).join(" ") : rel}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {children}
            {external && (
              <>
                <ExternalLink aria-hidden="true" className="ms-1 inline size-[0.9em] align-[-0.1em]" />
                <span className="sr-only"> {externalHint}</span>
              </>
            )}
          </>
        )}
      </Component>
    );
  },
);
Link.displayName = "Link";
