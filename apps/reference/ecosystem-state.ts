// Permanent fictional offerings. No real partner, credentials or service calls.
import { isLearnerRecordId } from "./persona.ts";
import type { ProgramCourseSource, ProgramPlan } from "./program-plan-state.ts";

export type DemoExperienceProfile =
  | "community-workshop"
  | "structured-learning"
  | "certificate-program"
  | "youth-enrichment"
  | "academic"
  | "learning-community";

export type DemoOffering = {
  experienceProfile?: DemoExperienceProfile;
  /** Host site time zone; schedules without one are Pacific. */
  timezone?: string;
  /** Assigned lead instructor of a Program Class, when no public faculty relationship exists. */
  leadInstructor?: string;
  id: string;
  title: string;
  organization: string;
  site: string;
  delivery: string;
  capacity: number;
  admission: "direct" | "guardian" | "application";
  description: string;
  lessons: readonly string[];
  national?: boolean;
  registrationOpen?: boolean;
  curriculumVersion?: number;
  lessonBodies?: Readonly<Record<string, string>>;
  schedule?: { date: string; start: string; end: string };
  relatedTo?: readonly string[];
};

export const demoOfferings: readonly DemoOffering[] = [
  {
    id: "demo-leadership",
    experienceProfile: "certificate-program",
    title: "National Leadership Initiative",
    organization: "National Denomination",
    site: "Online national program",
    delivery: "Self-paced",
    capacity: 100,
    admission: "direct",
    description: "One-hour leadership development; no physical learning center required.",
    lessons: ["Leadership foundations", "Community engagement", "Knowledge review"],
    national: true,
  },
  {
    id: "demo-finance",
    experienceProfile: "community-workshop",
    title: "Financial Wellness",
    organization: "Community Learning Network",
    site: "Community Learning Center",
    delivery: "In person",
    capacity: 20,
    admission: "direct",
    description: "Free community workshop series.",
    lessons: ["Budgeting", "Saving", "Credit", "Financial goals"],
  },
  {
    id: "demo-technology",
    experienceProfile: "structured-learning",
    title: "Technology for Older Adults",
    organization: "Community Learning Network",
    site: "Community Learning Center",
    delivery: "In person",
    capacity: 16,
    admission: "direct",
    description: "Six sessions for everyday digital confidence.",
    lessons: ["Devices", "Internet", "Email", "Online safety", "Video calls", "Practice"],
  },
  {
    id: "demo-after-school",
    experienceProfile: "youth-enrichment",
    title: "After-School Learning",
    organization: "Community Learning Network",
    site: "Community Learning Center",
    delivery: "In person",
    capacity: 24,
    admission: "guardian",
    description: "Grades 6–12; guardian registration and consent required.",
    lessons: ["Orientation", "Academic enrichment"],
  },
  {
    id: "demo-community",
    experienceProfile: "structured-learning",
    title: "Community Health Education",
    organization: "Community University",
    site: "Community University",
    delivery: "Hybrid",
    capacity: 30,
    admission: "direct",
    description: "General community health education; no medical records.",
    lessons: ["Healthy habits", "Community resources", "Personal action plan"],
  },
  {
    id: "demo-shcu-digital",
    experienceProfile: "community-workshop",
    title: "Digital Skills & AI Foundations",
    organization: "South Hayward Community University",
    site: "SHCU reference site",
    delivery: "Hybrid",
    capacity: 24,
    admission: "direct",
    description: "Explore essential digital skills and practical applications of artificial intelligence.",
    lessons: ["Digital foundations", "AI basics", "Practical application", "Review"],
  },
  {
    id: "demo-ira-rollovers",
    experienceProfile: "community-workshop",
    title: "Understanding IRA Rollovers",
    organization: "Community Learning Network",
    site: "Community Learning Center",
    delivery: "In person",
    capacity: 20,
    admission: "direct",
    description: "A free introductory workshop about retirement account rollover options.",
    lessons: ["Understanding rollover options"],
    schedule: { date: "2026-12-09", start: "10:00", end: "11:00" },
    relatedTo: ["demo-finance"],
  },
  {
    id: "demo-social-security",
    experienceProfile: "community-workshop",
    title: "Making Sense of Social Security",
    organization: "Community Learning Network",
    site: "Community Learning Center",
    delivery: "In person",
    capacity: 20,
    admission: "direct",
    description: "Learn about Social Security basics and questions to consider when planning retirement.",
    lessons: ["Social Security basics"],
    schedule: { date: "2026-12-16", start: "10:00", end: "11:30" },
    relatedTo: ["demo-finance", "demo-ira-rollovers"],
  },
  {
    id: "demo-online-safety",
    experienceProfile: "community-workshop",
    title: "Recognizing Online Scams",
    organization: "Community Learning Network",
    site: "Community Learning Center",
    delivery: "In person",
    capacity: 16,
    admission: "direct",
    description: "Practice recognizing suspicious messages and protecting personal information.",
    lessons: ["Recognizing suspicious messages"],
    schedule: { date: "2026-12-12", start: "11:00", end: "12:00" },
    relatedTo: ["demo-technology", "demo-shcu-digital"],
  },
  {
    id: "demo-ministry",
    experienceProfile: "certificate-program",
    title: "Ministry & Theology Certificate",
    organization: "Theological Institute",
    site: "Theological Institute",
    delivery: "Hybrid",
    capacity: 25,
    admission: "application",
    description: "Illustrative six-course certificate; admission review required.",
    lessons: [
      "Church history",
      "Biblical interpretation",
      "Theology",
      "Leadership",
      "Community development",
      "Capstone",
    ],
  },
  {
    id: "demo-secondary",
    experienceProfile: "academic",
    title: "Secondary Academy",
    organization: "Grades 6–12 Academy",
    site: "Grades 6–12 Academy",
    delivery: "Hybrid",
    capacity: 30,
    admission: "application",
    description: "Formal grades 6–12 education; academic admission required.",
    lessons: ["Orientation", "Academic planning"],
  },
];

