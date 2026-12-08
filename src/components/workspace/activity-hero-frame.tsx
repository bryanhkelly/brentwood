import type { ReactNode } from "react";

/** Shared composition for the primary activity of a personal workspace. */
export function ActivityHeroFrame({
  titleId,
  primary,
  context,
  kind,
}: {
  titleId: string;
  primary: ReactNode;
  context?: ReactNode;
  kind: "learning" | "teaching";
}) {
  return (
    <section
      aria-labelledby={titleId}
      data-activity-hero={kind}
      data-learner-resume-hero={kind === "learning" ? "" : undefined}
      data-teaching-session-hero={kind === "teaching" ? "" : undefined}
      className="min-w-0 overflow-hidden border border-editorial-border bg-card"
    >
      <div className="flex min-w-0 flex-wrap items-stretch">
        <div className="relative isolate flex min-w-0 flex-[2_1_26rem] flex-col justify-between gap-6 bg-editorial-surface p-5 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-br from-primary/5 to-transparent"
          />
          {primary}
        </div>
        {context && (
          <div className="flex min-w-0 flex-[1_1_14rem] flex-col justify-center gap-6 border-t border-editorial-border bg-card p-5 sm:p-6">
            {context}
          </div>
        )}
      </div>
    </section>
  );
}
