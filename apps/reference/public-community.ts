import {
  publicInstitution,
  publicInstitutions,
  publicLearningSite,
  publicLearningSiteHref,
  publicLearningOffering,
  personalLearningOfferings,
  type DemoOffering,
  type InstitutionFollow,
} from "./ecosystem-state.ts";
import { type CommunityEvent } from "./event-state.ts";

/** Explicitly fictional, public editorial records. No staff or participant directory is consulted. */
const faculty = [
  {
    id: "shcu-maya-thompson",
    institutionId: "shcu",
    siteId: "shcu-reference-site",
    name: "Maya Thompson",
    role: "Digital skills instructor",
    biography: "Instructor helping adult learners build confidence with everyday technology.",
    expertise: ["Digital literacy", "AI foundations"],
    teachingApproach: "Guided demonstrations, practical exercises and time to review unfamiliar concepts.",
    offeringIds: ["demo-shcu-digital"],
  },
  {
    id: "cln-jordan-reed",
    institutionId: "community-learning-network",
    siteId: "community-learning-center",
    name: "Jordan Reed",
    role: "Financial wellness educator",
    biography:
      "Educator who introduces adults to everyday financial concepts and questions to consider when planning retirement.",
    expertise: ["Financial literacy", "Retirement education"],
    teachingApproach:
      "Plain-language explanations, practical examples and questions to discuss with qualified advisers.",
    offeringIds: ["demo-finance", "demo-ira-rollovers", "demo-social-security"],
  },
  {
    id: "cln-casey-morgan",
    institutionId: "community-learning-network",
    siteId: "community-learning-center",
    name: "Casey Morgan",
    role: "Digital literacy educator",
    biography: "Educator focused on approachable technology learning and online safety for adults.",
    expertise: ["Digital literacy", "Online safety"],
    teachingApproach: "Step-by-step demonstrations and practice with familiar everyday technology.",
    offeringIds: ["demo-technology", "demo-online-safety"],
  },
  {
    id: "cu-riley-james",
    institutionId: "community-university",
    siteId: "community-university",
    name: "Riley James",
    role: "Community health educator",
    biography: "Educator who helps adults explore general health education and community resources.",
    expertise: ["Community health education", "Community resources"],
    teachingApproach: "Accessible group learning about general health education and community resources.",
    offeringIds: ["demo-community"],
  },
] as const;
const programs = [
  {
    id: "shcu-digital-confidence",
    institutionId: "shcu",
    siteId: "shcu-reference-site",
    name: "Digital Confidence",
    description: "Illustrative community learning program for practical digital skills and introductory AI.",
    offeringIds: ["demo-shcu-digital"],
    facultyIds: ["shcu-maya-thompson"],
  },
  {
    id: "cln-financial-wellness",
    institutionId: "community-learning-network",
    siteId: "community-learning-center",
    name: "Financial Wellness and Retirement",
    description: "Learning pathway covering everyday financial literacy and retirement questions.",
    offeringIds: ["demo-finance", "demo-ira-rollovers", "demo-social-security"],
    facultyIds: ["cln-jordan-reed"],
  },
  {
    id: "cln-digital-literacy",
    institutionId: "community-learning-network",
    siteId: "community-learning-center",
    name: "Everyday Digital Literacy",
    description: "Learning pathway for everyday technology confidence and online safety.",
    offeringIds: ["demo-technology", "demo-online-safety"],
    facultyIds: ["cln-casey-morgan"],
  },
] as const;
const editorial = {
  shcu: {
    about:
      "An illustrative community learning experience connecting adults and families with practical education close to home.",
    community:
      "Explore lifelong learning, digital confidence and community-rooted education. This profile demonstrates a possible SHCU experience; it is not an official institutional announcement.",
  },
  "community-learning-network": {
    about: "A network of accessible community learning opportunities for adults and families.",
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
  return {
    ...person,
    institution,
    site,
    offerings: site.offerings.filter((item) => person.offeringIds.some((id) => id === item.id)),
  };
}
export function publicProgram(id: string) {
  const program = programs.find((item) => item.id === id);
  if (!program) return undefined;
  const institution = publicInstitution(program.institutionId);
  const site = publicLearningSite(program.siteId);
  if (!institution || !site || site.institution.id !== institution.id) return undefined;
  return {
    ...program,
    institution,
    site,
    offerings: site.offerings.filter((item) => program.offeringIds.some((id) => id === item.id)),
    faculty: faculty.filter(
      (item) =>
        program.facultyIds.some((id) => id === item.id) &&
        item.institutionId === institution.id &&
        item.siteId === site.id,
    ),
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

/** Illustrative public editorial copy, not operational enrollment rules. */
const offeringEditorial: Readonly<
  Record<
    string,
    { headline?: string; overview: string; audience: string; objectives: readonly string[]; preparation: string }
  >
> = {
  "demo-shcu-digital": {
    headline: "Build confidence with digital tools and AI",
    overview:
      "Explore everyday digital tools and the foundations of artificial intelligence through guided examples and practical application.",
    audience: "Adults exploring digital skills and introductory AI.",
    objectives: [
      "Recognize common digital tools and their uses.",
      "Describe basic AI concepts in everyday language.",
      "Practice applying a digital or AI tool to a familiar task.",
      "Review responsible use and identify a next learning step.",
    ],
    preparation: "Review any joining or device instructions provided by the institution before attending.",
  },
  "demo-ira-rollovers": {
    overview: "An introductory educational workshop about retirement account rollover options.",
    audience: "Adults interested in understanding retirement account options.",
    objectives: [
      "Recognize common rollover and transfer concepts.",
      "Identify questions about costs, timing and account rules to discuss with a qualified adviser.",
    ],
    preparation: "Bring general questions, not personal account numbers or financial documents.",
  },
  "demo-online-safety": {
    headline: "Make safer choices online",
    overview: "Practice spotting suspicious messages and making safer choices when using everyday digital services.",
    audience: "Adults who want to build confidence with online safety.",
    objectives: [
      "Recognize common warning signs in suspicious messages.",
      "Practice checking a message before responding or opening a link.",
    ],
    preparation: "Use fictional examples; do not bring passwords or private messages.",
  },
  "demo-technology": {
    headline: "Make everyday technology work for you",
    overview: "Build everyday digital confidence through six introductory sessions and guided practice.",
    audience: "Older adults interested in using technology for everyday tasks.",
    objectives: ["Practice common device, internet and email tasks.", "Explore video calls and safer online habits."],
    preparation: "Check the provider's device and joining instructions before attending.",
  },
};

export function publicOfferingEditorial(id: string) {
  return publicLearningOffering(id) ? offeringEditorial[id] : undefined;
}

/** Search only offering metadata and explicitly public educator and program relationships. */
export function publicOfferingSearchText(offering: DemoOffering) {
  const relationships = publicOfferingRelationships(offering.id);
  return [
    offering.title,
    offering.description,
    offering.organization,
    offering.site,
    ...offering.lessons,
    ...relationships.faculty.flatMap((person) => [person.name, person.role, ...person.expertise]),
    ...relationships.programs.flatMap((program) => [program.name, program.description]),
  ]
    .join(" ")
    .toLowerCase();
}

/** Explicit related classes first, followed by classes sharing a public program or educator. */
export function relatedPublicOfferings(id: string) {
  const offering = publicLearningOffering(id);
  if (!offering) return [];
  const relationships = publicOfferingRelationships(id);
  return personalLearningOfferings
    .filter((item) => item.id !== id && !!publicLearningOffering(item.id))
    .flatMap((item) => {
      const explicit = item.relatedTo?.includes(id) || offering.relatedTo?.includes(item.id);
      const other = publicOfferingRelationships(item.id);
      const sameProgram = relationships.programs.some((program) => other.programs.some((row) => row.id === program.id));
      const sameFaculty = relationships.faculty.some((person) => other.faculty.some((row) => row.id === person.id));
      const score = explicit ? 3 : sameProgram ? 2 : sameFaculty ? 1 : 0;
      return score ? [{ item, score }] : [];
    })
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

/** Only published, public events explicitly attributed to the selected public site. */
export function publicCommunityEvents(rows: readonly CommunityEvent[], institutionId: string, siteId?: string) {
  return rows
    .flatMap((event) => {
      const site = event.publicSiteId ? publicLearningSite(event.publicSiteId) : undefined;
      if (
        !site ||
        site.institution.id !== institutionId ||
        (siteId && site.id !== siteId) ||
        event.audience !== "public" ||
        event.status !== "published" ||
        !event.publishedOnce
      )
        return [];
      // Project only public information; never expose registrations, attendance, feedback or internal follow-up.
      return [
        {
          id: event.id,
          title: event.title,
          description: event.description,
          type: event.type,
          date: event.date,
          start: event.start,
          end: event.end,
          location: event.location,
          siteId: site.id,
        },
      ];
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
}
export function publicInstitutionEditorial(id: string) {
  return publicInstitution(id) ? editorial[id as keyof typeof editorial] : undefined;
}

export function publicCommunityProfile(
  institutionId: string,
  siteId: string | undefined,
  events: readonly CommunityEvent[],
) {
  const institution = publicInstitution(institutionId);
  const site = siteId ? publicLearningSite(siteId) : undefined;
  if (!institution || (siteId && site?.institution.id !== institution.id)) return undefined;
  const matches = (item: { institutionId: string; siteId: string }) =>
    item.institutionId === institutionId && (!siteId || item.siteId === siteId);
  return {
    editorial: publicInstitutionEditorial(institutionId),
    faculty: faculty.filter(matches),
    programs: programs.filter(matches),
    events: publicCommunityEvents(events, institutionId, siteId),
  };
}
export function publicFacultyHref(id: string) {
  return "#/community/faculty/" + encodeURIComponent(id);
}
export function publicProgramHref(id: string) {
  return "#/community/programs/" + encodeURIComponent(id);
}

/** Public announcements are editorial fixtures, not generated from private membership or enrollment. */
const announcements = [
  {
    id: "shcu-digital-welcome",
    institutionId: "shcu",
    title: "Explore digital confidence",
    body: "Discover the illustrative Digital Skills & AI Foundations class and the Digital Confidence program.",
    publishedAt: "2026-12-06T18:00:00Z",
    path: "/community/institutions/shcu",
  },
  {
    id: "center-financial-wellness",
    institutionId: "community-learning-network",
    title: "Explore financial wellness",
    body: "Explore the reference catalog of practical financial wellness workshops.",
    publishedAt: "2026-12-06T18:00:00Z",
    path: "/community/institutions/community-learning-network",
  },
] as const;
export function publicInstitutionAnnouncements(id: string) {
  return publicInstitution(id) ? announcements.filter((item) => item.institutionId === id) : [];
}
export function followedAnnouncements(follows: readonly InstitutionFollow[]) {
  return announcements.filter((item) => follows.some((row) => row.id === item.institutionId && row.announcements));
}
export function publicCommunitySearch(events: readonly CommunityEvent[] = []) {
  return publicInstitutions().flatMap((institution) => {
    const profile = publicCommunityProfile(institution.id, undefined, events);
    const sites = [...new Set(institution.offerings.map((item) => item.site))];
    return [
      {
        path: "/community/institutions/" + institution.id,
        label: institution.name,
        detail: "Institution · " + institution.kind,
        keywords: institution.id + " " + sites.join(" "),
      },
      ...[
        ...new Map(
          institution.offerings.flatMap((item) => {
            const href = publicLearningSiteHref(item);
            return href ? [[href, item.site] as const] : [];
          }),
        ),
      ].map(([href, label]) => ({
        path: href.slice(1),
        label,
        detail: "Site · " + institution.name,
        keywords: institution.name,
      })),
      ...institution.offerings.map((item) => ({
        path: "/community/classes/" + item.id,
        label: item.title,
        detail: "Class · " + institution.name,
        keywords: publicOfferingSearchText(item),
      })),
      ...(profile?.faculty ?? []).map((item) => ({
        path: "/community/faculty/" + item.id,
        label: item.name,
        detail: "Faculty · " + institution.name,
        keywords: [
          item.role,
          ...item.expertise,
          ...(publicFaculty(item.id)?.offerings.map((row) => row.title) ?? []),
        ].join(" "),
      })),
      ...(profile?.programs ?? []).map((item) => ({
        path: "/community/programs/" + item.id,
        label: item.name,
        detail: "Program · " + institution.name,
        keywords: [
          item.description,
          ...(publicProgram(item.id)?.offerings.map((row) => row.title) ?? []),
          ...(publicProgram(item.id)?.faculty.map((row) => row.name) ?? []),
        ].join(" "),
      })),
      ...(profile?.events ?? []).map((item) => ({
        path: "/community/events/" + item.id,
        label: item.title,
        detail: "Event · " + institution.name,
        keywords: item.description + " " + item.location,
      })),
    ];
  });
}
