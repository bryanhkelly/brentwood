import { restoreParticipantIntelligence, type ParticipantIntelligenceState } from "./participant-intelligence.ts";
import { restoreWorkDrafts, type WorkDrafts } from "./work-drafts.ts";
import { activeFacilitators, restoreStaffInvitations, staffStatusLabel, type StaffInvitation } from "./staff-state.ts";
import { sitePath } from "./routes.ts";
import { restoreLearnerAccounts, type LearnerAccount } from "./learner-account-state.ts";
import {
  attendanceCells,
  attendanceCodes,
  distributedClassId,
  distributedSessionId,
  pilotAttendanceRecords,
  restoreClassInstruction,
  type ClassInstructionState,
} from "./class-instruction-state.ts";
import {
  initialRegistry as initialInstitutions,
  restoreInstitutions,
  seededOrganizationId,
  siteLocator,
  type InstitutionRegistry,
} from "./institution-state.ts";
import { restoreFieldTripConsent, type FieldTripConsent } from "./field-trip-state.ts";
import { restorePersonalEnrollmentHistory, type PersonalEnrollmentHistory } from "./enrollment-change-state.ts";
import { restoreLearnerNotes, type LearnerNotes } from "./learner-notes-state.ts";
import {
  guardianManagedOffering,
  restoreGuardianChanges,
  type GuardianEnrollmentChange,
} from "./guardian-change-state.ts";
import {
  restoreProgramClassSchedule,
  restoreProgramPlans,
  type ProgramClassSchedule,
  type ProgramPlan,
} from "./program-plan-state.ts";
import { restoreLocalDeploymentPlan, type LocalDeploymentPlan } from "./deployment-state.ts";
export { restoreLocalDeploymentPlan, type LocalDeploymentPlan };
import { restoreSchoolYear, type SchoolYearPlan } from "./school-year-state.ts";
import { facultyIntakeSite, restoreIntakeRecords, type IntakeRecords } from "./intake-records.ts";
import { initialResources, restoreResources, type ResourceState } from "./resource-state.ts";
import { seedPilotDiscussions, seedPilotResources } from "./pilot-class-content.ts";
import { initialMessages, restoreMessageWorkspace, type MessageWorkspace } from "./message-state.ts";
import {
  demoOfferings,
  initialPersonalLearning,
  restorePersonalLearning,
  restoreSavedLearning,
  restoreInstitutionFollows,
  type InstitutionFollows,
  restoreLearningShares,
  type LearningShare,
  type SavedLearning,
  type PersonalLearningState,
  ecosystemOfferings,
  programOfferings,
  initialNetworkDistribution,
  restoreNetworkClassEvidence,
  restoreAcademicAdmissions,
  restoreAfterSchoolAdmission,
  restoreEcosystem,
  restoreNetworkDistribution,
  type AcademicAdmissions,
  type NetworkDistribution,
  type AfterSchoolAdmission,
  type EcosystemState,
} from "./ecosystem-state.ts";
import { restoreRoomSupervision, type RoomSupervision } from "./room-supervision.ts";
import { initialAcademicRecord, restoreAcademicRecord, type AcademicRecord } from "./academic-state.ts";
import { restoreCalendarEvents, type PersonalCalendarEvent } from "./calendar-state.ts";
import { initialConferences, restoreConferences, type ConferenceState } from "./conference-state.ts";
import { initialAssignments, restoreAssignments, type AssignmentRecord } from "./assignment-state.ts";
import { initialAssessment, restoreAssessment, type AssessmentState } from "./assessment-state.ts";
import { initialDailyAttendance, restoreDailyAttendance, type DailyAttendanceState } from "./daily-attendance-state.ts";
import { initialClassroomEvidence, restoreClassroomEvidence, type ClassroomEvidence } from "./classroom-evidence.ts";
import { defaultSurveyQuestion, restoreSurveyStage, surveyQuestionValue, type SurveyStage } from "./survey-state.ts";
import { initialEvents, restoreEvents, type CommunityEvent } from "./event-state.ts";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning.ts";
import { learners, meetings } from "../../src/reference/fixtures/pilot-teaching.ts";
import { restoreNotificationEvents, type DemoNotificationEvent } from "./notification-state.ts";
import { initialCommunityState, restoreCommunityState, type CommunityState } from "./community-education-state.ts";

import { initialProfessionalProfile, type ProfileVersion } from "../../src/reference/fixtures/pilot-profile.ts";

import {
  currentOperatingAuthorization,
  initialLaunch,
  validLaunchSite,
  validLaunchTeam,
  validLaunchFunding,
  launchTeamRoles,
  launchRooms,
  launchSessionRoom,
  launchSchedule,
  validLaunchSchedule,
  type LaunchPreparationId,
  initialWebsite,
  restoreLaunch,
  restoreWebsite,
  type LaunchSnapshot,
  type WebsiteSnapshot,
} from "../../src/reference/fixtures/site-launch-state.ts";

import {
  initialClassroom,
  initialClassroomLearner,
  restoreClassroomLearner,
  type ClassroomLearnerState,
  restoreClassroom,
  type ClassroomProjection,
} from "../../src/reference/fixtures/classroom-state.ts";

import type { OutreachRecord } from "../../src/components/workspace/outreach-workspace";
import { eligibleCampaign, restoreOutreach } from "../../src/reference/fixtures/outreach-state.ts";

import { restoreCampaigns, type CampaignRecord } from "../../src/reference/fixtures/campaign-state.ts";

import {
  initialCurriculumSnapshot,
  isCurriculumWithdrawn,
  restoreAuthoredCourses,
  type AuthoredCourse,
  restoreCurriculum,
  type CurriculumSnapshot,
} from "../../src/reference/fixtures/curriculum-state.ts";

import {
  canSimulatePayment,
  initialPractice,
  restorePractice,
  type PracticeState,
  affiliationAt,
} from "./educator-state.ts";
import { initialProfessional, restoreProfessional, type ProfessionalState } from "./professional-state.ts";
import { initialOpportunities, restoreOpportunities, type OpportunityState } from "./opportunity-state.ts";
import { initialLicensing, licensingCourses, restoreLicensing, type LicensingState } from "./licensing-state.ts";

import {
  completionConfirmed,
  credentialAwardStatus,
  confirmCompletion,
  initialCompletion,
  issueCompletion,
  restoreCompletion,
  type CompletionSnapshot,
} from "../../src/reference/fixtures/completion-state.ts";

import {
  initialCommerce,
  restoreCommerce,
  type CommerceSnapshot,
} from "../../src/reference/fixtures/commerce-state.ts";

import {
  initialEngagement,
  initialRegistry,
  restoreEngagement,
  restoreRegistry,
  type EngagementRecord,
  type GrantRegistry,
} from "../../src/reference/fixtures/engagement-state.ts";

export const independentProfile: ProfileVersion = {
  displayName: "Marcus Johnson",
  title: "AI educator and small business consultant",
  biography: "I help local entrepreneurs use AI responsibly to improve their business operations.",
  expertise: "Artificial intelligence\nSmall business consulting\nAdult professional learning",
};

const independentCurriculumSeed: CurriculumSnapshot = {
  draft: [
    {
      id: "intro",
      kind: "content",
      title: "AI for small business",
      body: "Identify a practical business workflow to improve with AI.",
      points: "",
    },
    {
      id: "activity",
      kind: "assessment",
      title: "Business workflow exercise",
      body: "Design a responsible AI workflow and describe how to verify its output.",
      points: "10",
    },
  ],
  versions: [],
  published: null,
};

export const storageKey = "brentwood-reference:pilot:v1";

export type PilotMessage = { sender: "learner" | "instructor"; body: string };
export type PilotSeatRequest = { learnerId: string; status: "held" | "waitlisted" | "released" };

