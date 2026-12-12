import { type ReactNode } from "react";
import { MediaImage, type MediaFit } from "./media-image";

/** Shared composition for the primary activity of a personal workspace. */
export function ActivityHeroFrame({
  titleId,
  primary,
  context,
  kind,
  density = "standard",
  coverImageSrc,
  coverImageFit = "cover",
}: {
  titleId: string;
  primary: ReactNode;
  context?: ReactNode;
  kind: "learning" | "teaching";
  density?: "standard" | "compact";
  coverImageSrc?: string;
  coverImageFit?: MediaFit;
}) {
  return (
    <section
      aria-labelledby={titleId}
      data-activity-hero={kind}
      data-activity-density={density}
      data-learner-resume-hero={kind === "learning" ? "" : undefined}
      data-teaching-session-hero={kind === "teaching" ? "" : undefined}
      className="min-w-0 overflow-hidden border border-editorial-border bg-card"
    >
      {coverImageSrc && (
        <MediaImage src={coverImageSrc} alt="" fit={coverImageFit} fallback={null} data-activity-hero-cover="" />
      )}
      <div data-activity-hero-layout="" data-has-context={!!context} className="min-w-0">
        <div
          data-activity-hero-primary=""
          className="relative isolate flex min-w-0 flex-col justify-between gap-4 bg-editorial-surface"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-br from-primary/5 to-transparent"
          />
          {primary}
        </div>
        {context && (
          <div data-activity-hero-context="" className="flex min-w-0 flex-col justify-center gap-4 bg-card">
            {context}
          </div>
        )}
      </div>
    </section>
  );
}
