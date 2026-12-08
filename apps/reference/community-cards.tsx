import type { ReactNode } from "react";
import {
  Avatar,
  EntityCard,
  RecordAttribution,
  Inline,
  Stack,
  Surface,
  Typography,
  ProductIcon,
  StatusBadge,
} from "@becomuna/brentwood";
import {
  publicInstitution,
  publicInstitutionHref,
  publicLearningSite,
  publicLearningPath,
  type DemoOffering,
} from "./ecosystem-state";
import {
  publicFaculty,
  publicFacultyHref,
  publicProgram,
  publicProgramHref,
  publicOfferingRelationships,
  publicInstitutionEditorial,
} from "./public-community";
import {
  institutionAttribution,
  institutionProfileBrand,
  offeringAttribution,
  offeringProfileBrand,
  siteAttribution,
  siteProfileBrand,
} from "./profile-brand";
import type { WebsiteSnapshot } from "../../src/reference/fixtures/site-launch-state";

export function learningScheduleLabel(offering: DemoOffering) {
  const schedule = offering.schedule;
  if (!schedule) return "Schedule not published";
  const date = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(schedule.date + "T12:00:00Z"));
  return date + " · " + schedule.start + "–" + schedule.end + " Pacific";
}

export function LearningOfferingCard({
  offering,
  status,
  actions,
  headerActions,
  reason,
  href,
}: {
  offering: DemoOffering;
  href?: string;
  status?: ReactNode;
  actions?: ReactNode;
  headerActions?: ReactNode;
  reason?: string;
}) {
  const faculty = publicOfferingRelationships(offering.id).faculty;
  const attribution = offeringAttribution(offering);
  const brand = offeringProfileBrand(offering);
  const schedule = offering.schedule;
  const date =
    schedule &&
    new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(schedule.date + "T12:00:00Z"));
  const time = (value: string) => {
    const [hour, minute] = value.split(":").map(Number);
    return (hour! % 12 || 12) + ":" + String(minute).padStart(2, "0") + (hour! < 12 ? " AM" : " PM");
  };
  return (
    <EntityCard
      presentation="rich"
      eyebrow={offering.experienceProfile === "community-workshop" ? "Workshop" : "Class"}
      title={offering.title}
      href={href ?? "#" + publicLearningPath(offering.id)}
      subtitle={<RecordAttribution {...institutionAttribution(offering.organization)} />}
      leading={<Avatar name={offering.title} photoSrc={brand.imageSrc} shape="square" fallbackIcon="class" />}
      status={status}
      headerActions={headerActions}
      meta={reason}
      actions={actions}
    >
      <Stack gap="standard">
        <Typography as="p">{offering.description}</Typography>
        <Surface tone="subtle" padding="compact">
          <Inline align="start" wrap={false}>
            <ProductIcon name="calendar" size="emphasis" />
            <Stack gap="none">
              <Typography as="p" variant="subheading">
                {date ?? "Schedule not published"}
              </Typography>
              {schedule && (
                <Typography as="p" variant="caption" tone="muted">
                  {time(schedule.start)} – {time(schedule.end)} Pacific
                </Typography>
              )}
            </Stack>
          </Inline>
        </Surface>
        <Stack gap="compact">
          <Inline align="start" wrap={false}>
            <ProductIcon name="class" />
            <Typography as="p" variant="body">
              {offering.delivery} · <strong>Free</strong>
            </Typography>
          </Inline>
          <Inline align="start" wrap={false}>
            <ProductIcon name="site" />
            <Typography as="p" variant="body">
              <RecordAttribution {...attribution.site} />
            </Typography>
          </Inline>
          {faculty.length > 0 && (
            <Inline align="start" wrap={false}>
              <ProductIcon name="user" />
              <Stack gap="none">
                {faculty.map((person) => (
                  <Typography as="p" variant="body" key={person.id}>
                    <RecordAttribution name={person.name} href={publicFacultyHref(person.id)} />
                  </Typography>
                ))}
              </Stack>
            </Inline>
          )}
        </Stack>
      </Stack>
    </EntityCard>
  );
}

