import { demoPortrait } from "../../src/reference/fixtures/example-record-images";
import type { ReactNode } from "react";
import {
  Avatar,
  EntityCard,
  OpportunityCard,
  PersonCard,
  RecordAttribution,
  StatusBadge,
  type LearningCatalogStatus,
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
  status?: LearningCatalogStatus;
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
    <OpportunityCard
      title={offering.title}
      href={href ?? "#" + publicLearningPath(offering.id)}
      provider={institutionAttribution(offering.organization)}
      imageSrc={brand.imageSrc}
      status={status}
      description={offering.description}
      schedule={date ? date + (schedule ? " · " + communityTimeRange(schedule.start, schedule.end) : "") : undefined}
      delivery={offering.delivery}
      price="Free"
      location={<RecordAttribution {...attribution.site} />}
      people={faculty.map((person) => ({ name: person.name, href: publicFacultyHref(person.id) }))}
      commands={headerActions}
      note={reason}
      actions={actions}
    />
  );
}

/** Public faculty lookup only; presentation is shared by all people. */
export function CommunityFacultyCard({ id }: { id: string }) {
  const person = publicFaculty(id);
  if (!person) return null;
  return (
    <PersonCard
      name={person.name}
      photoSrc={demoPortrait(person.id)}
      roles={[person.role]}
      href={publicFacultyHref(person.id)}
      orientation="vertical"
      size="md"
      meta={person.expertise.join(" · ")}
    />
  );
}

export function CommunityProgramCard({ id }: { id: string }) {
  const program = publicProgram(id);
  if (!program) return null;
  return (
    <EntityCard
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
