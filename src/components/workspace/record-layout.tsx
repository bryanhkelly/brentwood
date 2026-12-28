import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cardFooterClass, cardSpacing, cardSurfaceClass } from "./card-foundation";
import { OperationalMetricCard } from "./metric-card-layout";
import { cn } from "../../lib/utils";
import { PageEyebrow, PageTitle } from "./page-frame";
import { Avatar, DetailNavigation } from "./workspace-panel";
import { Grid } from "../ui/layout";
import {
  HeaderActions,
  HeaderNavigation,
  HeaderRow,
  identityFallbackIcon,
  type RecordIdentityKind,
} from "./header-foundation";
import { Typography } from "../ui/typography";
import { Link } from "../ui/link";
import { useScopedBrentwood } from "../ui/core-context";
import { recordsStrings } from "../ui/pattern-strings";
import { RailLayout } from "./rail-layout";
import { MediaImage, type MediaFit, type MediaFocalPoint } from "./media-image";

const scopedStrings = { records: recordsStrings };

/** Attribution is an independent navigation target, never an institution switch. */
export function RecordAttribution({ name, href, imageSrc }: { name: string; href?: string; imageSrc?: string }) {
  const content = imageSrc ? (
    <span className="inline-flex max-w-full items-center gap-[var(--space-compact)] align-middle">
      <MediaImage
        src={imageSrc}
        alt=""
        fit="contain"
        width={24}
        height={24}
        className="size-6 shrink-0 border border-border bg-card"
      />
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

/** Decorative: the header text always states the full date and time. */
function DateTile({ month, day }: { month: string; day: string }) {
  return (
    <span
      aria-hidden="true"
      data-record-date=""
      className="flex size-20 flex-col items-center justify-center border border-border bg-card sm:size-28"
    >
      <Typography variant="label" weight="strong" tone="inherit" className="text-primary">
        {month}
      </Typography>
      <Typography variant="metric">{day}</Typography>
    </span>
  );
}

/** Route-stable, entity-first record view. The route owns the data and permissions. */
export function RecordHeader({
  title,
  titleId,
  eyebrow,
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
  coverFocalPoint,
  coverEditorial,
  brandAccent,
  navigation,
}: {
  title: string;
  titleId?: string;
  /** Short label above the title, retained for existing record pages. */
  eyebrow?: React.ReactNode;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  identity?: {
    kind: RecordIdentityKind;
    imageSrc?: string;
    /** Scheduled events lead with their localized month and day instead of artwork. */
    date?: { month: string; day: string };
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
  coverImageFit?: MediaFit;
  /** Image-space percentages supplied by the authorized asset projection. */
  coverFocalPoint?: MediaFocalPoint;
  /** Optional editorial copy, distinct from the entity title. */
  coverEditorial?: string;
  /** Optional authorized decorative sRGB accent; never applied to text, actions or statuses. */
  brandAccent?: string;
  /** Section tabs attached to the base of a profile header. */
  navigation?: React.ReactNode;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const titleRef = React.useRef<HTMLHeadingElement>(null);
  const [failedCoverSrc, setFailedCoverSrc] = React.useState<string>();
  const profile = presentation === "profile";
  const hasCover = profile && !!coverImageSrc && failedCoverSrc !== coverImageSrc;
  const editorialCopy = coverEditorial?.trim();
  const editorial = profile && editorialCopy !== title.trim() ? editorialCopy : undefined;
  const personal = identity?.kind === "person";
  const institutional = identity?.kind === "organization" || identity?.kind === "site";
  const accent = profile && !hasCover && brandAccent && /^#[0-9a-f]{6}$/i.test(brandAccent) ? brandAccent : undefined;
  React.useEffect(() => {
    if (focusOnMount) titleRef.current?.focus({ preventScroll: true });
  }, [focusOnMount, title]);
  return (
    <header
      data-record-presentation={presentation}
      data-record-kind={identity?.kind}
      className={cn(
        "@container/page-header min-w-0",
        !profile && "border-b border-border pb-[var(--space-standard)]",
        className,
      )}
    >
      <HeaderNavigation>{breadcrumbs}</HeaderNavigation>
      <div className={cn(profile && "border border-border bg-card")}>
        {accent && (
          <div
            aria-hidden="true"
            data-record-brand-accent=""
            className="h-1 w-full"
            style={{ backgroundColor: accent }}
          />
        )}
        {hasCover && (
          <div data-record-cover="" className="min-w-0 overflow-hidden bg-muted">
            <MediaImage
              key={coverImageSrc}
              src={coverImageSrc}
              alt=""
              fit={coverImageFit}
              focalPoint={coverFocalPoint}
              fallback={null}
              onError={() => setFailedCoverSrc(coverImageSrc)}
              className={cn(
                "h-28 w-full",
                personal
                  ? "@lg/page-header:h-36"
                  : institutional
                    ? "@lg/page-header:h-44 @3xl/page-header:h-52"
                    : "@lg/page-header:h-48 @3xl/page-header:h-60",
              )}
            />
          </div>
        )}
        <div className={cn(profile && "p-[var(--space-standard)] sm:px-[var(--space-relaxed)]")}>
          <HeaderRow
            identity={
              (identity || leading) && (
                <div
                  className={cn(
                    "shrink-0",
                    hasCover && identity && "relative mt-[calc(-1*(var(--space-section)+var(--space-standard)))]",
                  )}
                  data-record-identity=""
                >
                  {identity?.date ? (
                    <DateTile {...identity.date} />
                  ) : identity ? (
                    <Avatar
                      name={title}
                      photoSrc={identity.imageSrc}
                      size={profile && (personal || institutional) ? "record" : "profile"}
                      shape={personal ? "circle" : "square"}
                      fallbackIcon={identityFallbackIcon(identity.kind)}
                      photoFit={institutional ? "contain" : "cover"}
                    />
                  ) : (
                    leading
                  )}
                </div>
              )
            }
            actions={<HeaderActions label={strings.records.actions}>{actions}</HeaderActions>}
          >
            {eyebrow ? <PageEyebrow>{eyebrow}</PageEyebrow> : null}
            <PageTitle
              ref={titleRef}
              id={titleId}
              data-variant="record"
              data-arrival-focus={focusOnMount ? "" : undefined}
              tabIndex={focusOnMount ? -1 : undefined}
            >
              {title}
            </PageTitle>
            {subtitle && (
              <Typography as="div" tone="muted" className="mt-[var(--space-compact)]">
                {subtitle}
              </Typography>
            )}
            {editorial && (
              <Typography
                as="div"
                data-record-editorial=""
                variant="reading"
                className="mt-[var(--space-compact)] wrap-break-word"
              >
                {editorial}
              </Typography>
            )}
            {status && (
              <div className="mt-[var(--space-compact)] flex flex-wrap items-center gap-[var(--space-compact)]">
                {status}
              </div>
            )}
            {!!metadata?.length && (
              <dl className="mt-[var(--space-standard)] flex min-w-0 flex-wrap gap-x-[var(--space-relaxed)] gap-y-[var(--space-compact)]">
                {metadata.map((fact, index) => (
                  <div key={fact.id ?? index} className="min-w-0">
                    <dt className="v7-type" data-type="caption" data-tone="muted">
                      {fact.label}
                    </dt>
                    <dd className="v7-type mt-0.5 wrap-break-word" data-type="body">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </HeaderRow>
          {!!summary?.length && (
            <div className="mt-[var(--space-standard)] sm:mt-[var(--space-relaxed)]">
              <CardCollection arrangement="fill" size="sm" label="Profile summary">
                {summary.map((metric) => (
                  <OperationalMetricCard
                    key={metric.id}
                    label={metric.label}
                    value={metric.value}
                    hint={metric.detail}
                  />
                ))}
              </CardCollection>
            </div>
          )}
        </div>
        {profile && navigation && (
          <div
            data-record-navigation=""
            className="border-t border-border px-[var(--space-compact)] sm:px-[var(--space-standard)]"
          >
            {navigation}
          </div>
        )}
      </div>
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
  const { strings } = useScopedBrentwood(scopedStrings);
  const activityLabel = activityLabelProp ?? strings.records.activity;
  const railLabel = railLabelProp ?? strings.records.relatedContext;
  return (
    <div className={cn("min-w-0 space-y-[var(--space-standard)]", className)}>
      {header}
      {navigation && (
        <DetailNavigation label={strings.records.sections} variant="record">
          {navigation}
        </DetailNavigation>
      )}
      <RailLayout railLabel={railLabel} rail={rail && <div className="space-y-[var(--space-standard)]">{rail}</div>}>
        <div className="space-y-[var(--space-standard)]">{main}</div>
      </RailLayout>
      {activity && (
        <section aria-label={activityLabel} className="border border-border bg-card p-[var(--space-relaxed)]">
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
        "min-w-0",
        variant === "inline" ? "flex flex-wrap items-center" : "grid",
        density === "compact" ? "gap-[var(--space-compact)]" : "gap-[var(--space-standard)]",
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
            variant === "tiles" && "border border-border bg-card p-[var(--space-standard)]",
            variant === "inline" && "flex flex-wrap items-baseline gap-[var(--space-compact)]",
          )}
        >
          <dt className="v7-type" data-type="caption" data-tone="muted">
            {item.label}
          </dt>
          <dd
            data-type="body"
            data-tone="default"
            data-weight={variant === "tiles" ? "strong" : undefined}
            className={cn("v7-type min-w-0 wrap-break-word", variant !== "inline" && "mt-1")}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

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
  /** Whole-card links are opt-in and must contain only noninteractive content. */
  navigation?: "card" | "title";
  eyebrow?: string;
  facts?: readonly RecordFact[];
  actions?: React.ReactNode;
  /** Secondary commands such as save and share. They lead the footer so the title keeps the top line. */
  headerActions?: React.ReactNode;
  coverImageSrc?: string;
  mediaAspect?: "wide" | "banner";
  coverImageFit?: MediaFit;
  /** Image-space percentages that stay in view when the image is cropped, such as a face. */
  coverFocalPoint?: MediaFocalPoint;
  /** A quiet icon that keeps the media area when this card has no image but its neighbors do. */
  coverFallback?: React.ReactNode;
  /** Entity-specific visual artwork, independent of the surrounding card chrome. */
  visual?: React.ReactNode;
  headingLevel?: "h2" | "h3" | "h4";
  /**
   * Fixed anatomy for collections that must share one card size: the title keeps two lines and the
   * subtitle one, each truncating beyond that, and the collection gives every row the same height.
   */
  uniform?: boolean;
};

type EntityCardProps = EntityCardBaseProps & { href?: string };

export function EntityCard(props: EntityCardProps) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const {
    title,
    subtitle,
    meta,
    status,
    leading,
    children,
    openLabel = strings.records.open,
    orientation = "vertical",
    size = "md",
    shape = "auto",
  } = props;
  const Heading = props.headingLevel ?? "h3";
  const navigable = props.navigation === "card" && !!props.href && !props.actions && !props.headerActions;
  const horizontal = orientation === "horizontal" && shape !== "square";
  const spacing = cardSpacing[size];
  const cardClassName = cn(
    cardSurfaceClass(navigable ? "interactive" : "static"),
    "v7-entity-card flex h-full w-full flex-col",
    horizontal && "v7-card-horizontal",
    shape === "square" && "aspect-square",
    navigable && "group hover:border-primary v7-focus-boundary",
  );
  const media = props.coverImageSrc || props.visual || props.coverFallback;
  const body = (
    <>
      {media && (
        <div
          data-card-media=""
          className={cn("min-w-0 overflow-hidden bg-muted", horizontal ? "v7-card-side-media" : "w-full")}
        >
          {props.coverImageSrc && (
            <MediaImage
              src={props.coverImageSrc}
              alt=""
              ratio={props.mediaAspect ?? "wide"}
              fit={props.coverImageFit}
              focalPoint={props.coverFocalPoint}
              fallback={props.coverFallback}
              className="w-full"
            />
          )}
          {props.visual && <div className="flex justify-center p-3">{props.visual}</div>}
          {!props.coverImageSrc && !props.visual && (
            <div
              aria-hidden="true"
              className={cn(
                "flex items-center justify-center text-muted-foreground",
                props.mediaAspect === "banner" ? "aspect-[3/1]" : "aspect-video",
              )}
            >
              {props.coverFallback}
            </div>
          )}
        </div>
      )}
      <div className={cn("flex min-w-0 flex-1 flex-col", spacing)}>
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
            {subtitle && (
              <Typography as="div" tone="muted" className="mt-1" data-card-subtitle="">
                {subtitle}
              </Typography>
            )}
          </div>
        </div>
        {status && <div className="flex flex-wrap gap-[var(--space-compact)]">{status}</div>}
        {children && <Typography as="div">{children}</Typography>}
        {!!props.facts?.length && <RecordFacts items={props.facts} columns={1} density="compact" />}
        {(meta || navigable || props.actions || props.headerActions) && (
          <div className={cardFooterClass} data-card-footer="">
            {meta && (
              <Typography
                as="div"
                variant="caption"
                tone="muted"
                className={cn("me-auto min-w-0", props.headerActions ? "basis-full" : "flex-1")}
              >
                {meta}
              </Typography>
            )}
            {props.headerActions && (
              <div
                data-entity-card-secondary=""
                className="-ms-[var(--space-compact)] me-auto flex min-w-0 flex-wrap items-center gap-1"
              >
                {props.headerActions}
              </div>
            )}
            {navigable && (
              <span className="flex shrink-0 items-center gap-1 text-primary" aria-hidden="true">
                <Typography variant="caption" weight="strong" tone="inherit">
                  {openLabel}
                </Typography>
                <ChevronRight className="size-5" />
              </span>
            )}
            {!navigable && props.actions && (
              <div
                data-entity-card-actions=""
                className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-[var(--space-compact)]"
              >
                {props.actions}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
  if (navigable && props.href) {
    return (
      <a
        href={props.href}
        className={cardClassName}
        data-entity-card=""
        data-card-navigation=""
        data-card-orientation={orientation}
        data-card-size={size}
        data-card-shape={shape}
        data-card-uniform={props.uniform ? "" : undefined}
      >
        <span className="sr-only">{openLabel} </span>
        {body}
      </a>
    );
  }
  return (
    <article
      className={cardClassName}
      data-entity-card=""
      data-card-orientation={orientation}
      data-card-size={size}
      data-card-shape={shape}
      data-card-uniform={props.uniform ? "" : undefined}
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
}: Omit<EntityCardBaseProps, "title" | "leading" | "subtitle"> & {
  name: string;
  photoSrc?: string;
  roles?: readonly string[];
  detail?: React.ReactNode;
  href?: string;
}) {
  return (
    <EntityCard
      {...props}
      size={size}
      title={name}
      subtitle={roles?.length ? roles.join(" · ") : detail}
      leading={
        <Avatar name={name} photoSrc={photoSrc} size={size === "lg" || size === "xl" ? "profile" : "standard"} />
      }
    />
  );
}

/** Card tracks and arrangements are owned by the collection, never the consuming page. */
export function CardCollection({
  size = "md",
  children,
  label,
  mobilePaging,
  arrangement = "bounded",
}: {
  size?: "sm" | "md" | "lg" | "xl";
  children: React.ReactNode;
  label?: string;
  mobilePaging?: string;
  /** Ranked collections preserve caller-supplied rank order; rank labels are content, not inferred. */
  arrangement?: "bounded" | "fill" | "shelf" | "featured" | "list" | "ranked";
}) {
  const shelf = arrangement === "shelf";
  return (
    <Grid
      data-card-collection={size}
      data-card-arrangement={arrangement}
      aria-label={label}
      mobilePaging={arrangement === "bounded" ? mobilePaging : undefined}
      role={shelf ? "region" : arrangement === "ranked" ? "list" : undefined}
      tabIndex={shelf ? 0 : undefined}
      className={shelf ? "v7-focus-boundary" : undefined}
    >
      {arrangement === "ranked"
        ? React.Children.map(children, (child) => child != null && <div role="listitem">{child}</div>)
        : children}
    </Grid>
  );
}