export type PilotState = {
  ecosystem: EcosystemState;
  personalLearning: PersonalLearningState;
  personalEnrollmentHistory: PersonalEnrollmentHistory;
  learnerNotes: LearnerNotes;
  savedLearning?: SavedLearning;
  institutionFollows?: InstitutionFollows;
  learningShares?: LearningShare[];
  participantIntelligence: ParticipantIntelligenceState;
  afterSchoolAdmission: AfterSchoolAdmission;
  guardianEnrollmentChanges: GuardianEnrollmentChange[];
  academicAdmissions: AcademicAdmissions;
  academicRecord: AcademicRecord;
  networkDistribution: NetworkDistribution;
  calendarEvents?: PersonalCalendarEvent[];
  conferences: ConferenceState;
  communityEvents: CommunityEvent[];
  communityEducation: CommunityState;
  commerce: CommerceSnapshot;
  engagement: EngagementRecord;
  grantRegistry: GrantRegistry;
  practice: PracticeState;
  professional: ProfessionalState;
  opportunities: OpportunityState;
  licensing: LicensingState;
  resources: ResourceState;
  educatorCurriculum: CurriculumSnapshot;
  educatorAuthoredCourses: AuthoredCourse[];
  educatorPrivateProfile: ProfileVersion;
  educatorPublicProfile: ProfileVersion;
  educatorProfileRevision: number;
  curriculum: CurriculumSnapshot;
  authoredCourses: AuthoredCourse[];
  deploymentCurriculumVersion: number | null;
  deploymentPlan?: LocalDeploymentPlan;
  classCurriculumVersion: number | null;
  campaigns: CampaignRecord[];
  programPlans: ProgramPlan[];
  institutions: InstitutionRegistry;
  classInstruction: ClassInstructionState;
  learnerAccounts: LearnerAccount[];
  staffInvitations: StaffInvitation[];
  outreachPlans: OutreachRecord[];
  outreachHandoff: number | null;
  classroom: ClassroomProjection;
  classroomLearner: ClassroomLearnerState;
  classroomEvidence: ClassroomEvidence;
  settings: { email: string; timezone: string };
  groupPermission: boolean;
  surveyOpen: boolean;
  surveyStage: SurveyStage;
  surveyQuestion: string;
  surveyResponse: string;
  careStatus: "none" | "requested" | "reviewed";
  safeguardingReviewed: boolean;
  completion: CompletionSnapshot;
  leadershipCompletion: CompletionSnapshot;
  offeringCompletions: Record<string, CompletionSnapshot>;
  leadershipAssessmentPassed: boolean;
  tripApproved: boolean;
  tripConsent: FieldTripConsent;
  schoolYearConfirmed: boolean;
  schoolYearPlan?: SchoolYearPlan;
  goLinkActive: boolean;
  enrichmentReviewed: boolean;
  completed: string[];
  notes: Record<string, string>;
  workDrafts: WorkDrafts;
  intakeRecords: IntakeRecords;
  roomOperations: RoomOperationsState; // Historical session-linked records.
  roomSupervision: RoomSupervision;
  assignments: AssignmentRecord[];
  assessment: AssessmentState;
  dailyAttendance: DailyAttendanceState;
  /** Current pilot seat requests by learner; confirmed placements live in personalLearning. */
  pilotSeatRequests: PilotSeatRequest[];
  replies: PilotMessage[];
  messageWorkspace: MessageWorkspace;
  noticeRead: boolean;
  notificationStatuses: Record<string, "read" | "unread" | "dismissed">;
  notificationEvents: DemoNotificationEvent[];
  privateProfile: ProfileVersion;
  publicProfile: ProfileVersion;
  profileRevision: number;
  launch: LaunchSnapshot;
  website: WebsiteSnapshot;
};

export type RoomOperationsState = {
  selected: string | null;
  rooms: Record<string, boolean>;
  sessions: Record<string, "active" | "complete">;
  readiness: Record<string, string[]>;
  records: {
    id: string;
    sessionId: string;
    room: string;
    learnerId: string;
    kind: "observation" | "learner-support" | "facility" | "technology";
    detail: string;
    recordedAt: string;
  }[];
};

function restoreRoomOperations(raw: unknown): RoomOperationsState {
  const value = raw && typeof raw === "object" ? (raw as Partial<RoomOperationsState>) : {};
  const ids = new Set(meetings.map((meeting) => meeting.id));
  const rooms = Object.fromEntries(
    Object.entries(value.rooms ?? {}).filter(([key, open]) => key.length <= 250 && typeof open === "boolean"),
  );
  const sessions = Object.fromEntries(
    Object.entries(value.sessions ?? {}).filter(
      ([id, phase]) => ids.has(id) && (phase === "active" || phase === "complete"),
    ),
  );
  const readiness = Object.fromEntries(
    Object.entries(value.readiness ?? {})
      .filter(([key, checks]) => key.length <= 250 && Array.isArray(checks))
      .map(([key, checks]) => [
        key,
        [...new Set(checks.filter((check) => ["safety", "equipment", "materials"].includes(check)))],
      ]),
  );
  const records = Array.isArray(value.records)
    ? value.records
        .filter(
          (record) =>
            record &&
            typeof record.id === "string" &&
            ids.has(record.sessionId) &&
            typeof record.room === "string" &&
            typeof record.learnerId === "string" &&
            ["observation", "learner-support", "facility", "technology"].includes(record.kind) &&
            typeof record.detail === "string" &&
            typeof record.recordedAt === "string",
        )
        .slice(-200)
    : [];
  return {
    selected: typeof value.selected === "string" && ids.has(value.selected) ? value.selected : null,
    rooms,
    sessions,
    readiness,
    records,
  };
}

export function initialState(): PilotState {
  return {
    ecosystem: {},
    personalLearning: initialPersonalLearning(),
    personalEnrollmentHistory: {},
    learnerNotes: {},
    savedLearning: {},
    institutionFollows: {},
    learningShares: [],
    participantIntelligence: {},
    afterSchoolAdmission: "not-started",
    guardianEnrollmentChanges: [],
    academicAdmissions: {},
    academicRecord: initialAcademicRecord,
    networkDistribution: initialNetworkDistribution,
    calendarEvents: [],
    conferences: initialConferences(),
    communityEvents: initialEvents(),
    communityEducation: initialCommunityState(),
    commerce: initialCommerce(),
    engagement: initialEngagement(),
    grantRegistry: initialRegistry(),
    practice: initialPractice(),
    professional: initialProfessional(),
    opportunities: initialOpportunities(),
    licensing: initialLicensing(),
    resources: seedPilotResources(initialResources()),
    educatorCurriculum: structuredClone(independentCurriculumSeed),
    educatorAuthoredCourses: [],
    educatorPrivateProfile: { ...independentProfile },
    educatorPublicProfile: { ...independentProfile },
    educatorProfileRevision: 1,
    curriculum: initialCurriculumSnapshot,
    authoredCourses: [],
    deploymentCurriculumVersion: null,
    classCurriculumVersion: null,
    campaigns: [],
    programPlans: [],
    institutions: initialInstitutions(),
    // Seeded pilot session attendance: the first two meetings are recorded; the third is open.
    classInstruction: {
      [pilotClass.id]: {
        attendance: {
          m1: Object.fromEntries(learners.map((row, index) => [row.id, index === 2 ? "late" : "present"])),
          m2: Object.fromEntries(learners.map((row, index) => [row.id, index === 3 ? "absent" : "present"])),
        },
        completions: {},
      },
    },
    learnerAccounts: [],
    staffInvitations: [],
    outreachPlans: [],
    outreachHandoff: null,
    classroom: initialClassroom,
    classroomLearner: initialClassroomLearner,
    classroomEvidence: initialClassroomEvidence(),
    settings: { email: "office@example.org", timezone: "America/Los_Angeles" },
    groupPermission: false,
    surveyOpen: false,
    surveyStage: "none",
    surveyQuestion: defaultSurveyQuestion,
    surveyResponse: "",
    careStatus: "none",
    safeguardingReviewed: false,
    completion: initialCompletion,
    leadershipCompletion: initialCompletion,
    offeringCompletions: {},
    leadershipAssessmentPassed: false,
    tripApproved: false,
    tripConsent: null,
    schoolYearConfirmed: false,
    goLinkActive: false,
    enrichmentReviewed: false,
    completed: ["intro"],
    notes: {},
    workDrafts: {},
    intakeRecords: {},
    pilotSeatRequests: [],
    replies: [],
    messageWorkspace: seedPilotDiscussions(initialMessages),
    noticeRead: false,
    notificationStatuses: {},
    notificationEvents: [],
    privateProfile: { ...initialProfessionalProfile },
    publicProfile: { ...initialProfessionalProfile },
    profileRevision: 1,
    launch: { ...initialLaunch },
    website: { ...initialWebsite, revisions: [], approved: [] },
    roomOperations: restoreRoomOperations(null),
    roomSupervision: {},
    assignments: initialAssignments(),
    assessment: initialAssessment(),
    dailyAttendance: initialDailyAttendance(),
  };
}

