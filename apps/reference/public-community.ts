import { publicInstitution, publicLearningSite, publicLearningOffering } from "./ecosystem-state.ts";
import { type CommunityEvent } from "./event-state.ts";

/** Explicitly fictional, public editorial records. No staff or participant directory is consulted. */
const faculty = [
  { id: "shcu-maya-thompson", institutionId: "shcu", siteId: "shcu-reference-site",
    name: "Maya Thompson", role: "Digital skills instructor",
    biography: "Illustrative instructor for the SHCU demonstration, helping adult learners build confidence with everyday technology.",
    expertise: ["Digital literacy", "AI foundations"], offeringIds: ["demo-shcu-digital"] },
] as const;
const programs = [
  { id: "shcu-digital-confidence", institutionId: "shcu", siteId: "shcu-reference-site",
    name: "Digital Confidence", description: "Illustrative community learning program for practical digital skills and introductory AI.",
    offeringIds: ["demo-shcu-digital"], facultyIds: ["shcu-maya-thompson"] },
] as const;
const editorial = {
  shcu: {
    about: "An illustrative community learning experience connecting adults and families with practical education close to home.",
    community: "Explore lifelong learning, digital confidence and community-rooted education. This profile demonstrates a possible SHCU experience; it is not an official institutional announcement.",
  },
  "community-learning-network": {
    about: "A fictional network of accessible community learning opportunities for adults and families.",
    community: "Explore practical workshops, financial wellness and technology learning.",
  },
  "community-university": {
    about: "An illustrative community education provider.",
    community: "Explore community health education and learning for everyday life.",
  },
} as const;

export function publicFaculty(id: string) {
  const person = faculty.find((item) => item.id === id);
  if (!person) return undefined;
  const institution = publicInstitution(person.institutionId);
  const site = publicLearningSite(person.siteId);
  if (!institution || !site || site.institution.id !== institution.id) return undefined;
  return { ...person, institution, site, offerings: site.offerings.filter((item) => person.offeringIds.some((id) => id === item.id)) };
}
export function publicProgram(id: string) {
  const program = programs.find((item) => item.id === id);
  if (!program) return undefined;
  const institution = publicInstitution(program.institutionId);
  const site = publicLearningSite(program.siteId);
  if (!institution || !site || site.institution.id !== institution.id) return undefined;
  return { ...program, institution, site,
    offerings: site.offerings.filter((item) => program.offeringIds.some((id) => id === item.id)),
    faculty: faculty.filter((item) => program.facultyIds.some((id) => id === item.id) && item.institutionId === institution.id && item.siteId === site.id),
  };
}
export function publicOfferingRelationships(id: string) {
  const offering = publicLearningOffering(id);
  if (!offering) return { faculty: [], programs: [] };
  return {
    faculty: faculty.filter((item) => publicFaculty(item.id)?.offerings.some((entry) => entry.id === id)),
    programs: programs.filter((item) => publicProgram(item.id)?.offerings.some((entry) => entry.id === id)),
  };
}

/** Only published, public events explicitly attributed to the selected public site. */
export function publicCommunityEvents(rows: readonly CommunityEvent[], institutionId: string, siteId?: string) {
  return rows.flatMap((event) => {
    const site = event.publicSiteId ? publicLearningSite(event.publicSiteId) : undefined;
    if (!site || site.institution.id !== institutionId || (siteId && site.id !== siteId) ||
      event.audience !== "public" || event.status !== "published" || !event.publishedOnce) return [];
    // Project only public information; never expose registrations, attendance, feedback or internal follow-up.
    return [{ id: event.id, title: event.title, description: event.description, type: event.type,
      date: event.date, start: event.start, end: event.end, location: event.location, siteId: site.id }];
  }).sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
}
export function publicCommunityProfile(institutionId: string, siteId: string | undefined, events: readonly CommunityEvent[]) {
  const institution = publicInstitution(institutionId);
  const site = siteId ? publicLearningSite(siteId) : undefined;
  if (!institution || (siteId && site?.institution.id !== institution.id)) return undefined;
  const matches = (item: { institutionId: string; siteId: string }) =>
    item.institutionId === institutionId && (!siteId || item.siteId === siteId);
  return {
    editorial: editorial[institutionId as keyof typeof editorial],
    faculty: faculty.filter(matches),
    programs: programs.filter(matches),
    events: publicCommunityEvents(events, institutionId, siteId),
  };
}
export function publicFacultyHref(id: string) { return "#/community/faculty/" + encodeURIComponent(id); }
export function publicProgramHref(id: string) { return "#/community/programs/" + encodeURIComponent(id); }
