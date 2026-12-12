import { type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { useBrentwood } from "../ui/provider";
import { CardCollection, EntityCard } from "./record-layout";
import { cardFooterClass, cardSpacing, cardSurfaceClass } from "./card-foundation";
import { Typography } from "../ui/typography";
import { RecordList, RecordRow } from "./record-list";
import { MediaImage } from "./media-image";

/** Reusable dashboard progress: server-computed values only. */
export function DashboardProgress({
  label,
  value,
  max = 100,
  description,
  className,
  appearance = "primary",
  showLabel = true,
  size = "standard",
}: {
  label: string;
  value: number;
  max?: number;
  description?: string;
  className?: string;
  appearance?: "primary" | "analytical";
  /** Keep the accessible name while suppressing a redundant visible label. */
  showLabel?: boolean;
  size?: "standard" | "featured";
}) {
  const { strings } = useBrentwood();
  const valid = Number.isFinite(value) && Number.isFinite(max) && max > 0 && value >= 0 && value <= max;
  const progress = valid ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={cn("min-w-0 space-y-[var(--space-compact)]", className)}>
      <div
        className={cn(
          "flex items-center gap-[var(--space-standard)]",
          showLabel ? "justify-between" : size === "featured" ? "justify-start" : "justify-end",
        )}
      >
        {showLabel && (
          <Typography variant="caption" weight="strong" className="min-w-0">
            {label}
          </Typography>
        )}
        <Typography
          data-progress-value=""
          variant={size === "featured" ? "metric" : "caption"}
          tone={size === "featured" ? "default" : "muted"}
          className="shrink-0 whitespace-nowrap tabular-nums"
        >
          {valid ? `${Math.round(progress)}%` : strings.common.unavailable}
        </Typography>
      </div>
      {valid ? (
        <div
          role="progressbar"
          aria-label={label}
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
          className={cn("w-full overflow-hidden rounded-full bg-muted", size === "featured" ? "h-2" : "h-1.5")}
        >
          <div
            className={cn("h-full", appearance === "analytical" ? "bg-[var(--report-series-1)]" : "bg-primary")}
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : (
        <Typography as="div" role="status" variant="caption" tone="muted">
          {strings.dashboard.progressUnverified}
        </Typography>
      )}
      {description && (
        <Typography as="p" variant="caption" tone="muted">
          {description}
        </Typography>
      )}
    </div>
  );
}

export interface TimelineEntry {
  id: string;
  time: string;
  title: string;
  description?: string;
  href?: string;
  status?: ReactNode;
}
export function DashboardTimeline({
  entries,
  emptyMessage: emptyMessageProp,
  className,
}: {
  entries: readonly TimelineEntry[];
  emptyMessage?: string;
  className?: string;
}) {
  const { strings } = useBrentwood();
  const emptyMessage = emptyMessageProp ?? strings.schedule.nothingScheduled;
  if (!entries.length)
    return (
      <Typography as="p" role="status" variant="caption" tone="muted">
        {emptyMessage}
      </Typography>
    );
  return (
    <div className={className}>
      <RecordList ordered presentation="plain">
        {entries.map((entry) => (
          <RecordRow
            key={entry.id}
            title={entry.title}
            href={entry.href}
            headingLevel="h3"
            lead={<time>{entry.time}</time>}
            detail={entry.description}
            status={entry.status}
          />
        ))}
      </RecordList>
    </div>
  );
}

export interface DashboardPreviewItem {
  id: string;
  /** Decorative entity identity; the enclosing link owns the accessible name. */
  leading?: ReactNode;
  title: string;
  description?: string;
  subtitle?: string;
  meta?: string;
  /** Independent controls are rendered outside the title link in card presentation. */
  actions?: ReactNode;
  primaryAction?: ReactNode;
  href: string;
  status?: ReactNode;
}
export function DashboardPreviewList({
  items,
  emptyMessage: emptyMessageProp,
  className,
  presentation = "list",
  columns = 1,
}: {
  items: readonly DashboardPreviewItem[];
  emptyMessage?: string;
  className?: string;
  presentation?: "list" | "cards";
  /** Maximum columns; the shared layout adapts to available content width. */
  columns?: 1 | 2 | 3;
}) {
  const { strings } = useBrentwood();
  const emptyMessage = emptyMessageProp ?? strings.dashboard.noItems;
  if (!items.length)
    return (
      <Typography as="p" role="status" variant="caption" tone="muted">
        {emptyMessage}
      </Typography>
    );
  if (presentation === "cards")
    return (
      <div role="list" className={cn("min-w-0", className)}>
        <CardCollection size={columns === 1 ? "sm" : "md"}>
          {items.map((item) => (
            <div key={item.id} role="listitem" className="min-w-0" data-dashboard-preview="card">
              <EntityCard
                size={columns === 1 ? "sm" : "md"}
                navigation={item.primaryAction || item.actions ? undefined : "card"}
                title={item.title}
                href={item.href}
                leading={item.leading}
                subtitle={item.subtitle}
                status={item.status}
                meta={item.meta}
                headerActions={item.actions}
                actions={item.primaryAction}
              >
                {item.description && (
                  <Typography as="p" variant="caption" weight="medium" className="bg-muted/50 p-[var(--space-compact)]">
                    {item.description}
                  </Typography>
                )}
              </EntityCard>
            </div>
          ))}
        </CardCollection>
      </div>
    );
  return (
    <div className={className}>
      <RecordList presentation="plain">
        {items.map((item) => (
          <RecordRow
            key={item.id}
            title={item.title}
            href={item.href}
            leading={item.leading}
            detail={
              (item.description || item.meta) && (
                <>
                  {item.description && <div>{item.description}</div>}
                  {item.meta && <div>{item.meta}</div>}
                </>
              )
            }
            status={item.status}
          />
        ))}
      </RecordList>
    </div>
  );
}

export function DashboardMediaTile({
  title,
  subtitle,
  imageSrc,
  href,
  label,
}: {
  title: string;
  subtitle?: string;
  imageSrc?: string;
  href: string;
  label?: string;
}) {
  return (
    <a
      href={href}
      data-card-size="md"
      data-card-orientation="vertical"
      aria-label={label ? [title, subtitle, label].filter(Boolean).join(" ") : undefined}
      className={cn(
        cardSurfaceClass("interactive"),
        cardSpacing.md,
        "can-media-panel group relative isolate flex min-h-40 flex-col justify-end overflow-hidden v7-focus-boundary",
      )}
    >
      {imageSrc && (
        <MediaImage
          src={imageSrc}
          alt=""
          loading="lazy"
          fallback={null}
          className="absolute inset-0 -z-20 h-full w-full"
        />
      )}
      <div aria-hidden="true" className="can-media-scrim absolute inset-0 -z-10" />
      <span className="font-serif text-2xl leading-tight">{title}</span>
      {subtitle && <span className="can-media-caption mt-1 text-xs">{subtitle}</span>}
      <span className={cardFooterClass} data-card-footer="" aria-hidden="true">
        →
      </span>
    </a>
  );
}
