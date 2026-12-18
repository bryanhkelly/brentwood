import * as React from "react";

import { foundationClassName, foundationStyle } from "../../lib/foundation-style";
import { cn } from "../../lib/utils";
import { Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { HeaderActions, HeaderNavigation, HeaderRow } from "./header-foundation";
import { HomePresentationContext } from "./home-presentation-context";

export type PageWidth = "reading" | "standard" | "wide" | "dashboard";

/**
 * The frame contract every complete product page accepts. `frameId` becomes the id of the page's
 * `PageFrame` `<main>`, so a host can point a skip link at it (Becomuna passes `main-content`).
 * Pages extend this type rather than redeclaring the prop; each keeps its own default id and width.
 */
export type PageFrameOptions = {
  /** Id of the page's `<main>`, the target of the host's skip link. */
  frameId?: string;
};

/**
 * The frame contract for pages whose host chooses the frame width, such as an analytical page
 * that a host shows in the dashboard frame. Pages that own their width extend `PageFrameOptions`.
 */
export type PageFrameWidthOptions = PageFrameOptions & {
  /** Frame width; each page documents its own default. */
  width?: PageWidth;
};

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
  eyebrow,
  actions,
  breadcrumbs,
  className,
  children,
  appearance = "standard",
  presentation = "standard",
  guidanceId,
}: {
  appearance?: "standard" | "dashboard";
  presentation?: "standard" | "collection" | "focused";
  guidanceId?: string;
  title: React.ReactNode;
  titleId?: string;
  subtitle?: React.ReactNode;
  /** Short label above the title, retained for existing workspace pages. */
  eyebrow?: React.ReactNode;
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
        data-header-presentation={presentation}
        data-guidance-id={guidanceId}
        className={cn(
          "@container/page-header can-workspace-header min-w-0 border-b border-border/60",
          appearance === "dashboard" && "bg-primary p-6 text-primary-foreground sm:p-8",
          className,
        )}
      >
        <HeaderRow actions={<HeaderActions>{actions}</HeaderActions>}>
          {eyebrow ? <PageEyebrow>{eyebrow}</PageEyebrow> : null}
          <PageTitle id={titleId} data-variant={presentation === "focused" ? "record" : undefined}>
            {title}
          </PageTitle>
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
        </HeaderRow>
        {children}
      </header>
    </>
  );
}
