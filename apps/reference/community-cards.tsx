import { demoPortrait } from "../../src/reference/fixtures/example-record-images";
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

import { communityDateLabel, communityScheduleLabel, communityTimeRange } from "./community-schedule";

export function learningScheduleLabel(offering: DemoOffering) {
  return offering.schedule ? communityScheduleLabel(offering.schedule) : "Schedule not published";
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
  const date = schedule && communityDateLabel(schedule.date);
  return (
    <EntityCard
      presentation="rich"
      eyebrow={offering.experienceProfile === "community-workshop" ? "Workshop" : "Class"}
      title={offering.title}
      href={href ?? "#" + publicLearningPath(offering.id)}
      subtitle={<RecordAttribution {...institutionAttribution(offering.organization)} />}
      coverImageSrc={brand.imageSrc}
      coverPresentation="media"
      coverImageFit="contain"
      leading={brand.imageSrc ? undefined : <Avatar name={offering.title} shape="square" fallbackIcon="class" />}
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
                  {communityTimeRange(schedule.start, schedule.end)}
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
      leading={<Avatar name={person.name} photoSrc={demoPortrait(person.id)} />}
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
        { label: "When", value: communityScheduleLabel(event) },
        { label: "Where", value: event.location },
      ]}
      meta={reason}
    >
      {event.description}
    </EntityCard>
  );
}
