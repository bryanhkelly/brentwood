import * as React from "react";

import { cn } from "../../lib/utils";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { useBrentwood } from "../ui/provider";

export type PageWidth = "reading" | "standard" | "wide" | "dashboard";

/**
 * The only element that may render a workspace `<main>`. It applies the shell
 * gutter and left-aligns content so every page title starts at the same x.
 */
export function PageFrame({
  width = "standard",
  alignment = "start",
  className,
  frameClassName,
  children,
  tabIndex = -1,
  ...props
}: React.ComponentProps<"main"> & { width?: PageWidth; alignment?: "start" | "center"; frameClassName?: string }) {
  return (
    <main {...props} tabIndex={tabIndex} className={cn("can-page", className)}>
      <div data-width={width} className={cn("can-page-frame", alignment === "center" && "mx-auto", frameClassName)}>
        {children}
      </div>
    </main>
  );
}

/** Small uppercase section label above a page or record title. Brand lives in the shell, not here. */
export function PageEyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return <p {...props} className={cn("can-eyebrow", className)} />;
}

export function PageTitle({ className, ...props }: React.ComponentProps<"h1">) {
  // Content arrives through props.children.
  // eslint-disable-next-line jsx-a11y/heading-has-content
  return <h1 {...props} className={cn("can-page-title", className)} />;
}

export function PageHeader({
  eyebrow,
  title,
  titleId,
  subtitle,
  actions,
  breadcrumbs,
  className,
  children,
  appearance = "standard",
}: {
  appearance?: "standard" | "dashboard";
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  titleId?: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  breadcrumbs?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  const { strings } = useBrentwood();
  return (
    <>
      {breadcrumbs && (
        <nav
          aria-label={strings.shell.breadcrumb}
          className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          {breadcrumbs}
        </nav>
      )}
      <header
        className={cn(
          "can-workspace-header border-b border-border/60",
          appearance === "dashboard" && "bg-primary p-6 text-primary-foreground sm:p-8",
          className,
        )}
      >
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            {eyebrow && (
              <PageEyebrow className={appearance === "dashboard" ? "text-primary-foreground" : undefined}>
                {eyebrow}
              </PageEyebrow>
            )}
            <PageTitle id={titleId} className={cn("mt-2", appearance === "dashboard" && "text-primary-foreground")}>
              {title}
            </PageTitle>
            {subtitle && (
              <Typography
                as="div"
                variant="body"
                tone={appearance === "dashboard" ? undefined : "muted"}
                className={cn("mt-2 max-w-3xl", appearance === "dashboard" && "text-primary-foreground")}
              >
                {subtitle}
              </Typography>
            )}
          </div>
          {actions && <Inline className="max-w-full">{actions}</Inline>}
        </div>
        {children}
      </header>
    </>
  );
}
