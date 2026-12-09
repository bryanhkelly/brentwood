import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cardFooterClass, cardSurfaceClass } from "./card-foundation";
import { cn } from "../../lib/utils";
import { PageTitle } from "./page-frame";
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
        <nav aria-label={strings.shell.breadcrumb} className="mb-2 text-xs text-muted-foreground sm:mb-4">
          {breadcrumbs}
        </nav>
      )}
      {presentation === "profile" && coverImageSrc && (
        <div className="mb-3 overflow-hidden border border-border bg-muted sm:mb-6">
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
          "flex min-w-0 flex-wrap items-start gap-3 sm:gap-6",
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
          {eyebrow && <span className="sr-only">{eyebrow}</span>}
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
  orientation?: "vertical" | "horizontal";
  size?: "sm" | "md" | "lg" | "xl";
  shape?: "auto" | "square";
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
  const {
    title,
    subtitle,
    meta,
    status,
    leading,
    children,
    openLabel = strings.records.open,
    className,
    presentation = "summary",
    orientation = presentation === "compact" ? "horizontal" : "vertical",
    size = presentation === "compact" || props.density === "compact" ? "sm" : "md",
    shape = "auto",
  } = props;
  const Heading = props.headingLevel ?? (presentation === "summary" ? "h2" : "h3");
  const navigable =
    (presentation !== "rich" || props.navigation === "card") &&
    !!(props.href || props.renderLink) &&
    !props.actions &&
    !props.headerActions;
  const horizontal = orientation === "horizontal" && shape !== "square";
  const spacing = {
    sm: "gap-2 p-2",
    md: "gap-3 p-4",
    lg: "gap-4 p-6",
    xl: "gap-5 p-8",
  }[size];
  const cardClassName = cn(
    cardSurfaceClass(navigable ? "interactive" : "static"),
    "v7-entity-card flex h-full w-full flex-col",
    horizontal && "v7-card-horizontal",
    shape === "square" && "aspect-square",
    navigable && "group hover:border-primary v7-focus-boundary",
    className,
  );
  const media = props.coverImageSrc || props.visual;
  const body = (
    <>
      {media && (
        <div
          data-card-media=""
          className={cn("min-w-0 overflow-hidden bg-muted", horizontal ? "v7-card-side-media" : "w-full")}
        >
          {props.coverImageSrc && (
            <img
              src={props.coverImageSrc}
              alt=""
              className={cn(
                "block w-full",
                props.coverPresentation === "banner" ? "aspect-[3/1]" : "aspect-video",
                props.coverImageFit === "contain" ? "object-contain" : "object-cover",
              )}
            />
          )}
          {props.visual && <div className="flex justify-center p-3">{props.visual}</div>}
        </div>
      )}
      <div className={cn("flex min-w-0 flex-1 flex-col", spacing)}>
        {!navigable && props.headerActions && (
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-1">{props.headerActions}</div>
        )}
        <div className="flex min-w-0 items-start gap-3">
          {leading && <div className="shrink-0">{leading}</div>}
          <div className="min-w-0 flex-1 wrap-break-word">
            {props.eyebrow && <span className="sr-only">{props.eyebrow}</span>}
            <Typography as={Heading} variant={size === "lg" || size === "xl" ? "section" : "subheading"}>
              {props.href && !navigable ? (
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
        {!!props.facts?.length && <RecordFacts items={props.facts} columns={1} density="compact" />}
        {(meta || navigable || props.actions) && (
          <div className={cardFooterClass} data-card-footer="">
            {meta && <div className="me-auto min-w-0 flex-1 wrap-break-word text-xs text-muted-foreground">{meta}</div>}
            {navigable && (
              <span className="flex shrink-0 items-center gap-1 text-primary" aria-hidden="true">
                {presentation === "summary" && <span className="text-xs font-semibold">{openLabel}</span>}
                <ChevronRight className="size-5" />
              </span>
            )}
            {!navigable && props.actions && (
              <div
                data-entity-card-actions=""
                className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-2"
              >
                {props.actions}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
  if (navigable && props.renderLink) return props.renderLink({ className: cardClassName, children: body });
  if (navigable && props.href) {
    return (
      <a
        href={props.href}
        className={cardClassName}
        data-entity-card={presentation}
        data-card-navigation=""
        data-card-orientation={orientation}
        data-card-size={size}
        data-card-shape={shape}
      >
        <span className="sr-only">{openLabel} </span>
        {body}
      </a>
    );
  }
  return (
    <article
      className={cardClassName}
      data-entity-card={presentation}
      data-card-orientation={orientation}
      data-card-size={size}
      data-card-shape={shape}
    >
      {body}
    </article>
  );
}

/** Role-neutral identity projection. The caller supplies only authorized information and actions. */
export function PersonCard({
  name,
  photoSrc,
  roles,
  detail,
  size = "md",
  ...props
}: Omit<EntityCardBaseProps, "title" | "leading" | "subtitle" | "presentation" | "className"> & {
  name: string;
  photoSrc?: string;
  roles?: readonly string[];
  detail?: React.ReactNode;
  href?: string;
}) {
  return (
    <EntityCard
      {...props}
      presentation="rich"
      size={size}
      title={name}
      subtitle={roles?.length ? roles.join(" · ") : detail}
      leading={
        <Avatar name={name} photoSrc={photoSrc} size={size === "lg" || size === "xl" ? "profile" : "standard"} />
      }
    />
  );
}

/** Bounded collection tracks stay stable when results are filtered or sparse. */
export function CardCollection({
  size = "md",
  children,
  label,
  mobilePaging,
}: {
  size?: "sm" | "md" | "lg" | "xl";
  children: React.ReactNode;
  label?: string;
  mobilePaging?: string;
}) {
  return (
    <Grid data-card-collection={size} aria-label={label} mobilePaging={mobilePaging}>
      {children}
    </Grid>
  );
}
