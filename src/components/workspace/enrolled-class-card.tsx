import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Link } from "../ui/link";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ProductIcon } from "../ui/product-icon";
import { DashboardProgress } from "./dashboard-widgets";
import { EntityCard, RecordAttribution } from "./record-layout";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";
import type { LearnerDashboardClass } from "./learner-dashboard-page";

type EnrollmentCardItem = Omit<LearnerDashboardClass, "description"> & {
  description?: string;
  organizationHref?: string;
  organizationImageSrc?: string;
  dates?: string;
  participation?: string;
  status?: { label: string; tone: StatusTone; category?: "active" | "completed" | "other" };
  relatedActions?: ReactNode;
};

/** The production adapter supplies a semantic category from authoritative learner
 * placement state. Legacy reference labels remain compatible until migrated.
 */
export function learningStatusCategory(status: EnrollmentCardItem["status"]): "active" | "completed" | "other" {
  if (status?.category) return status.category;
  if (status?.label === "In progress") return "active";
  if (status?.label === "Completed") return "completed";
  return "other";
}

/** Shared enrolled-class presentation. The caller owns access, progress and next-activity destinations. */
export function EnrolledClassCard({
  item,
  onOpen,
  presentation = "resume",
  openLabel,
  headingLevel = "h3",
}: {
  item: EnrollmentCardItem;
  onOpen: (id: string) => void;
  presentation?: "resume" | "history";
  openLabel?: string;
  headingLevel?: "h2" | "h3";
}) {
  const category = learningStatusCategory(item.status);
  const active =
    !!item.next && category !== "completed" && (item.status?.category === undefined || category === "active");
  const destination = item.openAllowed
    ? presentation === "resume" && active
      ? (item.resumeHref ?? item.href)
      : item.href
    : undefined;
  const label = openLabel ?? (presentation === "resume" && active ? "Continue" : "Open class");
  const singleDestination = presentation === "resume" && !!destination;
  const profiles = item.instructorProfiles?.length
    ? item.instructorProfiles
    : (item.instructors ?? []).map((name) => ({ name, photoSrc: undefined, href: undefined }));
  const metadata = [item.delivery, item.scheduledDate ?? item.dates].filter(Boolean).join(" · ");
  const progress = item.progress;
  return (
    <EntityCard
      orientation="horizontal"
      size="lg"
      navigation={singleDestination ? "card" : undefined}
      headingLevel={headingLevel}
      title={item.title}
      href={destination}
      openLabel={label}
      leading={<Avatar name={item.title} photoSrc={item.imageSrc} shape="square" fallbackIcon="class" />}
      subtitle={
        item.organization &&
        (singleDestination ? (
          item.organization
        ) : (
          <RecordAttribution
            name={item.organization}
            href={item.organizationHref}
            imageSrc={item.organizationImageSrc}
          />
        ))
      }
      status={
        item.status && category !== "active" ? (
          <StatusBadge tone={item.status.tone}>{item.status.label}</StatusBadge>
        ) : undefined
      }
      meta={
        metadata && (
          <Inline gap="compact" align="center" wrap={false}>
            <ProductIcon name={item.scheduledDate || item.dates ? "calendar" : "class"} size="compact" />
            <span>{metadata}</span>
          </Inline>
        )
      }
      headerActions={presentation === "history" ? item.relatedActions : undefined}
      actions={
        !singleDestination && item.openAllowed ? (
          <Button variant={presentation === "resume" ? "outline" : undefined} onClick={() => onOpen(item.id)}>
            {label}
            <span className="sr-only"> {item.title}</span>
          </Button>
        ) : undefined
      }
    >
      <Stack gap="standard">
        {profiles.length > 0 &&
          profiles.map((person, index) => (
            <Inline key={index} align="center" wrap={false}>
              <Avatar name={person.name} photoSrc={person.photoSrc} />
              <Typography as="p" variant="caption">
                {!singleDestination && person.href ? <Link href={person.href}>{person.name}</Link> : person.name}
              </Typography>
            </Inline>
          ))}
        {active ? (
          <Stack gap="compact">
            <Typography as="p" variant="caption" tone="muted">
              Next activity
            </Typography>
            <Typography as="p" variant="subheading">
              {item.next}
            </Typography>
          </Stack>
        ) : item.description ? (
          <Typography as="p">{item.description}</Typography>
        ) : null}
        {presentation === "history" && item.participation && (
          <Typography as="p" variant="caption" tone="muted">
            {item.participation}
          </Typography>
        )}
        {presentation !== "history" &&
        progress &&
        Number.isInteger(progress.value) &&
        Number.isInteger(progress.max) &&
        progress.max > 0 &&
        progress.value >= 0 &&
        progress.value <= progress.max ? (
          <Typography as="p" variant="caption" tone="muted">
            {progress.description ?? progress.value + " of " + progress.max + " activities completed"}
          </Typography>
        ) : null}
        {presentation === "history" && progress && (
          <DashboardProgress label={item.title + " progress"} {...progress} showLabel={false} />
        )}
      </Stack>
    </EntityCard>
  );
}
