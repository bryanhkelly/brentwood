import { useId } from "react";
import { Button } from "../ui/button";
import { Link } from "../ui/link";
import { Inline, Stack } from "../ui/layout";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { DashboardProgress } from "./dashboard-widgets";
import { Avatar } from "./workspace-panel";
import { ActivityHeroFrame } from "./activity-hero-frame";
import type { LearnerDashboardClass } from "./learner-dashboard-page";

/** Featured current class. The owning route supplies all learning context and navigation. */
export function LearnerResumeHero({
  item,
  onOpen,
}: {
  item: Omit<LearnerDashboardClass, "description">;
  onOpen: (id: string) => void;
}) {
  const titleId = useId();
  const instructors = item.instructorProfiles?.length
    ? item.instructorProfiles
    : (item.instructors ?? []).map((name) => ({ name, photoSrc: undefined, href: undefined }));
  const context = [item.organization, item.delivery].filter(Boolean).join(" · ");
  const hasContext = instructors.length > 0 || !!item.progress;
  return (
    <ActivityHeroFrame
      titleId={titleId}
      kind="learning"
      primary={
        <>
          <Stack gap="standard">
            <div className="flex min-w-0 items-center justify-between gap-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-primary">Continue your class</span>
              {item.imageSrc && (
                <Avatar name={item.title} photoSrc={item.imageSrc} shape="square" size="profile" photoFit="contain" />
              )}
            </div>
            <div className="space-y-2">
              <Typography id={titleId} as="h2" variant="page">
                {item.title}
              </Typography>
              {context && (
                <Typography as="p" variant="body" tone="muted">
                  {context}
                </Typography>
              )}
            </div>
          </Stack>
          {item.next && (
            <div className="flex min-w-0 items-start gap-3 border-l-2 border-primary pl-4">
              <div className="min-w-0 space-y-1">
                <Typography as="p" variant="caption" tone="muted">
                  Next activity
                </Typography>
                <Typography as="p" variant="subheading">
                  {item.next}
                </Typography>
              </div>
            </div>
          )}
          {item.scheduledDate && (
            <Inline align="start" wrap={false}>
              <ProductIcon name="calendar" />
              <Typography as="p" variant="caption">
                {item.scheduledDate}
              </Typography>
            </Inline>
          )}
          <Inline gap="standard" justify="end">
            {item.href && (
              <Link href={item.href} variant="standalone">
                View class details
              </Link>
            )}
            {item.resumeHref ? (
              <Button size="lg" asChild>
                <a href={item.resumeHref}>
                  Continue learning <span aria-hidden="true">→</span>
                </a>
              </Button>
            ) : (
              <Button size="lg" onClick={() => onOpen(item.id)}>
                Continue learning <span aria-hidden="true">→</span>
              </Button>
            )}
          </Inline>
        </>
      }
      context={
        hasContext ? (
          <>
            {instructors.length > 0 && (
              <Stack gap="standard">
                <Typography as="h3" variant="caption" tone="muted">
                  {instructors.length === 1 ? "Your instructor" : "Your instructors"}
                </Typography>
                {instructors.map((person) => (
                  <div key={person.name} className="flex min-w-0 items-center gap-3">
                    <Avatar name={person.name} photoSrc={person.photoSrc} />
                    <Typography as="p" variant="subheading">
                      {person.href ? (
                        <Link href={person.href} variant="standalone">
                          {person.name}
                        </Link>
                      ) : (
                        person.name
                      )}
                    </Typography>
                  </div>
                ))}
              </Stack>
            )}
            {item.progress && (
              <div className={instructors.length > 0 ? "border-t border-border pt-5" : undefined}>
                <Stack gap="compact">
                  <Typography as="h3" variant="caption" tone="muted">
                    Class progress
                  </Typography>
                  <DashboardProgress
                    label={item.title + " progress"}
                    {...item.progress}
                    showLabel={false}
                    size="featured"
                  />
                </Stack>
              </div>
            )}
          </>
        ) : undefined
      }
    />
  );
}