export function restoreState(raw: string | null): PilotState {
  try {
    const value = JSON.parse(raw ?? "null");
    if (!value || !Array.isArray(value.completed) || !value.notes || typeof value.notes !== "object") {
      return initialState();
    }
    const institutions = restoreInstitutions(value.institutions);
    const ids = new Set(pilotLessons.map((item) => item.id));
    const completed = [
      ...new Set<string>(value.completed.filter((id: unknown) => typeof id === "string" && ids.has(id))),
    ];
    const notes = Object.fromEntries(
      Object.entries(value.notes).filter(([id, note]) => ids.has(id) && typeof note === "string"),
    ) as Record<string, string>;
    const baseline = initialState();
    const curriculum = restoreCurriculum(value.curriculum);
    // Institutional courses and Programs belong to an organization in the registry; orphans are dropped.
    const authoredCourses = restoreAuthoredCourses(value.authoredCourses).filter((course) =>
      institutions.organizations.some((row) => row.id === course.organizationId),
    );
    const programCourses = [{ id: "digital", curriculum }, ...authoredCourses];
    const validVersion = (id: unknown) => curriculum.versions.some((version) => version.id === id);
    const deploymentCurriculumVersion = validVersion(value.deploymentCurriculumVersion)
      ? Number(value.deploymentCurriculumVersion)
      : null;
    const classCurriculumVersion = validVersion(value.classCurriculumVersion)
      ? Number(value.classCurriculumVersion)
      : null;
    const required = pilotLessons.map((lesson) => lesson.id);
    const completion =
      value.completion === undefined && value.completionAwarded === true
        ? issueCompletion(confirmCompletion(initialCompletion, required, completed), required, completed)
        : restoreCompletion(value.completion, required);
    const website = restoreWebsite(value.website);
    const outreachPlans = restoreOutreach(value.outreachPlans);
    const educatorCurriculum = value.educatorCurriculum
      ? restoreCurriculum(value.educatorCurriculum)
      : structuredClone(independentCurriculumSeed);
    const educatorAuthoredCourses = restoreAuthoredCourses(value.educatorAuthoredCourses);
    const practice = restorePractice(
      value.practice,
      educatorCurriculum,
      educatorAuthoredCourses,
      institutions.sites.map((row) => row.id),
    );
    const afterSchoolAdmission = restoreAfterSchoolAdmission(value.afterSchoolAdmission);
    const academicAdmissions = restoreAcademicAdmissions(value.academicAdmissions);
    const staffInvitations = restoreStaffInvitations(
      value.staffInvitations,
      institutions.sites.map((site) => site.id),
    );
    const localNetworkSiteIds = new Set(
      institutions.sites.filter((site) => site.organizationId === "local-congregation").map((site) => site.id),
    );
    const localNetworkActiveSiteIds = new Set(
      institutions.sites
        .filter((site) => site.organizationId === "local-congregation" && site.status === "active")
        .map((site) => site.id),
    );
    const knownNetworkFacilitators = staffInvitations.filter(
      (person) =>
        localNetworkSiteIds.has(person.site) && (person.role === "Instructor" || person.role === "Room facilitator"),
    );
    const rawNetworkDistribution =
      value.networkDistribution && typeof value.networkDistribution === "object"
        ? (value.networkDistribution as Partial<NetworkDistribution>)
        : undefined;
    const restoredNetworkSiteId =
      typeof rawNetworkDistribution?.siteId === "string"
        ? rawNetworkDistribution.siteId
        : rawNetworkDistribution?.siteReady === true && localNetworkSiteIds.size === 1
          ? [...localNetworkSiteIds][0]!
          : null;
    const networkFacilitators = [
      { id: "jordan" },
      ...activeFacilitators(staffInvitations, institutions.sites, "local-congregation")
        .filter((person) => !restoredNetworkSiteId || person.site === restoredNetworkSiteId)
        .map((person) => ({
          id: person.id,
        })),
    ];
    const networkDistribution = restoreNetworkDistribution(
      value.networkDistribution,
      curriculum.versions.map((v) => v.id),
      ["jordan", ...knownNetworkFacilitators.map((person) => person.id)],
      networkFacilitators.map((person) => person.id),
      [...localNetworkSiteIds],
      [...localNetworkActiveSiteIds],
    );
    const programPlans = restoreProgramPlans(value.programPlans, programCourses)
      .filter((planned) => programOwnershipValid(institutions, authoredCourses, planned))
      .flatMap((planned) => {
        const organization = institutions.organizations.find(
          (item) => item.id === planned.organizationId && item.status === "active",
        );
        if (!organization) return [];
        const classRecords = planned.classRecords.flatMap((record) => {
          const siteId = record.deployment.site ?? "center";
          const site = institutions.sites.find(
            (item) => item.id === siteId && item.organizationId === planned.organizationId,
          );
          if (!site) return [];
          const faculty =
            planned.organizationId === "community" && record.deployment.facultyId === "teacher"
              ? true
              : staffInvitations.some(
                  (item) =>
                    item.id === record.deployment.facultyId &&
                    item.site === siteId &&
                    item.role === "Instructor" &&
                    item.status === "active",
                );
          const operational = site.status === "active" && faculty;
          return [{ ...record, registrationOpen: record.registrationOpen && operational }];
        });
        return [{ ...planned, classRecords }];
      });
    const launch = restoreLaunch(value.launch, website.published !== null);
    const restoredNetworkSite = institutions.sites.find((site) => site.id === networkDistribution.siteId);
    const restoredNetworkOrganization = institutions.organizations.find(
      (organization) => organization.id === "local-congregation",
    );
    const restoredNetworkLocation = {
      organization: restoredNetworkOrganization?.name ?? "Local Congregation",
      site: restoredNetworkSite?.name ?? restoredNetworkOrganization?.name ?? "Local Congregation",
      ...(restoredNetworkSite ? { timezone: restoredNetworkSite.timezone } : {}),
    };
    const availableOfferings = ecosystemOfferings(
      networkDistribution,
      curriculum.versions,
      programOfferings(
        programPlans,
        programCourses,
        siteLocator(institutions, launch.savedName || "Community Learning Center"),
        (id) => facultyName({ ...baseline, staffInvitations, launch }, id),
        staffInvitations,
      ),
      networkFacilitators,
      restoredNetworkLocation,
    );
    const ecosystem = restoreEcosystem(
      value.ecosystem,
      afterSchoolAdmission === "approved",
      academicAdmissions,
      availableOfferings,
    );
    // Older learner records had no organization field. Infer an owner only when existing placements
    // identify exactly one; otherwise retain an unassigned record rather than guessing an institution.
    const legacyLearnerOwnership: Record<string, string> = {};
    if (Array.isArray(value.learnerAccounts) && value.personalLearning && typeof value.personalLearning === "object") {
      for (const learner of value.learnerAccounts) {
        if (
          !learner ||
          typeof learner !== "object" ||
          typeof learner.id !== "string" ||
          learner.organizationId !== undefined
        )
          continue;
        const placements = (value.personalLearning as Record<string, unknown>)[learner.id];
        if (!placements || typeof placements !== "object" || Array.isArray(placements)) continue;
        const owners = new Set<string>();
        if (Object.hasOwn(placements, pilotClass.id)) owners.add("community");
        if (Object.hasOwn(placements, distributedClassId)) owners.add("local-congregation");
        for (const planned of programPlans) {
          if (planned.classRecords.some((record) => Object.hasOwn(placements, record.id)))
            owners.add(planned.organizationId);
        }
        if (owners.size === 1) legacyLearnerOwnership[learner.id] = [...owners][0]!;
      }
    }
    const learnerAccounts = restoreLearnerAccounts(
      value.learnerAccounts,
      institutions.organizations
        .filter((organization) => organization.status === "active")
        .map((organization) => organization.id),
      legacyLearnerOwnership,
    );
    const personalOfferings = [pilotPersonalOffering, ...availableOfferings];
    const personalLearning = restorePersonalLearning(value.personalLearning, personalOfferings, [
      ...((value.personalLearning &&
        typeof value.personalLearning === "object" &&
        Object.hasOwn(value.personalLearning, applicant.id)) ||
      value.applicantEnrolled === true
        ? [applicant.id]
        : []),
      ...learnerAccounts.map((learner) => learner.id),
    ]);
    // Migrate the former singleton flag into the same owner-scoped placement ledger used by new learners.
    if (value.applicantEnrolled === true && !pilotRegistered({ personalLearning }, applicant.id)) {
      personalLearning[applicant.id] = { ...personalLearning[applicant.id], [pilotClass.id]: [] };
    }
    const candidateIds = new Set(pilotLearnerCandidates({ learnerAccounts }).map((person) => person.id));
    const rawSeatRequests = Array.isArray(value.pilotSeatRequests)
      ? value.pilotSeatRequests
      : ["held", "waitlisted", "released"].includes(value.applicantSeat)
        ? [{ learnerId: applicant.id, status: value.applicantSeat }]
        : [];
    const pilotSeatRequests: PilotSeatRequest[] = [];
    for (const rawRequest of rawSeatRequests) {
      if (!rawRequest || typeof rawRequest !== "object") continue;
      const request = rawRequest as Partial<PilotSeatRequest>;
      if (
        typeof request.learnerId !== "string" ||
        !candidateIds.has(request.learnerId) ||
        !["held", "waitlisted", "released"].includes(request.status ?? "") ||
        pilotRegistered({ personalLearning }, request.learnerId) ||
        pilotSeatRequests.some((item) => item.learnerId === request.learnerId)
      )
        continue;
      pilotSeatRequests.push({ learnerId: request.learnerId, status: request.status as PilotSeatRequest["status"] });
    }
    const people = enrolledPeople({ personalLearning, learnerAccounts });
    // Pre-migration saves kept pilot attendance at the top level; carry it into the pilot Class records.
    const legacyAttendance =
      value.attendance && typeof value.attendance === "object" && !value.classInstruction?.[pilotClass.id]
        ? restoreCells(
            value.attendance,
            attendanceCells(baseline),
            people,
            meetings,
            (v) => v === "" || attendanceCodes.some((code) => code === v),
          )
        : null;
    const deploymentPlan = restoreLocalDeploymentPlan(
      value.deploymentPlan,
      people.length + pilotSeatRequests.filter((request) => request.status === "held").length,
    );
    for (const [id, status] of Object.entries(academicAdmissions)) {
      if (status === "approved" && !Object.hasOwn(ecosystem, id)) ecosystem[id] = [];
    }
    if (afterSchoolAdmission === "approved" && !Object.hasOwn(ecosystem, "demo-after-school"))
      ecosystem["demo-after-school"] = [];
    const restored = reconcileLaunchReadiness({
      ecosystem,
      personalLearning,
      classInstruction: {},
      learnerNotes: restoreLearnerNotes(value.learnerNotes),
      personalEnrollmentHistory: restorePersonalEnrollmentHistory(value.personalEnrollmentHistory, availableOfferings),
      savedLearning: restoreSavedLearning(value.savedLearning, availableOfferings),
      institutionFollows: restoreInstitutionFollows(value.institutionFollows),
      learningShares: restoreLearningShares(value.learningShares, availableOfferings),
      participantIntelligence: restoreParticipantIntelligence(value.participantIntelligence, personalLearning),
      leadershipAssessmentPassed:
        Object.hasOwn(ecosystem, "demo-leadership") && value.leadershipAssessmentPassed === true,
      leadershipCompletion: restoreCompletion(value.leadershipCompletion, leadershipRequirements),
      offeringCompletions: restoreOfferingCompletions(
        value.offeringCompletions,
        availableOfferings,
        ecosystem,
        personalLearning,
      ),
      afterSchoolAdmission,
      guardianEnrollmentChanges: restoreGuardianChanges(
        value.guardianEnrollmentChanges,
        afterSchoolAdmission,
        demoOfferings.find((offering) => offering.id === guardianManagedOffering)?.lessons ?? [],
      ),
      academicAdmissions,
      academicRecord: restoreAcademicRecord(value.academicRecord, ecosystem["demo-secondary"]),
      networkDistribution,
      calendarEvents: restoreCalendarEvents(
        value.calendarEvents,
        learnerAccounts.map((row) => row.id),
      ),
      conferences: restoreConferences(value.conferences),
      communityEvents: restoreEvents(
        value.communityEvents,
        learnerAccounts.map((row) => row.id),
      ),
      communityEducation: restoreCommunityState(value.communityEducation),
      commerce: restoreCommerce(value.commerce),
      engagement: restoreEngagement(value.engagement),
      grantRegistry: restoreRegistry(value.grantRegistry),
      practice,
      professional: restoreProfessional(value.professional),
      opportunities: restoreOpportunities(value.opportunities, practice),
      licensing: restoreLicensing(value.licensing, licensingCourses(educatorCurriculum, educatorAuthoredCourses)),
      resources: seedPilotResources(restoreResources(value.resources)),
      educatorCurriculum,
      educatorAuthoredCourses,
      educatorPrivateProfile: restoreProfile(value.educatorPrivateProfile, independentProfile),
      educatorPublicProfile: restoreProfile(value.educatorPublicProfile, independentProfile),
      educatorProfileRevision:
        Number.isSafeInteger(value.educatorProfileRevision) && value.educatorProfileRevision > 0
          ? value.educatorProfileRevision
          : 1,
      curriculum,
      deploymentCurriculumVersion,
      ...(deploymentPlan && deploymentCurriculumVersion !== null && classCurriculumVersion !== null
        ? { deploymentPlan }
        : {}),
      classCurriculumVersion,
      authoredCourses,
      campaigns: restoreCampaigns(value.campaigns),
      programPlans,
      institutions,
      learnerAccounts,
      staffInvitations,
      outreachPlans,
      outreachHandoff: eligibleCampaign(outreachPlans, value.outreachHandoff)?.id ?? null,
      classroom: restoreClassroom(value.classroom),
      classroomLearner: restoreClassroomLearner(value.classroomLearner, restoreClassroom(value.classroom)),
      classroomEvidence: restoreClassroomEvidence(
        value.classroomEvidence,
        !!restoreClassroomLearner(value.classroomLearner, restoreClassroom(value.classroom)).pairedCode,
      ),
      settings: {
        email: typeof value.settings?.email === "string" ? value.settings.email : baseline.settings.email,
        timezone: ["America/Los_Angeles", "America/Chicago", "America/New_York"].includes(value.settings?.timezone)
          ? value.settings.timezone
          : baseline.settings.timezone,
      },
      groupPermission: value.groupPermission === true,
      surveyStage: restoreSurveyStage(value.surveyStage, value.surveyOpen === true),
      surveyQuestion: surveyQuestionValue(value.surveyQuestion),
      surveyOpen: ["open", "invited"].includes(restoreSurveyStage(value.surveyStage, value.surveyOpen === true)),
      surveyResponse:
        restoreSurveyStage(value.surveyStage, value.surveyOpen === true) === "invited" &&
        typeof value.surveyResponse === "string"
          ? value.surveyResponse.slice(0, 1000)
          : "",
      careStatus: value.careStatus === "requested" || value.careStatus === "reviewed" ? value.careStatus : "none",
      safeguardingReviewed: value.safeguardingReviewed === true,
      completion,
      tripApproved: value.tripApproved === true,
      tripConsent: value.tripApproved === true ? restoreFieldTripConsent(value.tripConsent) : null,
      schoolYearConfirmed: value.schoolYearConfirmed === true,
      ...(value.schoolYearConfirmed === true && restoreSchoolYear(value.schoolYearPlan)
        ? { schoolYearPlan: restoreSchoolYear(value.schoolYearPlan)! }
        : {}),
      goLinkActive: value.goLinkActive === true && website.published !== null,
      enrichmentReviewed: value.enrichmentReviewed === true,
      completed,
      website,
      launch,
      notes,
      workDrafts: restoreWorkDrafts(value.workDrafts),
      intakeRecords: restoreIntakeRecords(value.intakeRecords, (key) => {
        if (key === "family:registration:demo-after-school") return afterSchoolAdmission !== "not-started";
        if (key === "dashboard:registration:demo-ministry") return !!academicAdmissions["demo-ministry"];
        if (key === "dashboard:registration:demo-secondary") return !!academicAdmissions["demo-secondary"];
        const site = facultyIntakeSite(key);
        if (!site || !institutions.sites.some((row) => row.id === site)) return false;
        return key.startsWith("siteHome:")
          ? affiliationAt(practice, site) !== "none"
          : affiliationAt(practice, site) === "active";
      }),
      roomOperations: restoreRoomOperations(value.roomOperations),
      roomSupervision: restoreRoomSupervision(value.roomSupervision),
      assignments: restoreAssignments(
        value.assignments,
        people.map((person) => person.id),
      ),
      assessment: restoreAssessment(value.assessment),
      dailyAttendance: restoreDailyAttendance(value.dailyAttendance),
      pilotSeatRequests,
      replies: restorePilotMessages(value.replies),
      messageWorkspace: seedPilotDiscussions(
        restoreMessageWorkspace(value.messageWorkspace, restorePilotMessages(value.replies).length + 1),
      ),
      noticeRead: value.noticeRead === true,
      notificationStatuses: Object.fromEntries(
        Object.entries(value.notificationStatuses ?? {}).filter(
          (entry): entry is [string, "read" | "unread" | "dismissed"] =>
            entry[1] === "read" || entry[1] === "unread" || entry[1] === "dismissed",
        ),
      ),
      notificationEvents: restoreNotificationEvents(value.notificationEvents),
      privateProfile: restoreProfile(value.privateProfile),
      publicProfile: restoreProfile(value.publicProfile),
      profileRevision:
        Number.isSafeInteger(value.profileRevision) && value.profileRevision > 0 ? value.profileRevision : 1,
    });
    // Instruction records are validated against the restored Classes, rosters and sessions.
    const instruction =
      value.classInstruction && typeof value.classInstruction === "object" ? { ...value.classInstruction } : {};
    if (legacyAttendance)
      instruction[pilotClass.id] = { attendance: pilotAttendanceRecords(legacyAttendance), completions: {} };
    else if (!value.classInstruction) instruction[pilotClass.id] = baseline.classInstruction[pilotClass.id];
    // Pre-migration saves kept the distributed Class's single learner's evidence at the top level.
    if (value.networkClassEvidence && !value.classInstruction?.[distributedClassId]) {
      const legacy = restoreNetworkClassEvidence(
        value.networkClassEvidence,
        restored.networkDistribution,
        restored.curriculum.versions,
        restored.ecosystem,
      );
      if (legacy.attendance !== null)
        instruction[distributedClassId] = {
          attendance: { [distributedSessionId]: { dashboard: legacy.attendance } },
          completions: {},
          ...(legacy.assessmentScore !== null ? { scores: { dashboard: legacy.assessmentScore } } : {}),
        };
    }
    return { ...restored, classInstruction: restoreClassInstruction(instruction, restored) };
  } catch {
    return initialState();
  }
}