export const demoOrganizations = [
  { id: "national-denomination", name: "National Denomination", kind: "National education network" },
  { id: "regional-jurisdiction", name: "Regional Jurisdiction", kind: "Affiliated regional network" },
  { id: "local-congregation", name: "Local Congregation", kind: "Affiliated congregation" },
  { id: "shcu", name: "South Hayward Community University", kind: "Illustrative community education" },
  { id: "community-university", name: "Community University", kind: "Independent community education" },
  { id: "theological-institute", name: "Theological Institute", kind: "Illustrative institutional education" },
  { id: "secondary-academy", name: "Grades 6–12 Academy", kind: "Formal secondary education" },
] as const;

export type EcosystemState = Record<string, string[]>;

export function restoreEcosystem(
  raw: unknown,
  afterSchoolApproved = false,
  admissions: AcademicAdmissions = {},
  offerings: readonly DemoOffering[] = demoOfferings,
): EcosystemState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(
    offerings.flatMap((offering) => {
      const value = (raw as Record<string, unknown>)[offering.id];
      return (offering.admission === "direct" ||
        (offering.id === "demo-after-school" && afterSchoolApproved) ||
        (offering.admission === "application" && admissions[offering.id] === "approved")) &&
        Array.isArray(value)
        ? [[offering.id, offering.lessons.filter((lesson) => value.includes(lesson))]]
        : [];
    }),
  );
}

export type AcademicAdmissions = Record<string, "submitted" | "approved">;

export function restoreAcademicAdmissions(raw: unknown): AcademicAdmissions {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const entries = raw as Record<string, unknown>;
  return Object.fromEntries(
    demoOfferings.flatMap((offering) => {
      const status = entries[offering.id];
      return offering.admission === "application" && (status === "submitted" || status === "approved")
        ? [[offering.id, status]]
        : [];
    }),
  );
}

export type AfterSchoolAdmission = "not-started" | "consented" | "approved";

export function restoreAfterSchoolAdmission(raw: unknown): AfterSchoolAdmission {
  return raw === "consented" || raw === "approved" ? raw : "not-started";
}

export function completeDemoLesson(
  state: EcosystemState,
  id: string,
  lesson: string,
  offerings: readonly DemoOffering[] = demoOfferings,
): EcosystemState {
  const offering = offerings.find((item) => item.id === id);
  const completed = state[id];
  if (!offering?.lessons.includes(lesson) || !completed || completed.includes(lesson)) return state;
  return { ...state, [id]: [...completed, lesson] };
}