export function CommunityFacultyCard({ id }: { id: string }) {
  const person = publicFaculty(id);
  if (!person) return null;
  return (
    <EntityCard
      presentation="rich"
      title={person.name}
      href={publicFacultyHref(person.id)}
      eyebrow="Instructor"
      subtitle={person.role}
      leading={<Avatar name={person.name} />}
      facts={[
        { label: "Institution", value: <RecordAttribution {...institutionAttribution(person.institution.name)} /> },
        { label: "Areas of teaching", value: person.expertise.join(" · ") },
      ]}
      meta={person.offerings.length + " public classes · Demo educator"}
    >
      {person.biography}
    </EntityCard>
  );
}

export function CommunityProgramCard({ id }: { id: string }) {
  const program = publicProgram(id);
  if (!program) return null;
  return (
    <EntityCard
      presentation="rich"
      eyebrow="Program"
      title={program.name}
      href={publicProgramHref(program.id)}
      subtitle={<RecordAttribution {...institutionAttribution(program.institution.name)} />}
      leading={<Avatar name={program.name} shape="square" fallbackIcon="program" />}
      meta={program.offerings.length + " public classes"}
    >
      {program.description}
    </EntityCard>
  );
}

export function CommunityInstitutionCard({ id }: { id: string }) {
  const institution = publicInstitution(id);
  if (!institution) return null;
  const brand = institutionProfileBrand(id);
  return (
    <EntityCard
      presentation="rich"
      eyebrow="Providing institution"
      title={institution.name}
      href={publicInstitutionHref(institution.name)}
      subtitle={institution.kind}
      leading={
        <Avatar
          name={institution.name}
          photoSrc={brand.imageSrc}
          shape="square"
          photoFit="contain"
          fallbackIcon="organization"
        />
      }
      meta={institution.offerings.length + " public classes"}
    >
      {publicInstitutionEditorial(id)?.about ?? institution.kind}
    </EntityCard>
  );
}

export function CommunitySiteCard({ id, website }: { id: string; website?: WebsiteSnapshot }) {
  const site = publicLearningSite(id);
  if (!site) return null;
  const brand = siteProfileBrand(id, website);
  return (
    <EntityCard
      presentation="rich"
      eyebrow="Learning site"
      title={site.name}
      href={"#/community/sites/" + site.id}
      subtitle={<RecordAttribution {...institutionAttribution(site.institution.name)} />}
      leading={<Avatar name={site.name} photoSrc={brand.imageSrc} shape="square" fallbackIcon="site" />}
      meta={site.offerings.length + " public classes"}
    >
      {brand.about ?? "Explore the classes and activities at this learning location."}
    </EntityCard>
  );
}

export function CommunityEventCard({
  event,
  href,
  reason,
}: {
  event: {
    title: string;
    type: string;
    description: string;
    date: string;
    start: string;
    end: string;
    location: string;
    siteId?: string;
    publicSiteId?: string;
    status?: string;
  };
  href: string;
  reason?: string;
}) {
  const site = siteAttribution(event.siteId ?? event.publicSiteId);
  return (
    <EntityCard
      presentation="rich"
      eyebrow={event.type}
      title={event.title}
      href={href}
      leading={<Avatar name={event.title} shape="square" fallbackIcon="calendar" />}
      subtitle={site && <RecordAttribution {...site} />}
      status={
        <StatusBadge tone={event.status === "cancelled" ? "danger" : event.status === "completed" ? "success" : "info"}>
          {event.status ? event.status.charAt(0).toUpperCase() + event.status.slice(1) : "Published"}
        </StatusBadge>
      }
      facts={[
        { label: "When", value: event.date + " · " + event.start + "–" + event.end + " Pacific" },
        { label: "Where", value: event.location },
      ]}
      meta={reason}
    >
      {event.description}
    </EntityCard>
  );
}