export function completeActivity(state: PilotState, id: string): PilotState {
  if (!pilotLessons.some((item) => item.id === id) || state.completed.includes(id)) return state;
  return { ...state, completed: [...state.completed, id] };
}

export function saveNote(state: PilotState, id: string, note: string): PilotState {
  if (!pilotLessons.some((item) => item.id === id)) return state;
  return { ...state, notes: { ...state.notes, [id]: note } };
}

export function progress(state: PilotState) {
  return { value: state.completed.length, max: pilotLessons.length };
}

function restoreCells(
  value: unknown,
  fallback: Record<string, string>,
  people: readonly { id: string }[],
  columns: readonly { id: string }[],
  valid: (value: string) => boolean,
) {
  if (!value || typeof value !== "object") return fallback;
  const keys = new Set(people.flatMap((row) => columns.map((column) => row.id + ":" + column.id)));
  const entries = Object.entries(value).filter(
    ([key, cell]) => keys.has(key) && typeof cell === "string" && valid(cell),
  );
  return { ...fallback, ...Object.fromEntries(entries) } as Record<string, string>;
}

export function attendanceFor(state: PilotState, learnerId: string) {
  const values = meetings.map((meeting) => attendanceCells(state)[learnerId + ":" + meeting.id]);
  return {
    attended: values.filter((value) => value === "present" || value === "late").length,
    recorded: values.filter(Boolean).length,
  };
}

