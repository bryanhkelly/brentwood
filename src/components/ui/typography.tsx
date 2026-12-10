import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../../lib/utils";
import { foundationClassName, foundationStyle } from "../../lib/foundation-style";

export type TypographyRole =
  "page" | "record" | "section" | "subheading" | "label" | "body" | "reading" | "caption" | "metric";
type TypographyElement = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";

/** Visual role never selects the document heading level. Supply the semantic element explicitly. */
export function Typography({
  as: Element = "span",
  variant: visualRole = "body",
  tone = "default",
  weight = "normal",
  children,
  className,
  style,
  ...props
}: ComponentPropsWithoutRef<"span"> & {
  as?: TypographyElement;
  variant?: TypographyRole;
  tone?: "default" | "muted" | "inherit";
  /** Emphasize text without changing its semantic size or heading level. */
  weight?: "normal" | "medium" | "strong";
  children?: ReactNode;
}) {
  return (
    <Element
      {...props}
      data-type={visualRole}
      data-tone={tone}
      data-weight={weight === "normal" ? undefined : weight}
      className={cn("v7-type", foundationClassName("Typography", className))}
      style={foundationStyle("Typography", style)}
    >
      {children}
    </Element>
  );
}
