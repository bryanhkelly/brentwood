import { useEffect, useId, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "../ui/link";
import { cn } from "../../lib/utils";
import { useBrentwood } from "../ui/provider";
import { EntityCard } from "./record-layout";
import { cardFooterClass, cardSpacing, cardSurfaceClass } from "./card-foundation";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";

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
    <div className={cn("min-w-0 space-y-2", className)}>
      <div
        className={cn(
          "flex items-center gap-3 text-xs",
          showLabel ? "justify-between" : size === "featured" ? "justify-start" : "justify-end",
        )}
      >
        {showLabel && <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">{label}</span>}
        <span
          data-progress-value=""
          className={cn(
            "shrink-0 whitespace-nowrap tabular-nums",
            size === "featured"
              ? "text-3xl font-semibold leading-none tracking-tight text-foreground"
              : "text-muted-foreground",
          )}
        >
          {valid ? `${Math.round(progress)}%` : strings.common.unavailable}
        </span>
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
        <div role="status" className="text-xs text-muted-foreground">
          {strings.dashboard.progressUnverified}
        </div>
      )}
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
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
      <p className="text-xs text-muted-foreground" role="status">
        {emptyMessage}
      </p>
    );
  return (
    <ol className={cn("min-w-0 divide-y divide-border", className)}>
      {entries.map((entry) => (
        <li key={entry.id} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3 py-3 first:pt-0">
          <time className="text-xs tabular-nums text-muted-foreground">{entry.time}</time>
          <div className="min-w-0">
            <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
              {entry.href ? (
                <Link variant="entity" href={entry.href} className="min-w-0 text-sm font-semibold">
                  {entry.title}
                </Link>
              ) : (
                <h3 className="min-w-0 text-sm font-semibold [overflow-wrap:anywhere]">{entry.title}</h3>
              )}
              {entry.status}
            </div>
            {entry.description && (
              <p className="mt-1 text-xs text-muted-foreground [overflow-wrap:anywhere]">{entry.description}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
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
      <p role="status" className="text-xs text-muted-foreground">
        {emptyMessage}
      </p>
    );
  if (presentation === "cards")
    return (
      <ul
        className={cn("v7-layout v7-grid min-w-0", className)}
        data-card-collection={columns === 1 ? "sm" : "md"}
        data-gap="standard"
        data-align="stretch"
      >
        {items.map((item) => (
          <li key={item.id} className="min-w-0" data-dashboard-preview="card">
            <EntityCard
              presentation="rich"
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
                <p className="bg-muted/50 px-2 py-1.5 text-xs font-medium text-foreground">{item.description}</p>
              )}
            </EntityCard>
          </li>
        ))}
      </ul>
    );
  return (
    <ul className={cn("min-w-0 divide-y divide-border", className)}>
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={item.href}
            className="group flex min-w-0 items-center justify-between gap-4 py-3 text-foreground transition-colors hover:bg-muted/30 v7-focus-boundary"
          >
            {item.leading && <span className="shrink-0">{item.leading}</span>}
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold group-hover:underline group-focus-visible:underline">
                {item.title}
              </span>
              {item.description && <span className="mt-1 block text-xs text-muted-foreground">{item.description}</span>}
              {item.meta && <span className="mt-1 block text-2xs text-muted-foreground">{item.meta}</span>}
            </span>
            {item.status}
            <span className="text-primary" aria-hidden="true">
              →
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function DashboardMediaTile({
  title,
  subtitle,
  imageSrc,
  href,
  label,
  className,
}: {
  title: string;
  subtitle?: string;
  imageSrc?: string;
  href: string;
  label?: string;
  className?: string;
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
        "group relative isolate flex min-h-40 flex-col justify-end overflow-hidden bg-ink text-white v7-focus-boundary",
        className,
      )}
    >
      {imageSrc && (
        <img src={imageSrc} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent"
      />
      <span className="font-serif text-2xl leading-tight">{title}</span>
      {subtitle && <span className="mt-1 text-xs text-white/90">{subtitle}</span>}
      <span className={cardFooterClass} data-card-footer="" aria-hidden="true">
        →
      </span>
    </a>
  );
}

export interface DashboardBannerItem {
  id: string;
  imageSrc?: string;
  title: string;
  subtitle?: string;
  href?: string;
  label?: string;
  publisher?: string;
}

/** One highlight at a time. Auto-advance pauses for reduced motion, hover, focus, and an explicit pause control. */
export function RotatingDashboardBanner({
  items,
  label: labelProp,
  intervalMs = 8000,
  presentation = "tile",
  autoAdvance = true,
}: {
  items: readonly DashboardBannerItem[];
  label?: string;
  intervalMs?: number;
  presentation?: "tile" | "hero" | "feature";
  autoAdvance?: boolean;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.dashboard.highlights;
  const [activeId, setActiveId] = useState<string | undefined>(() => items[0]?.id);
  const [pointerPaused, setPointerPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const motionNoteId = useId();
  const idsKey = JSON.stringify(items.map((item) => item.id));
  const count = items.length;
  const foundIndex = items.findIndex((item) => item.id === activeId);
  const safeIndex = Math.max(0, foundIndex);
  // When the active item disappears, fall back to the first one (adjusted during render).
  if (foundIndex < 0 && items[0] && activeId !== items[0].id) setActiveId(items[0].id);
  const duration = Number.isFinite(intervalMs) && intervalMs >= 5000 ? intervalMs : 8000;
  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const reduced = media.matches;
      setReducedMotion(reduced);
      if (reduced) setUserPaused(true);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const rotationStopped = !autoAdvance || reducedMotion || userPaused || pointerPaused || focusPaused || count < 2;
  useEffect(() => {
    if (rotationStopped || typeof window === "undefined") return;
    const timer = window.setInterval(
      () =>
        setActiveId((current) => {
          const ids = JSON.parse(idsKey) as string[];
          const index = ids.indexOf(current ?? "");
          return ids[(Math.max(0, index) + 1) % count];
        }),
      duration,
    );
    return () => window.clearInterval(timer);
  }, [rotationStopped, count, duration, idsKey]);
  if (!count) return null;
  const item = items[safeIndex]!;
  const position = strings.dashboard.position(safeIndex + 1, count);
  function step(direction: -1 | 1) {
    const next = (safeIndex + direction + count) % count;
    const nextItem = items[next]!;
    setActiveId(nextItem.id);
    setAnnouncement(`${nextItem.title}, ${next + 1} of ${count}`);
  }
  return (
    <section
      aria-roledescription={strings.dashboard.carousel}
      aria-label={label}
      className="space-y-3"
      onMouseEnter={() => setPointerPaused(true)}
      onMouseLeave={() => setPointerPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusPaused(false);
      }}
    >
      <div role="group" aria-roledescription={strings.dashboard.slide} aria-label={position}>
        {presentation === "feature" ? (
          <Surface tone="editorial" padding="relaxed">
            <Grid columns={item.imageSrc ? 2 : 1} align="center" gap="relaxed">
              <Stack gap="relaxed">
                {item.publisher && (
                  <Typography as="p" variant="caption" tone="muted">
                    {item.publisher}
                  </Typography>
                )}
                <Typography as="h2" variant="page">
                  {item.title}
                </Typography>
                {item.subtitle && <Typography as="p">{item.subtitle}</Typography>}
                {item.href && (
                  <Inline justify="end">
                    <Button asChild>
                      <Link variant="standalone" href={item.href}>
                        {item.label ?? item.title}
                      </Link>
                    </Button>
                  </Inline>
                )}
              </Stack>
              {item.imageSrc && <img src={item.imageSrc} alt="" className="aspect-video w-full object-cover" />}
            </Grid>
          </Surface>
        ) : presentation === "hero" || !item.href ? (
          <div className="flex min-w-0 flex-wrap items-center gap-3 text-foreground">
            <div className="min-w-0 flex-1 basis-48 space-y-2">
              {item.publisher && <p className="text-xs text-muted-foreground">{item.publisher}</p>}
              <p className="text-lg font-semibold [overflow-wrap:anywhere]">{item.title}</p>
              {item.subtitle && <p className="text-sm [overflow-wrap:anywhere]">{item.subtitle}</p>}
              {item.href && (
                <Button asChild size="sm">
                  <Link variant="standalone" href={item.href}>
                    {item.label ?? item.title}
                  </Link>
                </Button>
              )}
            </div>
            {item.imageSrc && (
              <img src={item.imageSrc} alt="" className="size-24 shrink-0 border border-border object-cover" />
            )}
          </div>
        ) : (
          <DashboardMediaTile
            title={item.title}
            subtitle={item.subtitle}
            imageSrc={item.imageSrc}
            href={item.href}
            label={item.label}
          />
        )}
      </div>
      {count > 1 && (
        <div
          className={cn("flex flex-wrap items-center gap-2", presentation === "feature" && "justify-end")}
          role="group"
          aria-label={strings.dashboard.bannerControls(label)}
        >
          {autoAdvance && !reducedMotion && (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              aria-pressed={userPaused}
              aria-describedby={reducedMotion ? motionNoteId : undefined}
              onClick={() => setUserPaused((current) => !current)}
            >
              {userPaused ? strings.dashboard.playHighlights : strings.dashboard.pauseHighlights}
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={strings.dashboard.previousHighlight}
            onClick={() => step(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Typography as="p" variant="caption" tone="muted">
            {position}
          </Typography>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={strings.dashboard.nextHighlight}
            onClick={() => step(1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
      {reducedMotion && (
        <p id={motionNoteId} className="sr-only">
          {strings.dashboard.reducedMotionNote}
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