/** Coverage of the current roster for a known session, not historical enrollment or an absence inference. */
export function pilotSessionCoverage(state: PilotState, sessionId: string) {
  if (!meetings.some((meeting) => meeting.id === sessionId)) return undefined;
  const expected = enrolledPeople(state).length;
  const outcomes = enrolledPeople(state).map((person) => attendanceCells(state)[person.id + ":" + sessionId]);
  const recorded = outcomes.filter(Boolean).length;
  return {
    expected,
    recorded,
    attended: outcomes.filter((value) => value === "present" || value === "late").length,
    unrecorded: expected - recorded,
  };
}

export const applicant = { id: "applicant", label: "Morgan Chen", detail: "Adult learner" };

export const pilotPersonalOffering = {
  id: pilotClass.id,
  title: pilotClass.title,
  organization: "Community Learning Network",
  site: "Community Learning Center",
  delivery: pilotClass.delivery,
  capacity: 24,
  admission: "direct" as const,
  description: pilotClass.description,
  lessons: pilotLessons.map((lesson) => lesson.title),
};

/** People eligible for staff-assisted pilot placement; each placement is owner-scoped. */
export function pilotLearnerCandidates(state: Pick<PilotState, "learnerAccounts">) {
  return [
    applicant,
    ...state.learnerAccounts.map((learner) => ({
      id: learner.id,
      label: learner.name,
      detail: "Adult learner",
    })),
  ];
}

export function pilotRegistered(state: Pick<PilotState, "personalLearning">, learnerId: string) {
  return Object.hasOwn(state.personalLearning[learnerId] ?? {}, pilotClass.id);
}

export function pilotSeatStatus(state: Pick<PilotState, "pilotSeatRequests">, learnerId: string) {
  return state.pilotSeatRequests.find((request) => request.learnerId === learnerId)?.status;
}

export function enrolledPeople(state: Pick<PilotState, "personalLearning" | "learnerAccounts">) {
  const seededIds = new Set(learners.map((learner) => learner.id));
  return [
    ...learners,
    ...pilotLearnerCandidates(state).filter((person) => !seededIds.has(person.id) && pilotRegistered(state, person.id)),
  ];
}

function restoreProfile(value: unknown, fallback = initialProfessionalProfile): ProfileVersion {
  if (!value || typeof value !== "object") return { ...fallback };
  const v = value as Partial<ProfileVersion>;
  if (
    typeof v.displayName !== "string" ||
    !v.displayName.trim() ||
    v.displayName.length > 200 ||
    typeof v.title !== "string" ||
    !v.title.trim() ||
    v.title.length > 200 ||
    typeof v.biography !== "string" ||
    v.biography.length > 4000 ||
    typeof v.expertise !== "string"
  ) {
    return { ...fallback };
  }
  const topics = v.expertise
    .split("\n")
    .map((topic) => topic.trim())
    .filter(Boolean);
  if (topics.length > 20 || topics.some((topic) => topic.length > 100)) return { ...fallback };
  return { displayName: v.displayName, title: v.title, biography: v.biography, expertise: v.expertise };
}

export function saveProfile(state: PilotState, profile: ProfileVersion): PilotState {
  return { ...state, privateProfile: restoreProfile(profile), profileRevision: state.profileRevision + 1 };
}

export function publishProfile(state: PilotState): PilotState {
  return { ...state, publicProfile: { ...state.privateProfile } };
}

export function saveEducatorProfile(state: PilotState, profile: ProfileVersion): PilotState {
  return {
    ...state,
    educatorPrivateProfile: restoreProfile(profile, independentProfile),
    educatorProfileRevision: state.educatorProfileRevision + 1,
  };
}

export function publishEducatorProfile(state: PilotState): PilotState {
  return { ...state, educatorPublicProfile: { ...state.educatorPrivateProfile } };
}

export function instructorFor(state: PilotState) {
  return { id: "teacher", name: state.publicProfile.displayName, detail: state.publicProfile.title };
}

