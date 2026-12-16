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
  /** Structured record references: quiet at rest, with visible hover and keyboard focus. */
  entity: "text-foreground no-underline underline-offset-4 hover:underline focus-visible:underline",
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
  /** Stable, non-sensitive semantic action identifier for host instrumentation. */
  actionId?: string;
};

/** Preserve caller-provided relationship tokens without allowing an external link to retain an opener. */
function externalRel(...values: (string | undefined)[]) {
  return Array.from(
    new Set(
      values
        .flatMap((value) => value?.split(/\s+/) ?? [])
        .filter((value) => value && value.toLowerCase() !== "opener")
        .concat("noopener", "noreferrer"),
    ),
  ).join(" ");
}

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
      actionId,
      className,
      children,
      target,
      rel,
      ...props
    },
    ref,
  ) => {
    const Component = asChild ? Slot : "a";
    const indicator = external && (
      <>
        <ExternalLink aria-hidden="true" className="ms-1 inline size-[0.9em] align-[-0.1em]" />
        <span className="sr-only"> {externalHint}</span>
      </>
    );
    // Slot gives child props precedence. External navigation must keep the
    // target, relationship and accessible hint even when the caller supplies
    // its own anchor or router link.
    let content = children;
    if (external && asChild) {
      const child = React.Children.only(children) as React.ReactElement<{
        children?: React.ReactNode;
        target?: string;
        rel?: string;
        "aria-label"?: string;
      }>;
      const label = child.props["aria-label"] ?? props["aria-label"];
      content = React.cloneElement(child, {
        target: "_blank",
        rel: externalRel(rel, child.props.rel),
        "aria-label": label ? label + " " + externalHint : undefined,
        children: (
          <>
            {child.props.children}
            {indicator}
          </>
        ),
      });
    }
    return (
      <Component
        ref={ref}
        data-guidance-id={guidanceId}
        className={cn(variants[variant], focus, "[overflow-wrap:anywhere]", className)}
        target={external ? "_blank" : target}
        rel={external ? externalRel(rel) : rel}
        {...props}
        data-activity-action={actionId}
        aria-label={
          external && !asChild && props["aria-label"] ? props["aria-label"] + " " + externalHint : props["aria-label"]
        }
      >
        {asChild ? (
          content
        ) : (
          <>
            {children}
            {indicator}
          </>
        )}
      </Component>
    );
  },
);
Link.displayName = "Link";