// Stable URL-compatible keys for the fixed fictional lesson catalog.
export function demoLessonId(lesson: string) {
  return lesson
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function demoRegistrationPath(id: string) {
  return "/register/" + encodeURIComponent(id);
}

export function demoEnrollmentCount(state: EcosystemState, offerings: readonly DemoOffering[]) {
  return offerings.filter((offering) => Object.hasOwn(state, offering.id)).length;
}

export function demoCompletionCount(state: EcosystemState, offerings: readonly DemoOffering[]) {
  return offerings.filter((offering) => state[offering.id]?.length === offering.lessons.length).length;
}

export type NetworkDistribution = {
  regionalVersion: number | null;
  localVersion: number | null;
  classVersion: number | null;
  /** Actual registry site and Class-specific capacity confirmed for local delivery. */
  siteId: string | null;
  capacity: number | null;
  siteReady: boolean;
  /** Seeded instructor or an eligible staff record id. */
  facilitatorId: string | null;
  registrationOpen: boolean;
};

export type NetworkAttendance = "present" | "late" | "absent" | "excused";
export type NetworkClassEvidence = {
  attendance: NetworkAttendance | null;
  assessmentScore: number | null;
};

export const initialNetworkClassEvidence: NetworkClassEvidence = {
  attendance: null,
  assessmentScore: null,
};

export const initialNetworkDistribution: NetworkDistribution = {
  regionalVersion: null,
  localVersion: null,
  classVersion: null,
  siteId: null,
  capacity: null,
  siteReady: false,
  facilitatorId: null,
  registrationOpen: false,
};

export function restoreNetworkDistribution(
  raw: unknown,
  versions: readonly number[],
  facilitatorIds: readonly string[] = ["jordan"],
  activeFacilitatorIds: readonly string[] = facilitatorIds,
  siteIds: readonly string[] = [],
  activeSiteIds: readonly string[] = siteIds,
): NetworkDistribution {
  if (!raw || typeof raw !== "object") return initialNetworkDistribution;
  const value = raw as Partial<NetworkDistribution>;
  const valid = (id: unknown): id is number => typeof id === "number" && versions.includes(id);
  const regionalVersion = valid(value.regionalVersion) ? value.regionalVersion : null;
  const localVersion =
    regionalVersion !== null && valid(value.localVersion) && value.localVersion <= regionalVersion
      ? value.localVersion
      : null;
  const classVersion =
    localVersion !== null && valid(value.classVersion) && value.classVersion <= localVersion
      ? value.classVersion
      : null;
  // Older saves had no site identity. Migrate only when the registry establishes one unambiguous local site.
  const requestedSite = typeof value.siteId === "string" ? value.siteId : null;
  const legacySite =
    classVersion !== null && value.siteReady === true && !requestedSite && !siteIds.length ? "legacy-local" : null;
  const siteId =
    classVersion !== null &&
    (legacySite ||
      (requestedSite
        ? !siteIds.length || siteIds.includes(requestedSite)
        : value.siteReady === true && siteIds.length === 1))
      ? (legacySite ?? requestedSite ?? siteIds[0]!)
      : null;
  const capacity =
    classVersion !== null &&
    ((Number.isSafeInteger(value.capacity) && Number(value.capacity) > 0 && Number(value.capacity) <= 10000) ||
      (value.capacity === undefined && value.siteReady === true && siteId !== null))
      ? value.capacity === undefined
        ? 24
        : Number(value.capacity)
      : null;
  const siteReady = classVersion !== null && value.siteReady === true && siteId !== null && capacity !== null;
  const facilitatorId =
    classVersion !== null && typeof value.facilitatorId === "string" && facilitatorIds.includes(value.facilitatorId)
      ? value.facilitatorId
      : null;
  return {
    regionalVersion,
    localVersion,
    classVersion,
    siteId: siteReady ? siteId : null,
    capacity: siteReady ? capacity : null,
    siteReady,
    facilitatorId,
    registrationOpen:
      siteReady &&
      facilitatorId !== null &&
      activeFacilitatorIds.includes(facilitatorId) &&
      (!activeSiteIds.length || activeSiteIds.includes(siteId!)) &&
      value.registrationOpen === true,
  };
}

export function networkDeliveryReady(distribution: NetworkDistribution, facilitators?: readonly { id: string }[]) {
  return (
    distribution.classVersion !== null &&
    distribution.siteReady &&
    distribution.siteId !== null &&
    distribution.capacity !== null &&
    distribution.facilitatorId !== null &&
    (!facilitators || facilitators.some((person) => person.id === distribution.facilitatorId))
  );
}

export function networkOffering(
  distribution: NetworkDistribution,
  versions: readonly { id: number; items: readonly { id: string; title: string; body: string }[] }[],
  facilitators?: readonly { id: string }[],
  location: { organization: string; site: string; timezone?: string } = {
    organization: "Local Congregation",
    site: "Local Congregation",
  },
): DemoOffering | undefined {
  const version = versions.find((item) => item.id === distribution.classVersion);
  if (!version?.items.length) return undefined;
  const used = new Set<string>();
  const entries = version.items.map((item, index) => {
    let title = item.title;
    while (!demoLessonId(title) || used.has(demoLessonId(title))) title += " " + (index + 1);
    used.add(demoLessonId(title));
    return { title, body: item.body };
  });
  return {
    id: "network-local",
    title: "AI & Digital Skills · " + location.site,
    organization: location.organization,
    site: location.site,
    delivery: "Facilitated",
    capacity: distribution.capacity ?? 24,
    ...(location.timezone ? { timezone: location.timezone } : {}),
    admission: "direct",
    description: "Local delivery of the national curriculum pinned to version " + version.id + ".",
    lessons: entries.map((item) => item.title),
    lessonBodies: Object.fromEntries(entries.map((item) => [item.title, item.body])),
    curriculumVersion: version.id,
    national: true,
    registrationOpen: networkDeliveryReady(distribution, facilitators) && distribution.registrationOpen,
  };
}

/** Evidence for the single represented local learner, session and assessment.
 * It is deliberately unavailable until the pinned Class is ready and registered. */
export function restoreNetworkClassEvidence(
  raw: unknown,
  distribution: NetworkDistribution,
  versions: Parameters<typeof networkOffering>[1],
  ecosystem: EcosystemState,
): NetworkClassEvidence {
  const offering = networkOffering(distribution, versions);
  const completed = ecosystem["network-local"];
  if (!raw || typeof raw !== "object" || !networkDeliveryReady(distribution) || !offering || !completed)
    return initialNetworkClassEvidence;
  const value = raw as Partial<NetworkClassEvidence>;
  const attendance = ["present", "late", "absent", "excused"].includes(String(value.attendance))
    ? (value.attendance as NetworkAttendance)
    : null;
  const activitiesComplete =
    offering.lessons.length > 0 && offering.lessons.every((lesson) => completed.includes(lesson));
  const assessmentScore =
    attendance !== null &&
    activitiesComplete &&
    Number.isInteger(value.assessmentScore) &&
    Number(value.assessmentScore) >= 0 &&
    Number(value.assessmentScore) <= 5
      ? Number(value.assessmentScore)
      : null;
  return { attendance, assessmentScore };
}

export function programOfferings(
  plans: readonly ProgramPlan[],
  sources: readonly ProgramCourseSource[],
  locate: (siteId?: string) => { site: string; organization: string; timezone: string },
  instructorName?: (facultyId: string) => string,
  staffInvitations?: readonly { id: string; role: string; site: string; status: string }[],
): readonly DemoOffering[] {
  const profiles = {
    workshop: "community-workshop",
    structured: "structured-learning",
    certificate: "certificate-program",
    youth: "youth-enrichment",
    academic: "academic",
  } as const;
  return plans.flatMap((planned) =>
    planned.classRecords.flatMap((record) => {
      const course = sources.find((item) => item.id === record.courseId);
      const version = course?.curriculum.versions.find((item) => item.id === record.classCurriculumVersion);
      const schedule = record.schedules[0];
      if (!record.published || !schedule || !version?.items.length) return [];
      const location = locate(record.deployment.site);
      const siteId = record.deployment.site ?? "center";
      const facultyActive =
        planned.organizationId === "community" && record.deployment.facultyId === "teacher"
          ? true
          : !staffInvitations ||
            staffInvitations.some(
              (item) =>
                item.id === record.deployment.facultyId &&
                item.site === siteId &&
                item.role === "Instructor" &&
                item.status === "active",
            );
      const used = new Set<string>();
      const entries = version.items.map((item, index) => {
        let title = item.title;
        while (!demoLessonId(title) || used.has(demoLessonId(title))) title += " " + (index + 1);
        used.add(demoLessonId(title));
        return { title, body: item.body };
      });
      return [
        {
          id: record.id,
          title: record.title,
          organization: location.organization,
          site: location.site,
          timezone: location.timezone,
          ...(instructorName ? { leadInstructor: instructorName(record.deployment.facultyId) } : {}),
          delivery: planned.delivery,
          capacity: record.deployment.capacity,
          admission: "direct" as const,
          description: planned.description,
          lessons: entries.map((item) => item.title),
          lessonBodies: Object.fromEntries(entries.map((item) => [item.title, item.body])),
          curriculumVersion: version.id,
          experienceProfile: profiles[planned.profile],
          schedule,
          registrationOpen: record.registrationOpen && facultyActive,
        },
      ];
    }),
  );
}

export function ecosystemOfferings(
  distribution: NetworkDistribution,
  versions: Parameters<typeof networkOffering>[1],
  programs: readonly DemoOffering[] = [],
  facilitators?: readonly { id: string }[],
  location?: Parameters<typeof networkOffering>[3],
): readonly DemoOffering[] {
  const local = networkOffering(distribution, versions, facilitators, location);
  return [...demoOfferings, ...programs, ...(local ? [local] : [])];
}

/** Individual demo placements, deliberately separate from Alex's institutional records. */
export const personalLearningOfferings = demoOfferings.filter((offering) =>
  [
    "demo-finance",
    "demo-technology",
    "demo-community",
    "demo-shcu-digital",
    "demo-ira-rollovers",
    "demo-social-security",
    "demo-online-safety",
  ].includes(offering.id),
);

export type PersonalLearningState = Record<string, EcosystemState>;

export function initialPersonalLearning(): PersonalLearningState {
  return {
    adult: {
      "demo-finance": ["Budgeting", "Saving", "Credit", "Financial goals"],
      "demo-community": ["Healthy habits"],
      "demo-shcu-digital": ["Digital foundations", "AI basics"],
    },
    olderAdult: {
      "demo-technology": ["Devices", "Internet", "Email"],
      "demo-shcu-digital": ["Digital foundations"],
      "demo-finance": ["Budgeting"],
    },
    teaching: { "demo-community": ["Healthy habits", "Community resources", "Personal action plan"] },
  };
}

export function restorePersonalLearning(
  raw: unknown,
  offerings: readonly DemoOffering[] = personalLearningOfferings,
  learnerIds: readonly string[] = [],
): PersonalLearningState {
  const initial = initialPersonalLearning();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return initial;
  const entries = raw as Record<string, unknown>;
  return Object.fromEntries([
    ...Object.entries(initial).map(([id, fallback]) => [
      id,
      entries[id] === undefined ? fallback : restoreEcosystem(entries[id], false, {}, offerings),
    ]),
    // Learner records created in the application keep their own placements.
    ...learnerIds
      .filter((id) => entries[id] !== undefined)
      .map((id) => [id, restoreEcosystem(entries[id], false, {}, offerings)]),
  ]);
}

export function personalLearningPath(id: string) {
  return "/personal-learning/classes/" + encodeURIComponent(id);
}

/** Seeded historical awards, distinct from activity completion and explicitly fictional. */
const personalAwards = [
  {
    owner: "adult",
    offering: "demo-finance",
    id: "danielle-finance-certificate",
    kind: "completion_certificate",
    motif: "finance",
    title: "Financial Wellness",
    detail: "Certificate of completion",
    issuer: "Community Learning Network",
    period: "December 2026",
  },
  {
    owner: "adult",
    offering: "demo-finance",
    id: "danielle-budgeting-badge",
    kind: "digital_badge",
    motif: "finance",
    title: "Budgeting and saving",
    detail: "Skill badge",
    issuer: "Community Learning Network",
    period: "December 2026",
  },
  {
    owner: "teaching",
    offering: "demo-community",
    id: "jordan-community-certificate",
    kind: "completion_certificate",
    motif: "community",
    title: "Community Health Education",
    detail: "Professional development certificate",
    issuer: "Community University",
    period: "December 2026",
  },
] as const;

export function personalCredentialProjection(owner: string, placements: EcosystemState) {
  return personalAwards
    .filter((award) => {
      const offering = personalLearningOfferings.find((entry) => entry.id === award.offering);
      return (
        award.owner === owner &&
        offering &&
        offering.lessons.every((lesson) => placements[offering.id]?.includes(lesson))
      );
    })
    .map(({ id, title, detail, issuer, period, kind, motif, offering }) => ({
      offeringId: offering,
      kind,
      motif,
      id,
      title,
      detail,
      issuer,
      issuerHref: publicInstitutionHref(issuer),
      period,
      status: { label: "Confirmed", tone: "success" as const },
    }));
}

/** Program membership is explicit; completion is computed from its required Classes. */
const personalPrograms = [
  {
    owner: "adult",
    id: "community-wellness",
    title: "Community Wellness Pathway",
    classes: ["demo-finance", "demo-community"],
  },
  {
    owner: "olderAdult",
    id: "independent-living",
    title: "Independent Living & Digital Confidence",
    classes: ["demo-technology", "demo-finance"],
  },
] as const;

export function personalProgramProjection(owner: string, placements: EcosystemState) {
  return personalPrograms
    .filter((program) => program.owner === owner)
    .map((program) => {
      const classes = personalLearningOfferings.filter((offering) => program.classes.some((id) => id === offering.id));
      return {
        id: program.id,
        title: program.title,
        classes,
        completed: classes.filter((offering) =>
          offering.lessons.every((lesson) => placements[offering.id]?.includes(lesson)),
        ).length,
      };
    });
}

/** Activity evidence is not a verified competency or an issued credential. */
export function personalSkillEvidence(placements: EcosystemState) {
  const evidence = [
    { skill: "Budget planning", classId: "demo-finance", lessons: ["Budgeting", "Saving"] },
    { skill: "Digital communication", classId: "demo-technology", lessons: ["Email", "Internet"] },
    { skill: "Digital safety", classId: "demo-technology", lessons: ["Online safety"] },
    { skill: "Community resource awareness", classId: "demo-community", lessons: ["Community resources"] },
  ];
  return evidence.filter((item) => item.lessons.every((lesson) => placements[item.classId]?.includes(lesson)));
}

const offeringGoals: Readonly<Record<string, readonly string[]>> = {
  "demo-finance": ["Financial literacy", "Personal enrichment"],
  "demo-ira-rollovers": ["Financial literacy"],
  "demo-social-security": ["Financial literacy"],
  "demo-technology": ["Digital confidence", "Personal enrichment"],
  "demo-shcu-digital": ["Digital confidence", "Career development"],
  "demo-online-safety": ["Digital confidence"],
  "demo-community": ["Community involvement", "Personal enrichment"],
};

export type LearningPreferenceSignals = {
  interests?: readonly string[];
  hobbies?: readonly string[];
  followedInstitutionIds?: readonly string[];
};
const offeringInterests: Readonly<Record<string, readonly string[]>> = {
  "demo-finance": ["Personal finance"],
  "demo-ira-rollovers": ["Personal finance"],
  "demo-social-security": ["Personal finance"],
  "demo-technology": ["Technology & AI"],
  "demo-shcu-digital": ["Technology & AI", "Business & entrepreneurship"],
  "demo-online-safety": ["Technology & AI"],
  "demo-community": ["Health & wellness", "Community service"],
};
const offeringHobbies: Readonly<Record<string, readonly string[]>> = {
  "demo-technology": ["Computers & technology"],
  "demo-shcu-digital": ["Computers & technology"],
  "demo-online-safety": ["Computers & technology"],
  "demo-community": ["Volunteering"],
};

export function personalLearningRecommendations(
  placements: EcosystemState,
  goals: readonly string[] = [],
  preferences: LearningPreferenceSignals = {},
  offerings: readonly DemoOffering[] = personalLearningOfferings,
) {
  const rank = (offering: DemoOffering) => {
    const reason = learningRecommendationReason(offering, placements, goals, preferences);
    return reason?.startsWith("Because you completed")
      ? 4
      : reason?.startsWith("Related to")
        ? 3
        : reason?.startsWith("Matches your goal")
          ? 2
          : reason
            ? 1
            : 0;
  };
  return offerings
    .filter((offering) => !Object.hasOwn(placements, offering.id))
    .sort((a, b) => rank(b) - rank(a) || (a.schedule?.date ?? "9999").localeCompare(b.schedule?.date ?? "9999"));
}

export function learningRecommendationReason(
  offering: DemoOffering,
  placements: EcosystemState,
  goals: readonly string[] = [],
  preferences: LearningPreferenceSignals = {},
) {
  const related = personalLearningOfferings.filter(
    (entry) => offering.relatedTo?.includes(entry.id) && Object.hasOwn(placements, entry.id),
  );
  const completed = related.find((entry) => entry.lessons.every((lesson) => placements[entry.id]?.includes(lesson)));
  if (completed) return "Because you completed " + completed.title;
  if (related[0]) return "Related to " + related[0].title;
  const goal = offeringGoals[offering.id]?.find((item) => goals.includes(item));
  if (goal) return "Matches your goal: " + goal;
  const interest = offeringInterests[offering.id]?.find((item) => preferences.interests?.includes(item));
  if (interest) return "Matches your interest: " + interest;
  const hobby = offeringHobbies[offering.id]?.find((item) => preferences.hobbies?.includes(item));
  if (hobby) return "Related to your hobby: " + hobby;
  const institution = publicInstitutions().find((item) => item.name === offering.organization);
  return institution && preferences.followedInstitutionIds?.includes(institution.id)
    ? "From an institution you follow: " + institution.name
    : undefined;
}

export function nextLearningAfterClass(
  id: string,
  placements: EcosystemState,
  goals: readonly string[] = [],
  preferences: LearningPreferenceSignals = {},
) {
  return personalLearningRecommendations(placements, goals, preferences).filter((offering) =>
    offering.relatedTo?.includes(id),
  );
}

export function publicLearningPath(id: string) {
  return "/community/classes/" + encodeURIComponent(id);
}

export function publicLearningOffering(id: string, offerings: readonly DemoOffering[] = personalLearningOfferings) {
  return offerings.find((offering) => offering.id === id && offering.admission === "direct");
}

/** Public reference directory. The stable IDs are separate from display names.
 * Only institutions with public direct-admission offerings resolve here. */
export function publicInstitution(id: string) {
  const organizations = [
    ...demoOrganizations,
    { id: "community-learning-network", name: "Community Learning Network", kind: "Community education" },
  ];
  const organization = organizations.find((item) => item.id === id);
  if (!organization) return undefined;
  const offerings = personalLearningOfferings.filter(
    (offering) => offering.organization === organization.name && offering.admission === "direct",
  );
  return offerings.length ? { ...organization, offerings } : undefined;
}

export function publicInstitutionHref(organization: string) {
  const id =
    organization === "Community Learning Network"
      ? "community-learning-network"
      : demoOrganizations.find((item) => item.name === organization)?.id;
  return id && publicInstitution(id) ? "#/community/institutions/" + id : undefined;
}

/** Stable public site identities; a delivery site is not the providing institution. */
const publicSiteDirectory = [
  { id: "community-learning-center", name: "Community Learning Center", institutionId: "community-learning-network" },
  { id: "community-university", name: "Community University", institutionId: "community-university" },
  { id: "shcu-reference-site", name: "SHCU reference site", institutionId: "shcu" },
] as const;

export function publicLearningSite(id: string) {
  const site = publicSiteDirectory.find((item) => item.id === id);
  if (!site) return undefined;
  const institution = publicInstitution(site.institutionId);
  if (!institution) return undefined;
  const offerings = institution.offerings.filter((offering) => offering.site === site.name);
  return offerings.length ? { ...site, institution, offerings } : undefined;
}

export function publicLearningSiteHref(offering: Pick<DemoOffering, "organization" | "site">) {
  const site = publicSiteDirectory.find(
    (item) => item.name === offering.site && publicInstitution(item.institutionId)?.name === offering.organization,
  );
  return site && publicLearningSite(site.id) ? "#/community/sites/" + site.id : undefined;
}

export function publicInstitutions() {
  return [...demoOrganizations.map((item) => item.id), "community-learning-network"].flatMap((id) => {
    const institution = publicInstitution(id);
    return institution ? [institution] : [];
  });
}

export type InstitutionFollow = { id: string; announcements: boolean };
export type InstitutionFollows = Record<string, InstitutionFollow[]>;
const followOwners = [
  "dashboard",
  "adult",
  "olderAdult",
  "family",
  "teaching",
  "practice",
  "facilitation",
  "registrar",
  "siteHome",
  "intelligence",
  "shcuExecutive",
  "platform",
];
export function restoreInstitutionFollows(raw: unknown): InstitutionFollows {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).flatMap(([owner, value]) => {
      if (!(followOwners.includes(owner) || isLearnerRecordId(owner)) || !Array.isArray(value)) return [];
      const seen = new Set<string>();
      const rows = value.flatMap((row): InstitutionFollow[] => {
        if (!row || typeof row.id !== "string" || seen.has(row.id) || !publicInstitution(row.id)) return [];
        seen.add(row.id);
        return [{ id: row.id, announcements: row.announcements === true }];
      });
      return [[owner, rows]];
    }),
  );
}
export function updateInstitutionFollow(
  state: InstitutionFollows,
  owner: string,
  id: string,
  action: "follow" | "unfollow" | "enable-announcements" | "disable-announcements",
): InstitutionFollows {
  if (!followOwners.includes(owner) || !publicInstitution(id)) return state;
  const rows = state[owner] ?? [];
  const current = rows.find((row) => row.id === id);
  if (action === "follow") return current ? state : { ...state, [owner]: [...rows, { id, announcements: false }] };
  if (!current) return state;
  return {
    ...state,
    [owner]:
      action === "unfollow"
        ? rows.filter((row) => row.id !== id)
        : rows.map((row) => (row.id === id ? { ...row, announcements: action === "enable-announcements" } : row)),
  };
}
export type SavedLearning = Record<string, string[]>;