// The website consumes only public profile fields and published center offerings.
// The institutional pilot is an existing Class; registration remains a separate gate.
export function websiteProgramProjection(state: PilotState) {
  const site = siteProjection(state);
  const pilot = {
    id: "digital",
    title: pilotClass.title,
    faculty: state.publicProfile.displayName,
    detail: state.deploymentPlan
      ? pilotClass.description +
        " · " +
        { physical: "In person", digital: "Online", both: "Hybrid" }[state.deploymentPlan.delivery] +
        " · " +
        state.deploymentPlan.capacity +
        " places"
      : pilotClass.description,
    registrationOpen: site.registrationOpen && site.available > 0 && !pilotRegistered(state, applicant.id),
    registered: pilotRegistered(state, applicant.id),
  };
  const independent = state.practice.offerings
    .filter((offering) => offering.site === "center" && offering.status === "published")
    .map((offering) => ({
      id: offering.id,
      title: offering.title,
      faculty: state.educatorPublicProfile.displayName,
      detail: "Starts " + offering.start + " · " + offering.capacity + " places",
      registrationOpen:
        !offering.registered && (offering.tuition === 0 || canSimulatePayment(state.practice, offering)),
      registered: offering.registered,
    }));
  const center = [
    ...demoOfferings,
    ...programOfferings(
      state.programPlans,
      [{ id: "digital", curriculum: state.curriculum }, ...state.authoredCourses],
      siteLocator(state.institutions, site.site),
      (id) => facultyName(state, id),
      state.staffInvitations,
    ),
  ]
    .filter((offering) => offering.site === "Community Learning Center")
    .map((offering) => ({
      id: offering.id,
      title: offering.title,
      faculty: "Community faculty",
      detail: offering.description,
      registrationOpen:
        offering.admission === "direct" &&
        offering.registrationOpen !== false &&
        !Object.hasOwn(state.ecosystem, offering.id),
      registered: Object.hasOwn(state.ecosystem, offering.id),
    }));
  return [pilot, ...center, ...independent];
}

export function launchTeamProjection(state: PilotState) {
  const team = state.launch.operationsPlan?.team ?? [];
  return launchTeamRoles
    .filter((role) => role.id !== "instructor" && team.includes(role.id))
    .map((role) => ({
      id: role.personId,
      name: role.label,
      role: role.label,
      responsibility: role.responsibility,
    }));
}

/** Invited and onboarded site staff, for directories, site records and person records. */
export function invitedStaffProjection(state: Pick<PilotState, "staffInvitations">) {
  return state.staffInvitations.map((item) => ({
    id: item.id,
    name: item.name,
    role: item.role,
    site: item.site,
    email: item.email,
    responsibility: item.role + " · " + staffStatusLabel(item.status).label,
    status: staffStatusLabel(item.status),
    active: item.status === "active",
    invitation: item,
  }));
}

/** Display name of a registry site. The Community Learning Center name follows its launch settings. */
export function siteLabel(state: Pick<PilotState, "institutions" | "launch">, id: string) {
  if (id === "center") return state.launch.savedName || "Community Learning Center";
  return state.institutions.sites.find((row) => row.id === id)?.name ?? "Unknown site";
}

/** Lead instructor name: the seeded community instructor or an Instructor staff record. */
export function facultyName(state: Pick<PilotState, "staffInvitations" | "launch" | "classroom">, id: string) {
  if (id === "teacher") return instructorFor(state as PilotState).name;
  return state.staffInvitations.find((item) => item.id === id)?.name ?? "Unassigned instructor";
}

/** Instructors who can lead a Class at a site: active Instructor staff there, plus the seeded instructor at community sites. */
export function eligibleFaculty(state: PilotState, siteId = "center") {
  const site = state.institutions.sites.find((row) => row.id === siteId);
  return [
    ...(site?.organizationId === "community" ? [{ id: "teacher", name: facultyName(state, "teacher") }] : []),
    ...state.staffInvitations
      .filter((item) => item.site === siteId && item.role === "Instructor" && item.status === "active")
      .map((item) => ({ id: item.id, name: item.name })),
  ];
}

export function siteRecordPath(state: Pick<PilotState, "institutions">, id: string) {
  return sitePath(id, state.institutions.sites.find((row) => row.id === id)?.organizationId);
}

export function siteProjection(state: PilotState) {
  const enrolled = enrolledPeople(state).length;
  const capacity = state.deploymentPlan?.capacity ?? 24;
  const held = state.pilotSeatRequests.filter(
    (request) => request.status === "held" && !pilotRegistered(state, request.learnerId),
  ).length;
  return {
    organization: "Community Learning Network",
    site: state.launch.savedName || "Community Learning Center",
    capacity,
    enrolled,
    held,
    available: Math.max(0, capacity - enrolled - held),
    registrationOpen: state.launch.enrollment,
  };
}

export const leadershipRequirements = [
  ...(demoOfferings.find((offering) => offering.id === "demo-leadership")?.lessons ?? []),
  "leadership-assessment",
];

export function leadershipEvidence(state: PilotState): string[] {
  const activities = state.ecosystem["demo-leadership"];
  if (!activities) return [];
  return state.leadershipAssessmentPassed ? [...activities, "leadership-assessment"] : activities;
}

export function leadershipConfirmed(state: PilotState) {
  return completionConfirmed(state.leadershipCompletion, leadershipRequirements, leadershipEvidence(state));
}

function reviewedOffering(offerings: ReturnType<typeof ecosystemOfferings>, id: string) {
  return offerings.find(
    (offering) =>
      offering.id === id &&
      offering.id !== "demo-leadership" &&
      offering.id !== "demo-secondary" &&
      (offering.id === "network-local" || demoOfferings.some((fixed) => fixed.id === offering.id)),
  );
}

/** Completion decisions are scoped to both the learner and the offering; legacy keys belong to Alex. */
export function offeringCompletionKey(learnerId: string, offeringId: string) {
  return learnerId + ":" + offeringId;
}

function completionOwner(key: string) {
  const separator = key.indexOf(":");
  if (separator < 0) return { learnerId: "dashboard", offeringId: key };
  const first = key.slice(0, separator);
  const second = key.slice(separator + 1);
  const ownerPattern = /^(?:dashboard|adult|olderAdult|teaching|learner-[1-9]\d*)$/;
  // Migrate the former offering:learner keys without confusing them for the canonical learner:offering keys.
  if (!ownerPattern.test(first) && ownerPattern.test(second)) return { learnerId: second, offeringId: first };
  return { learnerId: first, offeringId: second };
}

function ownerPlacements(
  state: Pick<PilotState, "ecosystem" | "personalLearning">,
  learnerId: string,
): EcosystemState | undefined {
  return learnerId === "dashboard" ? state.ecosystem : state.personalLearning[learnerId];
}

export function restoreOfferingCompletions(
  raw: unknown,
  offerings: ReturnType<typeof ecosystemOfferings>,
  ecosystem: EcosystemState,
  personalLearning: PersonalLearningState = {},
): Record<string, CompletionSnapshot> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const restored: Record<string, CompletionSnapshot> = {};
  for (const [key, value] of Object.entries(raw)) {
    const { learnerId, offeringId } = completionOwner(key);
    const offering = reviewedOffering(offerings, offeringId);
    const placements = learnerId === "dashboard" ? ecosystem : personalLearning[learnerId];
    if (!offering || !learnerId || !placements || !Object.hasOwn(placements, offeringId)) continue;
    restored[offeringCompletionKey(learnerId, offeringId)] = restoreCompletion(value, offering.lessons);
  }
  return restored;
}

export function offeringCompletion(state: PilotState, id: string, learnerId = "dashboard") {
  const offering = reviewedOffering(ecosystemOfferings(state.networkDistribution, state.curriculum.versions), id);
  const required = offering?.lessons ?? [];
  const completed = offering ? (ownerPlacements(state, learnerId)?.[id] ?? []) : [];
  const current =
    state.offeringCompletions[offeringCompletionKey(learnerId, id)] ??
    (learnerId === "dashboard" ? state.offeringCompletions[id] : undefined) ??
    initialCompletion;
  return {
    learnerId,
    offering,
    required,
    completed,
    current,
    confirmed: completionConfirmed(current, required, completed),
  };
}

export function offeringCompletionCount(state: PilotState, id: string) {
  return Object.keys(state.offeringCompletions).filter((key) => {
    const owner = completionOwner(key);
    return owner.offeringId === id && offeringCompletion(state, id, owner.learnerId).confirmed;
  }).length;
}

