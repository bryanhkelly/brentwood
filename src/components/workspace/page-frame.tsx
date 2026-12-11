import * as React from "react";

import { foundationClassName, foundationStyle } from "../../lib/foundation-style";
import { cn } from "../../lib/utils";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { HeaderActions, HeaderNavigation } from "./header-foundation";
import { HomePresentationContext } from "./home-presentation-context";

export type PageWidth = "reading" | "standard" | "wide" | "dashboard";

/**
 * The only element that may render a workspace `<main>`. It applies the shell
 * gutter (16px tablet/desktop, 12px mobile). Wide workspaces expand before centering at their maximum;
 * reading pages center by default and standard pages retain their start alignment.
 */
export function PageFrame({
  width = "standard",
  alignment = width === "standard" ? "start" : "center",
  className,
  frameClassName,
  children,
  tabIndex = -1,
  ...props
}: React.ComponentProps<"main"> & { width?: PageWidth; alignment?: "start" | "center"; frameClassName?: string }) {
  const home = React.useContext(HomePresentationContext);
  return (
    <main
      {...props}
      data-dashboard-page={home || width === "dashboard" ? "" : undefined}
      tabIndex={tabIndex}
      className={cn("can-page", className)}
    >
      <div data-width={width} data-alignment={alignment} className={cn("can-page-frame", frameClassName)}>
        {children}
      </div>
    </main>
  );
}

/** Small uppercase section label above a page or record title. Brand lives in the shell, not here. */
export function PageEyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return <p {...props} className={cn("can-eyebrow", className)} />;
}

/** The page role, owned here: className and style may place the title but not restyle its type. */
export function PageTitle({ className, style, tabIndex = -1, children, ...props }: React.ComponentProps<"h1">) {
  return (
    <h1
      {...props}
      style={foundationStyle("PageTitle", style)}
      tabIndex={tabIndex}
      data-arrival-focus={tabIndex === -1 ? "" : undefined}
      data-type="page"
      className={cn("can-page-title", foundationClassName("PageTitle", className))}
    >
      {children}
    </h1>
  );
}

export function PageHeader({
  title,
  titleId,
  subtitle,
  actions,
  breadcrumbs,
  className,
  children,
  appearance = "standard",
  guidanceId,
}: {
  appearance?: "standard" | "dashboard";
  guidanceId?: string;
  /** Retained for compatibility; primary workspace headings omit redundant eyebrows. */
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  titleId?: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  breadcrumbs?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  const home = React.useContext(HomePresentationContext);
  if (home) {
    return (
      <>
        <header className="can-home-hero" data-wallpaper={home.wallpaper} data-guidance-id={guidanceId}>
          <div className="can-home-hero-copy">
            <PageEyebrow>{home.date}</PageEyebrow>
            <p className="can-home-greeting">{home.greeting}</p>
            <PageTitle id={titleId} className="sr-only">
              {title}
            </PageTitle>
            {subtitle && (
              <Typography as="div" variant="body" tone="inherit">
                {subtitle}
              </Typography>
            )}
            {home.editorial}
            {actions && <Inline>{actions}</Inline>}
            {children}
          </div>
        </header>
      </>
    );
  }
  return (
    <>
      <HeaderNavigation>{breadcrumbs}</HeaderNavigation>
      <header
        data-appearance={appearance}
        data-guidance-id={guidanceId}
        className={cn(
          "@container/page-header can-workspace-header min-w-0 border-b border-border/60",
          appearance === "dashboard" && "bg-primary p-6 text-primary-foreground sm:p-8",
          className,
        )}
      >
        <div className="flex min-w-0 flex-wrap items-start gap-[var(--space-standard)]">
          <div className="min-w-0 flex-1 basis-40 [overflow-wrap:anywhere]">
            <PageTitle id={titleId}>{title}</PageTitle>
            {subtitle && (
              <Typography
                as="div"
                variant="body"
                tone={appearance === "dashboard" ? "inherit" : "muted"}
                className="mt-[var(--space-compact)] max-w-3xl"
              >
                {subtitle}
              </Typography>
            )}
          </div>
          <HeaderActions>{actions}</HeaderActions>
        </div>
        {children}
      </header>
    </>
  );
}
