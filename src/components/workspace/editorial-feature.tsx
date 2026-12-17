import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../ui/button";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { Link } from "../ui/link";
import { useBrentwood } from "../ui/full-context";
import { Typography } from "../ui/typography";
import { DashboardMediaTile } from "./dashboard-widgets";
import { MediaImage } from "./media-image";

export interface EditorialFeatureItem {
  id: string;
  imageSrc?: string;
  title: string;
  subtitle?: string;
  href?: string;
  label?: string;
  publisher?: ReactNode;
  meta?: ReactNode;
}

export type EditorialFeatureProps = {
  items: readonly EditorialFeatureItem[];
  label?: string;
  intervalMs?: number;
  /** Features never rotate unless the caller explicitly opts in. Discovery should use the default. */
  autoAdvance?: boolean;
  presentation?: "tile" | "hero" | "feature" | "banner";
  headingLevel?: "h2" | "h3";
};

/**
 * Entity-neutral editorial presentation for caller-selected classes, people, organizations, events and content.
 * Carousel navigation is intentional, keyboard operable and paused by default.
 */
export function EditorialFeature({
  items,
  label: labelProp,
  intervalMs = 8000,
  presentation,
  autoAdvance,
  headingLevel = "h2",
}: EditorialFeatureProps) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.dashboard.highlights;
  const [activeId, setActiveId] = useState<string | undefined>(() => items[0]?.id);
  const [pointerPaused, setPointerPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const count = items.length;
  const foundIndex = items.findIndex((item) => item.id === activeId);
  const safeIndex = Math.max(0, foundIndex);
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
    const timer = window.setInterval(() => setActiveId(items[(safeIndex + 1) % count]!.id), duration);
    return () => window.clearInterval(timer);
  }, [rotationStopped, safeIndex, count, duration, items]);
  if (!count) return null;

  const item = items[safeIndex]!;
  const position = strings.dashboard.position(safeIndex + 1, count);
  const copy = (
    <>
      {item.publisher && (
        <Typography as="p" variant="caption" tone="muted">
          {item.publisher}
        </Typography>
      )}
      <Typography
        as={headingLevel}
        variant={presentation === "feature" ? "page" : presentation === "banner" ? "section" : "subheading"}
        className="[overflow-wrap:anywhere]"
      >
        {item.title}
      </Typography>
      {item.subtitle && <Typography as="p">{item.subtitle}</Typography>}
    </>
  );
  function step(direction: -1 | 1) {
    const next = (safeIndex + direction + count) % count;
    const nextItem = items[next]!;
    setActiveId(nextItem.id);
    setAnnouncement(`${nextItem.title}, ${strings.dashboard.position(next + 1, count)}`);
  }
  const action = item.href && (
    <Button
      asChild
      variant={presentation === "banner" ? "outline" : "default"}
      size={presentation === "hero" ? "sm" : "default"}
    >
      <Link variant="standalone" href={item.href}>
        {item.label ?? item.title}
      </Link>
    </Button>
  );
  const stepButton = (direction: -1 | 1) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={direction < 0 ? strings.dashboard.previousHighlight : strings.dashboard.nextHighlight}
      onClick={() => step(direction)}
    >
      {direction < 0 ? <ChevronLeft aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
    </Button>
  );
  const hero = (
    <div className="flex min-w-0 flex-wrap items-center gap-[var(--space-compact)] text-foreground">
      <div className="min-w-0 flex-1 basis-48 space-y-[var(--space-compact)]">
        {copy}
        {presentation !== "banner" && action}
      </div>
      {presentation === "banner" && action}
      {item.imageSrc && (
        <MediaImage src={item.imageSrc} alt="" ratio="square" className="size-24 shrink-0 border border-border" />
      )}
    </div>
  );
  return (
    <section
      aria-roledescription={strings.dashboard.carousel}
      aria-label={label}
      className="space-y-[var(--space-compact)]"
      onMouseEnter={() => setPointerPaused(true)}
      onMouseLeave={() => setPointerPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusPaused(false);
      }}
    >
      <div role="group" aria-roledescription={strings.dashboard.slide} aria-label={position}>
        {presentation === "feature" || presentation === "banner" ? (
          <Surface tone="editorial" padding={presentation === "feature" ? "relaxed" : "standard"}>
            {presentation === "feature" ? (
              <Grid columns={item.imageSrc ? 2 : 1} align="center" gap="relaxed">
                <Stack gap="relaxed">
                  {copy}
                  {item.href && <Inline justify="end">{action}</Inline>}
                </Stack>
                {item.imageSrc && <MediaImage src={item.imageSrc} alt="" ratio="wide" className="w-full" />}
              </Grid>
            ) : (
              hero
            )}
          </Surface>
        ) : presentation === "hero" || !item.href ? (
          hero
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
          className={`flex flex-wrap items-center gap-[var(--space-compact)]${presentation === "feature" ? " justify-end" : ""}`}
          role="group"
          aria-label={strings.dashboard.bannerControls(label)}
        >
          {autoAdvance && !reducedMotion && (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              aria-pressed={userPaused}
              onClick={() => setUserPaused((current) => !current)}
            >
              {userPaused ? strings.dashboard.playHighlights : strings.dashboard.pauseHighlights}
            </Button>
          )}
          {stepButton(-1)}
          <Typography as="p" variant="caption" tone="muted">
            {position}
          </Typography>
          {stepButton(1)}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