export function credentialProjection(state: PilotState, learnerId = "dashboard") {
  const project = (
    snapshot: CompletionSnapshot,
    confirmed: boolean,
    prefix: string,
    title: string,
    detail: string,
    offeringId = prefix,
  ) =>
    snapshot.awards.map((award) => {
      const label = credentialAwardStatus(snapshot, award, confirmed);
      const custom = award.definitionId && award.definitionId !== "completion";
      return {
        id: prefix + "-completion-" + award.id,
        offeringId: prefix === "digital" ? pilotClass.id : prefix === "leadership" ? "demo-leadership" : offeringId,
        kind: award.kind ?? ("completion_certificate" as const),
        motif:
          offeringId === "digital" || offeringId === "demo-technology" || offeringId === "network-local"
            ? ("technology" as const)
            : ("learning" as const),
        title: custom ? (award.title ?? title) : title,
        period: "December 2026",
        detail: custom
          ? award.kind === "digital_badge"
            ? "Noncredit digital badge"
            : "Noncredit certificate"
          : detail,
        status: { label, tone: label === "Confirmed" ? ("success" as const) : ("attention" as const) },
      };
    });
  return [
    ...Object.keys(state.offeringCompletions).flatMap((key) => {
      const owner = completionOwner(key);
      if (owner.learnerId !== learnerId) return [];
      const { offering, current, confirmed } = offeringCompletion(state, owner.offeringId, owner.learnerId);
      const prefix = learnerId === "dashboard" ? owner.offeringId : learnerId + "-" + owner.offeringId;
      return offering
        ? project(
            current,
            confirmed,
            prefix,
            offering.title,
            owner.offeringId === "demo-ministry"
              ? "Noncredit ministry certificate"
              : owner.offeringId === "network-local"
                ? "Local digital-skills achievement"
                : "Noncredit learning achievement",
            owner.offeringId,
          )
        : [];
    }),
    ...(learnerId === "dashboard"
      ? [
          ...project(
            state.completion,
            completionConfirmed(
              state.completion,
              pilotLessons.map((lesson) => lesson.id),
              state.completed,
            ),
            "digital",
            "AI & Digital Skills",
            "Noncredit workshop completion",
          ),
          ...project(
            state.leadershipCompletion,
            leadershipConfirmed(state),
            "leadership",
            "National Leadership Initiative",
            "National leadership training completion",
          ),
        ]
      : []),
  ];
}

export function pilotCompletionConfirmed(state: Pick<PilotState, "completion" | "completed">) {
  return completionConfirmed(
    state.completion,
    pilotLessons.map((lesson) => lesson.id),
    state.completed,
  );
}

export function updateCompletion(state: PilotState, completion: CompletionSnapshot): PilotState {
  return { ...state, completion };
}

export function launchPreparationEvidence(state: PilotState) {
  const plan = state.launch.planning;
  const site = siteProjection(state);
  const faculty = instructorFor(state);
  const delivery = plan.site.delivery || "Not selected";
  const localDelivery = state.deploymentPlan?.delivery ?? delivery;
  const operations = state.launch.operationsPlan;
  const qualification = state.launch.qualification;
  const qualificationReviewed = qualification?.delivery === localDelivery && qualification.review?.decision === "ready";
  const physicalRooms = meetings.map((meeting) => launchSessionRoom(state.launch, meeting.id));
  const spacesFit =
    localDelivery === "digital" || physicalRooms.every((room) => !!room && Number(room.occupancy) >= site.capacity);
  const rows: {
    id: LaunchPreparationId;
    title: string;
    evidence: string;
    fingerprint: string;
    available: boolean;
  }[] = [
    {
      id: "catalog",
      title: "Program Catalog",
      evidence: state.deploymentPlan
        ? "AI & Digital Skills · deployment version " +
          state.deploymentCurriculumVersion +
          " · class pin " +
          state.classCurriculumVersion +
          " · " +
          state.deploymentPlan.capacity +
          " seats"
        : "Adopt published curriculum, pin the existing Class and save its local delivery plan.",
      fingerprint: JSON.stringify([
        plan.program.interests,
        state.deploymentCurriculumVersion,
        state.classCurriculumVersion,
        state.deploymentPlan ?? null,
      ]),
      available:
        plan.program.interests.length > 0 &&
        state.deploymentCurriculumVersion !== null &&
        state.classCurriculumVersion !== null &&
        !!state.deploymentPlan &&
        (delivery === "both" || state.deploymentPlan.delivery === delivery),
    },
    {
      id: "facilities",
      title: "Facilities & Resources",
      evidence:
        localDelivery === "digital"
          ? "Online delivery selected; physical room planning is not applicable."
          : launchRooms(state.launch).length
            ? launchRooms(state.launch).length +
              " saved spaces · " +
              (spacesFit ? "Assigned rooms meet class capacity." : "A session has no suitable room.")
            : "Save a facility plan before reviewing physical delivery readiness.",
      fingerprint: JSON.stringify([site.site, plan.site, localDelivery, site.capacity, physicalRooms]),
      available: validLaunchSite(plan.site) && spacesFit,
    },
    {
      id: "team",
      title: "Team & Responsibilities",
      evidence: operations
        ? launchTeamRoles
            .filter((role) => operations.team.includes(role.id))
            .map((role) => (role.id === "instructor" ? faculty.name + " (instructor)" : role.label))
            .join(" · ") || "Assign the opening team."
        : "Assign the opening team and confirm responsibilities.",
      fingerprint: JSON.stringify([operations?.team, faculty.name, state.profileRevision, localDelivery]),
      available: !!operations && !!faculty.name && validLaunchTeam(operations, localDelivery),
    },
    {
      id: "schedule",
      title: "Schedules & Capacity",
      evidence:
        meetings.length +
        " recorded meetings · " +
        site.capacity +
        " seats · " +
        site.available +
        " available" +
        (operations?.scheduleConfirmed ? " · schedule confirmed" : " · confirmation required"),
      fingerprint: JSON.stringify([
        meetings,
        site.capacity,
        localDelivery,
        plan.program.timing,
        operations?.scheduleConfirmed,
        operations?.scheduleNotes,
        operations?.sessionRooms,
        launchSchedule(state.launch),
        physicalRooms.map((room) => room?.id),
      ]),
      available:
        !!state.deploymentPlan &&
        meetings.length > 0 &&
        site.capacity > 0 &&
        validLaunchSchedule(operations) &&
        spacesFit,
    },
    {
      id: "funding",
      title: "Funding & Registration",
      evidence:
        operations?.funding === "sponsored"
          ? "Sponsored participation · " + operations.sponsor + " · no learner payment"
          : operations?.funding === "free"
            ? "Free community program · no learner payment"
            : "Select the funding model and registration requirements.",
      fingerprint: JSON.stringify([
        plan.program.interests,
        operations?.funding,
        operations?.sponsor,
        operations?.registrationRequirements,
      ]),
      available: !!operations && plan.program.interests.length > 0 && validLaunchFunding(operations),
    },
    {
      id: "safety",
      title: "Safety & Readiness",
      evidence: !state.safeguardingReviewed
        ? "Safeguarding review required."
        : qualificationReviewed
          ? "Safeguarding checklist and simulated qualification assessment reviewed."
          : "Complete the applicable qualification questionnaire and record its readiness recommendation.",
      fingerprint: JSON.stringify([state.safeguardingReviewed, qualification]),
      available: state.safeguardingReviewed && qualificationReviewed,
    },
  ];
  return rows.map((row) => ({
    ...row,
    status: !row.available
      ? ("blocked" as const)
      : state.launch.preparation[row.id] === row.fingerprint
        ? ("reviewed" as const)
        : ("pending" as const),
  }));
}

export function recordLaunchPreparation(state: PilotState, id: LaunchPreparationId): PilotState {
  const item = launchPreparationEvidence(state).find((row) => row.id === id);
  if (!item || item.status !== "pending") return state;
  return {
    ...state,
    launch: { ...state.launch, preparation: { ...state.launch.preparation, [id]: item.fingerprint } },
  };
}

