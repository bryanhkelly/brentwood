import { useId } from "react";
import { Button } from "../ui/button";
import { Link } from "../ui/link";
import { Inline, Stack } from "../ui/layout";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";
import { Avatar } from "./workspace-panel";
import { ActivityHeroFrame } from "./activity-hero-frame";
import type { LearnerDashboardClass } from "./learner-dashboard-page";

/** Featured next activity. The owning route supplies all context, priority and navigation. */
export function LearnerResumeHero({
  item,
  onOpen,
  compact = false,
}: {
  item: Omit<LearnerDashboardClass, "description">;
  onOpen: (id: string) => void;
  compact?: boolean;
}) {
  const titleId = useId();
  const instructors = item.instructorProfiles?.length
    ? item.instructorProfiles
    : (item.instructors ?? []).map((name) => ({ name, photoSrc: undefined, href: undefined }));
  const context = [item.organization, item.delivery].filter(Boolean).join(" · ");
  const actionLabel = item.resumeLabel ?? "Continue learning";
  const progress = item.progress;
  const remaining =
    progress &&
    Number.isInteger(progress.value) &&
    Number.isInteger(progress.max) &&
    progress.max > 0 &&
    progress.value >= 0 &&
    progress.value <= progress.max
      ? progress.max - progress.value
      : undefined;
  return (
    <ActivityHeroFrame
      titleId={titleId}
      kind="learning"
      density={compact ? "compact" : "standard"}
      coverImageSrc={item.coverImageSrc}
      coverImageFit={item.coverImageFit}
      primary={
        <Stack gap="standard">
          <Typography as="p" variant="label" weight="strong">
            Now
          </Typography>
          <Inline align="start" gap="standard">
            {!item.coverImageSrc && item.imageSrc && (
              <Avatar name={item.title} photoSrc={item.imageSrc} shape="square" size="profile" />
            )}
            <Stack gap="compact">
              <Typography as="p" variant="caption" tone="muted">
                {item.activityLabel ?? (item.next ? item.title : "Your class")}
              </Typography>
              <Typography id={titleId} as="h2" variant="section">
                {item.next ?? item.title}
              </Typography>
              {item.activityLabel && item.next && (
                <Typography as="p" variant="body">
                  {item.title}
                </Typography>
              )}
              {context && (
                <Typography as="p" variant="caption" tone="muted">
                  {context}
                </Typography>
              )}
              {item.activityDescription && (
                <Typography as="p" variant="body">
                  {item.activityDescription}
                </Typography>
              )}
              {item.activityMeta && (
                <Typography as="p" variant="caption" tone="muted">
                  {item.activityMeta}
                </Typography>
              )}
              {item.scheduledDate && (
                <Inline align="start" wrap={false}>
                  <ProductIcon name="calendar" />
                  <Typography as="p" variant="caption">
                    {item.scheduledDate}
                  </Typography>
                </Inline>
              )}
            </Stack>
          </Inline>
          <Inline gap="standard" justify="between" align="center">
            <Inline gap="standard">
              {instructors.map((person) => (
                <Inline key={person.name} align="center" gap="compact">
                  <Avatar name={person.name} photoSrc={person.photoSrc} />
                  <Typography as="p" variant="caption">
                    {person.href ? (
                      <Link href={person.href} variant="entity">
                        {person.name}
                      </Link>
                    ) : (
                      person.name
                    )}
                  </Typography>
                </Inline>
              ))}
            </Inline>
            {remaining !== undefined && (
              <Typography as="p" variant="caption" weight="strong">
                {remaining === 0
                  ? "All activities completed"
                  : remaining + (remaining === 1 ? " activity remaining" : " activities remaining")}
              </Typography>
            )}
          </Inline>
          <Inline gap="standard" justify="end">
            {item.href && (
              <Link href={item.href} variant="standalone">
                View class details
              </Link>
            )}
            {item.resumeHref ? (
              <Button asChild>
                <a href={item.resumeHref}>
                  {actionLabel} <span aria-hidden="true">→</span>
                </a>
              </Button>
            ) : (
              <Button onClick={() => onOpen(item.id)}>
                {actionLabel} <span aria-hidden="true">→</span>
              </Button>
            )}
          </Inline>
        </Stack>
      }
    />
  );
}