export function restoreSavedLearning(
  raw: unknown,
  offerings: readonly DemoOffering[] = personalLearningOfferings,
): SavedLearning {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const entries = raw as Record<string, unknown>;
  return Object.fromEntries(
    [
      ...new Set(["adult", "olderAdult", "teaching", "dashboard", ...Object.keys(entries).filter(isLearnerRecordId)]),
    ].flatMap((owner) => {
      const ids = entries[owner];
      return Array.isArray(ids)
        ? [
            [
              owner,
              offerings
                .filter((offering) => offering.admission === "direct" && ids.includes(offering.id))
                .map((offering) => offering.id),
            ],
          ]
        : [];
    }),
  );
}

export function toggleSavedLearning(
  saved: SavedLearning,
  owner: string,
  id: string,
  offerings: readonly DemoOffering[] = personalLearningOfferings,
): SavedLearning {
  if (
    !(["adult", "olderAdult", "teaching", "dashboard"].includes(owner) || isLearnerRecordId(owner)) ||
    !publicLearningOffering(id, offerings)
  )
    return saved;
  const ids = saved[owner] ?? [];
  return { ...saved, [owner]: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id] };
}

export const learningSharePeople = [
  { id: "adult", label: "Adult learner" },
  { id: "olderAdult", label: "Older adult learner" },
  { id: "teaching", label: "Teacher" },
] as const;
/** Seeded learner workspaces or created learners. */
type LearningSharePerson = (typeof learningSharePeople)[number]["id"] | `learner-${number}`;
export type LearningShare = {
  id: string;
  sender: LearningSharePerson;
  recipient: LearningSharePerson;
  offeringId: string;
  occurredAt: string;
};