export function reconcileLaunchReadiness(state: PilotState): PilotState {
  if (state.launch.outreach && !state.outreachPlans.some((item) => item.reviewed && !item.archived)) {
    state = {
      ...state,
      launch: { ...state.launch, outreach: false, generation: "idle", review: false, enrollment: false },
    };
  }
  const rows = launchPreparationEvidence(state);
  const preparation = { ...state.launch.preparation };
  let changed = false;
  for (const item of rows) {
    if (item.status !== "reviewed" && preparation[item.id] !== undefined) {
      delete preparation[item.id];
      changed = true;
    }
  }
  const ready = rows.every((item) => item.status === "reviewed");
  const review =
    ready &&
    !!state.launch.savedName &&
    state.launch.outreach &&
    state.launch.generation === "succeeded" &&
    state.launch.review;
  const candidate = { ...state.launch, preparation, review };
  const currentAuthorization = currentOperatingAuthorization(candidate);
  const authorizations = candidate.authorizations?.map((row, index, rows) =>
    index === rows.length - 1 && !row.revoked && !currentAuthorization
      ? { ...row, revoked: true, reason: row.reason + " · Evidence changed" }
      : row,
  );
  const authorizationChanged = JSON.stringify(authorizations) !== JSON.stringify(candidate.authorizations);
  const enrollment = review && !!currentAuthorization && state.website.published !== null && state.launch.enrollment;
  const opened = candidate.opened === true || enrollment;
  if (
    !changed &&
    !authorizationChanged &&
    review === state.launch.review &&
    enrollment === state.launch.enrollment &&
    (!opened || candidate.opened === true)
  )
    return state;
  return {
    ...state,
    launch: {
      ...candidate,
      ...(authorizations ? { authorizations } : {}),
      enrollment,
      ...(opened ? { opened: true } : {}),
    },
  };
}

export function saveLocalDeploymentPlan(state: PilotState, draft: LocalDeploymentPlan): PilotState {
  const plan = restoreLocalDeploymentPlan(draft, enrolledPeople(state).length + siteProjection(state).held);
  const preferred = state.launch.planning.site.delivery;
  if (
    !plan ||
    (preferred && preferred !== "both" && preferred !== plan.delivery) ||
    state.deploymentCurriculumVersion === null ||
    state.classCurriculumVersion === null
  ) {
    return state;
  }
  if (JSON.stringify(state.deploymentPlan) === JSON.stringify(plan)) return state;
  return { ...state, deploymentPlan: plan };
}

/** The organization that owns a course: the community for the national digital-skills course. */
export function courseOrganization(courses: readonly AuthoredCourse[], courseId: string) {
  return courseId === "digital" ? seededOrganizationId : courses.find((item) => item.id === courseId)?.organizationId;
}

/** Institutional courses offered to a Program or library of one organization. */
export function organizationCourses(state: Pick<PilotState, "curriculum" | "authoredCourses">, organizationId: string) {
  return [
    ...(organizationId === seededOrganizationId
      ? [
          {
            id: "digital",
            code: "DIGITAL",
            title: "AI & Digital Skills",
            subject: "Digital literacy",
            curriculum: state.curriculum,
          },
        ]
      : []),
    ...state.authoredCourses.filter((item) => item.organizationId === organizationId),
  ];
}

/**
 * A Program belongs to an existing organization, and its Class uses that organization's curriculum at one of
 * that organization's sites.
 */
export function programOwnershipValid(
  registry: InstitutionRegistry,
  courses: readonly AuthoredCourse[],
  plan: {
    organizationId: string;
    classRecord?: { courseId: string; deployment: { site?: string } };
    classRecords?: readonly { courseId: string; deployment: { site?: string } }[];
  },
) {
  if (!registry.organizations.some((row) => row.id === plan.organizationId)) return false;
  const records = plan.classRecords ?? (plan.classRecord ? [plan.classRecord] : []);
  return records.every(
    (record) =>
      courseOrganization(courses, record.courseId) === plan.organizationId &&
      registry.sites.find((row) => row.id === (record.deployment.site ?? "center"))?.organizationId ===
        plan.organizationId,
  );
}

export function configureProgramClass(
  state: PilotState,
  programId: string,
  courseId: string,
  draft: LocalDeploymentPlan,
  schedule?: ProgramClassSchedule,
  classId?: string,
  classTitle?: string,
): PilotState {
  const planned = state.programPlans.find((item) => item.id === programId);
  const course =
    courseId === "digital"
      ? { id: "digital", organizationId: "community", curriculum: state.curriculum }
      : state.authoredCourses.find((item) => item.id === courseId);
  const existing = classId ? planned?.classRecords.find((item) => item.id === classId) : planned?.classRecords[0];
  const id = existing?.id ?? classId ?? (planned?.classRecords.length ? undefined : planned?.id);
  const registered = existing
    ? Number(Object.hasOwn(state.ecosystem, existing.id)) +
      Object.values(state.personalLearning).filter((placements) => Object.hasOwn(placements, existing.id)).length
    : 0;
  const plan = restoreLocalDeploymentPlan(draft, registered);
  const version = course?.curriculum.published;
  const siteId = draft.site ?? "center";
  const organization = state.institutions.organizations.find(
    (item) => item.id === planned?.organizationId && item.status === "active",
  );
  const site = state.institutions.sites.find(
    (item) => item.id === siteId && item.organizationId === planned?.organizationId && item.status === "active",
  );
  const facultyAvailable =
    planned?.organizationId === "community" && draft.facultyId === "teacher"
      ? true
      : state.staffInvitations.some(
          (item) =>
            item.id === draft.facultyId &&
            item.site === siteId &&
            item.role === "Instructor" &&
            item.status === "active",
        );
  if (
    !planned ||
    !organization ||
    !site ||
    !facultyAvailable ||
    !course ||
    course.organizationId !== planned.organizationId ||
    !id ||
    !/^(class|program)-[1-9]\d*$/.test(id) ||
    state.programPlans.some((item) =>
      item.classRecords.some((record) => record.id === id && record.id !== existing?.id),
    ) ||
    !plan ||
    version === null ||
    version === undefined ||
    (existing?.published && (existing.courseId !== courseId || (existing.deployment.site ?? "center") !== siteId))
  )
    return state;
  if (existing?.courseId && existing.courseId !== courseId) return state;
  if (
    !course.curriculum.versions.some((item) => item.id === version) ||
    isCurriculumWithdrawn(course.curriculum, version) ||
    (existing &&
      (!course.curriculum.versions.some((item) => item.id === existing.classCurriculumVersion) ||
        isCurriculumWithdrawn(course.curriculum, existing.classCurriculumVersion)))
  )
    return state;
  const intendedDelivery = { "In person": "physical", Online: "digital", Hybrid: "both" }[planned.delivery];
  const restoredSchedule = restoreProgramClassSchedule(schedule);
  if (plan.delivery !== intendedDelivery || !restoredSchedule) return state;
  const title =
    existing?.title ??
    (classTitle?.trim() ||
      (planned.classRecords.length ? planned.title + " · Cohort " + (planned.classRecords.length + 1) : planned.title));
  if (!title || title.length > 160) return state;
  const classRecord = {
    id,
    title,
    courseId,
    curriculumVersion: version,
    classCurriculumVersion: existing?.classCurriculumVersion ?? version,
    deployment: plan,
    schedules: [restoredSchedule, ...(existing?.schedules.slice(1) ?? [])],
    published: existing?.published ?? false,
    registrationOpen: existing?.registrationOpen ?? false,
  };
  if (JSON.stringify(existing) === JSON.stringify(classRecord)) return state;
  return {
    ...state,
    programPlans: state.programPlans.map((item) =>
      item.id === programId
        ? {
            ...item,
            classRecords: existing
              ? item.classRecords.map((record) => (record.id === id ? classRecord : record))
              : [...item.classRecords, classRecord],
          }
        : item,
    ),
  };
}

function restorePilotMessages(raw: unknown): PilotMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item): PilotMessage[] => {
    const sender = typeof item === "string" ? "learner" : item?.sender;
    const body = typeof item === "string" ? item : item?.body;
    return (sender === "learner" || sender === "instructor") && typeof body === "string" && body.trim()
      ? [{ sender, body: body.trim().slice(0, 4000) }]
      : [];
  });
}

export function sendPilotMessage(state: PilotState, sender: PilotMessage["sender"], body: string): PilotState {
  if (!body.trim() || (sender !== "learner" && sender !== "instructor")) return state;
  return { ...state, replies: [...state.replies, { sender, body: body.trim().slice(0, 4000) }] };
}
