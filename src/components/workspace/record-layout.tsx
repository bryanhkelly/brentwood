import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";
import { PageEyebrow, PageTitle } from "./page-frame";
import { Avatar, DetailNavigation } from "./workspace-panel";
import { Grid, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { Link } from "../ui/link";
import { useBrentwood } from "../ui/provider";

/** Attribution is an independent navigation target, never an institution switch. */
export function RecordAttribution({ name, href, imageSrc }: { name: string; href?: string; imageSrc?: string }) {
  const content = imageSrc ? (
    <span className="inline-flex max-w-full items-center gap-2 align-middle">
      <img src={imageSrc} alt="" className="size-6 shrink-0 border border-border bg-card object-contain" />
      <span className="min-w-0 wrap-break-word">{name}</span>
    </span>
  ) : (
    name
  );
  return href ? (
    <Link variant="entity" href={href}>
      {content}
    </Link>
  ) : (
    <>{content}</>
  );
}

/** Route-stable, entity-first record view. The route owns the data and permissions. */
export function RecordHeader({
  eyebrow,
  title,
  titleId,
  subtitle,
  leading,
  identity,
  metadata,
  summary,
  status,
  actions,
  breadcrumbs,
  className,
  focusOnMount = false,
  presentation = "compact",
  coverImageSrc,
  coverImageFit = "cover",
}: {
  eyebrow?: string;
  title: string;
  titleId?: string;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  identity?: {
    kind: "person" | "organization" | "site" | "program" | "class" | "deployment" | "event" | "study-group" | "course";
    imageSrc?: string;
  };
  metadata?: readonly RecordFact[];
  summary?: readonly { id: string; label: string; value: string; detail?: string }[];
  status?: React.ReactNode;
  actions?: React.ReactNode;
  breadcrumbs?: React.ReactNode;
  className?: string;
  focusOnMount?: boolean;
  presentation?: "compact" | "profile";
  /** Decorative, authorized entity artwork. No image is fabricated when absent. */
  coverImageSrc?: string;
  coverImageFit?: "cover" | "contain";
}) {
  const { strings } = useBrentwood();
  const titleRef = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    if (focusOnMount) titleRef.current?.focus({ preventScroll: true });
  }, [focusOnMount, title]);
  return (
    <header
      data-record-presentation={presentation}
      className={cn(
        "min-w-0 border-b border-border pb-5",
        presentation === "profile" && "border bg-card p-3 sm:p-6",
        className,
      )}
    >
      {breadcrumbs && (
        <nav aria-label={strings.shell.breadcrumb} className="mb-4 text-xs text-muted-foreground">
          {breadcrumbs}
        </nav>
      )}
      {presentation === "profile" && coverImageSrc && (
        <div className="mb-6 overflow-hidden border border-border bg-muted">
          <img
            src={coverImageSrc}
            alt=""
            className={cn(
              "block h-28 w-full sm:h-44 lg:h-52",
              coverImageFit === "contain" ? "object-contain" : "object-cover",
            )}
          />
        </div>
      )}
      <div
        className={cn(
          "flex min-w-0 flex-wrap items-start gap-4 sm:gap-6",
          presentation === "compact" && "sm:flex-nowrap",
        )}
      >
        {(identity || leading) && (
          <div className="shrink-0" data-record-identity="">
            {identity ? (
              <Avatar
                name={title}
                photoSrc={identity.imageSrc}
                size="record"
                shape={identity.kind === "person" ? "circle" : "square"}
                fallbackIcon={
                  identity.kind === "person"
                    ? undefined
                    : identity.kind === "deployment"
                      ? "program"
                      : identity.kind === "event"
                        ? "calendar"
                        : identity.kind === "study-group"
                          ? "people"
                          : identity.kind === "course"
                            ? "class"
                            : identity.kind
                }
                photoFit={identity.kind === "organization" ? "contain" : "cover"}
              />
            ) : (
              leading
            )}
          </div>
        )}
        <div className="min-w-0 flex-1 basis-40 wrap-break-word">
          {eyebrow && <PageEyebrow className="mb-2">{eyebrow}</PageEyebrow>}
          <PageTitle
            ref={titleRef}
            id={titleId}
            data-variant="record"
            data-arrival-focus={focusOnMount ? "" : undefined}
            tabIndex={focusOnMount ? -1 : undefined}
          >
            {title}
          </PageTitle>
          {subtitle && <div className="mt-2 text-sm leading-6 text-muted-foreground">{subtitle}</div>}
          {status && <div className="mt-2 flex flex-wrap items-center gap-2">{status}</div>}
          {!!metadata?.length && (
            <dl className="mt-3 flex min-w-0 flex-wrap gap-x-5 gap-y-2 text-sm">
              {metadata.map((fact, index) => (
                <div key={fact.id ?? index} className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                  <dd className="mt-0.5 wrap-break-word">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {actions && (
          <div
            role="group"
            aria-label={strings.records.actions}
            className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:max-w-[40%] sm:justify-end"
          >
            {actions}
          </div>
        )}
      </div>
      {!!summary?.length && (
        <Grid columns={4} aria-label="Profile summary" className="mt-3 sm:mt-5">
          {summary.map((metric) => (
            <Surface key={metric.id} tone="panel" padding="standard">
              <Stack gap="compact">
                <Typography as="p" variant="caption" tone="muted">
                  {metric.label}
                </Typography>
                <Typography as="p" variant="metric">
                  {metric.value}
                </Typography>
                {metric.detail && (
                  <Typography as="p" variant="caption" tone="muted">
                    {metric.detail}
                  </Typography>
                )}
              </Stack>
            </Surface>
          ))}
        </Grid>
      )}
    </header>
  );
}

export function RecordLayout({
  header,
  navigation,
  main,
  rail,
  activity,
  railLabel: railLabelProp,
  activityLabel: activityLabelProp,
  className,
}: {
  header: React.ReactNode;
  navigation?: React.ReactNode;
  main: React.ReactNode;
  rail?: React.ReactNode;
  activity?: React.ReactNode;
  railLabel?: string;
  activityLabel?: string;
  className?: string;
}) {
  const { strings } = useBrentwood();
  const activityLabel = activityLabelProp ?? strings.records.activity;
  const railLabel = railLabelProp ?? strings.records.relatedContext;
  return (
    <div className={cn("can-record-layout min-w-0 space-y-3", className)}>
      {header}
      {navigation && (
        <DetailNavigation label={strings.records.sections} variant="record">
          {navigation}
        </DetailNavigation>
      )}
      <div className="can-record-grid grid min-w-0 items-start gap-3" data-rail={!!rail}>
        <div className="min-w-0 space-y-3">{main}</div>
        {rail && (
          <aside aria-label={railLabel} className="min-w-0 space-y-3">
            {rail}
          </aside>
        )}
      </div>
      {activity && (
        <section aria-label={activityLabel} className="border border-border bg-card p-5">
          {activity}
        </section>
      )}
    </div>
  );
}

export interface RecordFact {
  /** Human-readable fact name. Values always come from the owning route's authorized reader. */
  label: string;
  value: React.ReactNode;
  /** Stable identity when multiple facts share a label or values reorder. */
  id?: string;
}

/** Compact semantic record metadata, not a metric dashboard or editable form. */
export function RecordFacts({
  items,
  columns = 2,
  variant = "plain",
  density = "standard",
  label,
  className,
}: {
  items: readonly RecordFact[];
  columns?: 1 | 2 | 3;
  /** Tile presentation for concise record evidence states, not dashboard metrics. */
  variant?: "plain" | "tiles" | "inline";
  density?: "standard" | "compact";
  label?: string;
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <dl
      aria-label={label}
      className={cn(
        "min-w-0 text-sm",
        variant === "inline" ? "flex flex-wrap items-center" : "grid",
        density === "compact" ? "gap-2" : "gap-4",
        variant !== "inline" && columns === 2 && "sm:grid-cols-2",
        variant !== "inline" && columns === 3 && "sm:grid-cols-3",
        className,
      )}
    >
      {items.map((item, index) => (
        <div
          key={item.id ?? `${item.label}:${index}`}
          className={cn(
            "min-w-0",
            variant === "tiles" && "border border-border bg-card p-3",
            variant === "inline" && "flex flex-wrap items-baseline gap-2",
          )}
        >
          <dt className="text-xs text-muted-foreground">{item.label}</dt>
          <dd
            className={cn(
              "min-w-0 wrap-break-word text-foreground",
              variant !== "inline" && "mt-1",
              variant === "tiles" && "font-semibold",
            )}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

type EntityCardLinkProps = {
  className: string;
  children: React.ReactNode;
};

type EntityCardBaseProps = {
  title: string;
  subtitle?: React.ReactNode;
  meta?: React.ReactNode;
  status?: React.ReactNode;
  leading?: React.ReactNode;
  children?: React.ReactNode;
  openLabel?: string;
  className?: string;
  /** Rich previews expose independently navigable relationships and commands. */
  presentation?: "summary" | "rich" | "compact";
  /** Compact spacing for rich previews in a contextual rail. */
  density?: "compact" | "standard";
  /** Rich cards with a single destination may use a whole-card link; content must be noninteractive. */
  navigation?: "card";
  eyebrow?: string;
  facts?: readonly RecordFact[];
  actions?: React.ReactNode;
  /** Secondary commands, separate from the primary action in the footer. */
  headerActions?: React.ReactNode;
  coverImageSrc?: string;
  /** Media cards preserve a standard visual area; banners retain the compact institutional treatment. */
  coverPresentation?: "banner" | "media";
  coverImageFit?: "cover" | "contain";
  /** Entity-specific visual artwork, independent of the surrounding card chrome. */
  visual?: React.ReactNode;
  headingLevel?: "h2" | "h3" | "h4";
};

type EntityCardProps = EntityCardBaseProps &
  (
    | { href: string; renderLink?: never }
    | { href?: never; renderLink: (props: EntityCardLinkProps) => React.ReactNode }
    | { presentation: "rich"; href?: string; renderLink?: never }
  );

export function EntityCard(props: EntityCardProps) {
  const { strings } = useBrentwood();
  const { title, subtitle, meta, status, leading, children, openLabel = strings.records.open, className } = props;
  if (props.presentation === "compact") {
    const Heading = props.headingLevel ?? "h3";
    const body = (
      <>
        {leading && <div className="shrink-0 self-start">{leading}</div>}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="min-w-0 wrap-break-word">
            <Typography as={Heading} variant="subheading">
              {title}
            </Typography>
            {subtitle && <div className="mt-0.5 text-xs text-muted-foreground">{subtitle}</div>}
          </div>
          {status && <div className="flex flex-wrap gap-2">{status}</div>}
          {children}
          {meta && (
            <Typography as="p" variant="caption" tone="muted">
              {meta}
            </Typography>
          )}
        </div>
        <ChevronRight
          aria-hidden="true"
          className="size-5 shrink-0 self-center text-muted-foreground group-hover:text-primary"
        />
      </>
    );
    const cardClassName = cn(
      "group flex min-w-0 max-w-sm items-start gap-3 border border-border/70 bg-card p-4 transition-colors hover:border-primary v7-focus-boundary",
      className,
    );
    if (props.renderLink) return props.renderLink({ className: cardClassName, children: body });
    if (props.href)
      return (
        <a href={props.href} className={cardClassName} data-entity-card="compact">
          <span className="sr-only">{openLabel} </span>
          {body}
        </a>
      );
    throw new Error("Compact EntityCard requires either href or renderLink.");
  }
  if (props.presentation === "rich" && !props.renderLink) {
    const Heading = props.headingLevel ?? "h3";
    const cardNavigation = props.navigation === "card" && !!props.href;
    const cardClassName = cn(
      "flex min-w-0 flex-col overflow-hidden border border-border/70 bg-card transition-colors",
      cardNavigation ? "group hover:border-primary v7-focus-boundary" : "hover:border-border",
      className,
    );
    const body = (
      <>
        {props.coverImageSrc && (
          <img
            src={props.coverImageSrc}
            alt=""
            className={cn(
              "w-full border-b border-border bg-muted",
              props.coverPresentation === "media" ? "aspect-video" : "aspect-[3/1]",
              props.coverImageFit === "contain" ? "object-contain" : "object-cover",
            )}
          />
        )}
        {props.visual && (
          <div className="flex justify-center border-b border-border/70 bg-muted/30 px-4 py-5">{props.visual}</div>
        )}
        <div className={cn("flex min-w-0 flex-1 flex-col gap-3", props.density === "compact" ? "p-3" : "p-4 sm:p-5")}>
          {!cardNavigation && props.headerActions && (
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-1">
              {props.eyebrow ? (
                <Typography as="p" variant="caption" tone="muted">
                  {props.eyebrow}
                </Typography>
              ) : (
                <span />
              )}
              <div className="ml-auto flex items-center gap-1">{props.headerActions}</div>
            </div>
          )}
          <div className="flex min-w-0 items-start gap-3">
            {leading && <div className="shrink-0">{leading}</div>}
            <div className="min-w-0 flex-1 wrap-break-word">
              {props.eyebrow && (cardNavigation || !props.headerActions) && (
                <Typography as="p" variant="caption" tone="muted">
                  {props.eyebrow}
                </Typography>
              )}
              <Typography as={Heading} variant="subheading">
                {props.href && !cardNavigation ? (
                  <Link variant="entity" href={props.href}>
                    {title}
                  </Link>
                ) : (
                  title
                )}
              </Typography>
              {subtitle && <div className="mt-1 text-sm leading-5 text-muted-foreground">{subtitle}</div>}
            </div>
          </div>
          {status && <div className="flex flex-wrap gap-2">{status}</div>}
          {children && <div className="min-w-0 wrap-break-word text-sm leading-6">{children}</div>}
          {props.facts && props.facts.length > 0 && <RecordFacts items={props.facts} columns={1} density="compact" />}
          {cardNavigation ? (
            <div className="mt-auto flex min-w-0 items-center justify-end gap-3">
              {meta && <div className="min-w-0 flex-1 wrap-break-word text-xs text-muted-foreground">{meta}</div>}
              <ChevronRight
                aria-hidden="true"
                className="size-5 shrink-0 text-muted-foreground group-hover:text-primary"
              />
            </div>
          ) : (
            meta && <div className="mt-auto min-w-0 wrap-break-word text-xs text-muted-foreground">{meta}</div>
          )}
          {!cardNavigation && props.actions && (
            <div
              data-entity-card-actions=""
              className="mt-auto flex min-w-0 flex-wrap items-center justify-end gap-2 border-t border-border/70 pt-3"
            >
              {props.actions}
            </div>
          )}
        </div>
      </>
    );
    return cardNavigation ? (
      <a href={props.href} data-entity-card="rich" data-card-navigation="" className={cardClassName}>
        <span className="sr-only">{openLabel} </span>
        {body}
      </a>
    ) : (
      <article data-entity-card="rich" className={cardClassName}>
        {body}
      </article>
    );
  }
  const body = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 px-5 py-5">
        <div className="flex min-w-0 items-start gap-3">
          {leading}
          <div className="min-w-0">
            <h2 className="text-base font-semibold">{title}</h2>
            {subtitle && <div className="mt-1 text-sm text-muted-foreground">{subtitle}</div>}
          </div>
        </div>
        {status}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {children && <div className="text-sm text-muted-foreground">{children}</div>}
        <div
          className={cn(
            "mt-auto flex items-center justify-between border-t border-border pt-4 text-xs",
            !meta && "justify-end",
          )}
        >
          {meta && <div className="min-w-0 text-muted-foreground">{meta}</div>}
          <span className="shrink-0 font-semibold text-primary" aria-hidden="true">
            {openLabel} →
          </span>
        </div>
      </div>
    </>
  );
  const cardClassName = cn(
    "can-entity-card flex min-h-40 min-w-0 flex-col overflow-hidden border border-border/70 bg-card shadow-sm v7-focus-boundary",
    className,
  );
  if ("renderLink" in props && props.renderLink) {
    return props.renderLink({ className: cardClassName, children: body });
  }
  if ("href" in props && props.href) {
    return (
      <a href={props.href} className={cardClassName}>
        {body}
      </a>
    );
  }
  throw new Error("EntityCard requires either href or renderLink.");
}