function isLearningSharePerson(value: unknown): value is LearningSharePerson {
  return (
    learningSharePeople.some((person) => person.id === value) || (typeof value === "string" && isLearnerRecordId(value))
  );
}

export function restoreLearningShares(
  raw: unknown,
  offerings: readonly DemoOffering[] = personalLearningOfferings,
): LearningShare[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  return raw.flatMap((value): LearningShare[] => {
    if (
      !value ||
      typeof value.id !== "string" ||
      !/^learning-share-[a-z0-9-]{1,100}$/.test(value.id) ||
      seen.has(value.id) ||
      !isLearningSharePerson(value.sender) ||
      !isLearningSharePerson(value.recipient) ||
      value.sender === value.recipient ||
      typeof value.offeringId !== "string" ||
      !publicLearningOffering(value.offeringId, offerings) ||
      typeof value.occurredAt !== "string" ||
      !Number.isFinite(Date.parse(value.occurredAt))
    )
      return [];
    seen.add(value.id);
    return [
      {
        id: value.id,
        sender: value.sender,
        recipient: value.recipient,
        offeringId: value.offeringId,
        occurredAt: value.occurredAt,
      },
    ];
  });
}

export function sendLearningShare(
  shares: readonly LearningShare[],
  sender: string,
  recipient: string,
  offeringId: string,
  id: string,
  occurredAt: string,
  offerings: readonly DemoOffering[] = personalLearningOfferings,
): LearningShare[] {
  const next = restoreLearningShares([{ id, sender, recipient, offeringId, occurredAt }], offerings)[0];
  if (!next || shares.some((share) => share.id === id)) return [...shares];
  return [...shares, next];
}

export function receivedLearningShares(shares: readonly LearningShare[], recipient: string) {
  return shares.filter((share) => share.recipient === recipient);
}
