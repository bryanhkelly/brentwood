import { restoreParticipantIntelligence, type ParticipantIntelligenceState } from "./participant-intelligence.ts";
import { restoreWorkDrafts, type WorkDrafts } from "./work-drafts.ts";
import { restoreStaffInvitations, staffStatusLabel, type StaffInvitation } from "./staff-state.ts";
import { sitePath } from "./routes.ts";
import { mergeLearnerAccounts, restoreLearnerAccounts, type LearnerAccount } from "./learner-account-state.ts";
import {
  attendanceCells,
  attendanceCodes,
  distributedClassId,
  distributedSessionId,
  pilotAttendanceRecords,
  restoreClassInstruction,
  type ClassInstructionState,
} from "./class-instruction-state.ts";
import { mergeSeededStaff } from "./seeded-staff.ts";
import { restoreLaunchApprovals, type ReferenceLaunchApproval } from "./launch-approval-state.ts";
import { restoreSiteLaunches } from "./launch-site-state.ts";
import {
  initialRegistry as initialInstitutions,
  authorizeSite,
  currentSiteAuthorization,
  restoreInstitutions,
  revokeSiteAuthorization,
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
  completionAwarded: boolean;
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
  applicantEnrolled: boolean;
  applicantSeat?: "held" | "waitlisted" | "released";
  replies: PilotMessage[];
  messageWorkspace: MessageWorkspace;
  noticeRead: boolean;
  notificationStatuses: Record<string, "read" | "unread" | "dismissed">;
  notificationEvents: DemoNotificationEvent[];
  privateProfile: ProfileVersion;
  publicProfile: ProfileVersion;
  profileRevision: number;
  launch: LaunchSnapshot;
  /** Per-site Launch Studio snapshots; the community center uses `launch`. */
  siteLaunches: Record<string, LaunchSnapshot>;
  launchApprovalRequests?: Record<string, ReferenceLaunchApproval>;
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
    staffInvitations: [...mergeSeededStaff([])],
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
    completionAwarded: false,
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
    applicantEnrolled: false,
    replies: [],
    messageWorkspace: seedPilotDiscussions(initialMessages),
    noticeRead: false,
    notificationStatuses: {},
    notificationEvents: [],
    privateProfile: { ...initialProfessionalProfile },
    publicProfile: { ...initialProfessionalProfile },
    profileRevision: 1,
    launch: { ...initialLaunch },
    siteLaunches: {},
    launchApprovalRequests: {},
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
    const people = enrolledPeople({ applicantEnrolled: value.applicantEnrolled === true });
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
    const deploymentPlan = restoreLocalDeploymentPlan(
      value.deploymentPlan,
      people.length + Number(!value.applicantEnrolled && value.applicantSeat === "held"),
    );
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
    const networkDistribution = restoreNetworkDistribution(
      value.networkDistribution,
      curriculum.versions.map((v) => v.id),
    );
    const programPlans = restoreProgramPlans(value.programPlans, programCourses)
      .filter((plan) => programOwnershipValid(institutions, authoredCourses, plan))
      // Registration stays open only at a site that may currently open registration.
      .map((plan) =>
        plan.classRecord?.registrationOpen &&
        siteRegistrationBlocker(institutions, plan.classRecord.deployment.site ?? "center")
          ? { ...plan, classRecord: { ...plan.classRecord, registrationOpen: false } }
          : plan,
      );
    const launch = restoreLaunch(value.launch, website.published !== null);
    const siteLaunches = restoreSiteLaunches(value.siteLaunches, launch);
    const availableOfferings = ecosystemOfferings(
      networkDistribution,
      curriculum.versions,
      programOfferings(
        programPlans,
        programCourses,
        siteLocator(institutions, launch.savedName || "Community Learning Center"),
      ),
    );
    const ecosystem = restoreEcosystem(
      value.ecosystem,
      afterSchoolAdmission === "approved",
      academicAdmissions,
      availableOfferings,
    );
    const learnerAccounts = restoreLearnerAccounts(value.learnerAccounts);
    const personalLearning = restorePersonalLearning(
      value.personalLearning,
      availableOfferings,
      learnerAccounts.map((row) => row.id),
    );
    for (const [id, status] of Object.entries(academicAdmissions)) {
      if (status === "approved" && !Object.hasOwn(ecosystem, id)) ecosystem[id] = [];
    }
    if (afterSchoolAdmission === "approved" && !Object.hasOwn(ecosystem, "demo-after-school"))
      ecosystem["demo-after-school"] = [];
    const staffInvitations = mergeSeededStaff(
      restoreStaffInvitations(
        value.staffInvitations,
        institutions.sites.map((site) => site.id),
      ),
    );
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
        staffInvitations.map((row) => row.id),
      ),
      commerce: restoreCommerce(value.commerce),
      engagement: restoreEngagement(value.engagement),
      grantRegistry: restoreRegistry(value.grantRegistry),
      practice,
      professional: restoreProfessional(value.professional),
      opportunities: restoreOpportunities(value.opportunities, practice),
      // Licensed supplements pin to the pilot Class (at the center) or a Program Class at the license's site.
      licensing: restoreLicensing(value.licensing, licensingCourses(educatorCurriculum, educatorAuthoredCourses), {
        [pilotClass.id]: "center",
        ...Object.fromEntries(
          programPlans.flatMap((plan) =>
            plan.classRecord ? [[plan.id, plan.classRecord.deployment.site ?? "center"]] : [],
          ),
        ),
      }),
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
      completionAwarded: completionConfirmed(completion, required, completed),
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
      siteLaunches,
      launchApprovalRequests: restoreLaunchApprovals(value.launchApprovalRequests),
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
      applicantEnrolled: value.applicantEnrolled === true,
      ...(!value.applicantEnrolled &&
      (value.applicantSeat === "held" || value.applicantSeat === "waitlisted" || value.applicantSeat === "released")
        ? { applicantSeat: value.applicantSeat as NonNullable<PilotState["applicantSeat"]> }
        : {}),
      replies: restorePilotMessages(value.replies),
      // Conversations belong to the pilot Class or an existing Program Class; others are dropped.
      messageWorkspace: seedPilotDiscussions(
        withoutRemovedClasses(
          restoreMessageWorkspace(value.messageWorkspace, restorePilotMessages(value.replies).length + 1),
          new Set([pilotClass.id, ...programPlans.flatMap((plan) => (plan.classRecord ? [plan.id] : []))]),
        ),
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

export function enrolledPeople(state: Pick<PilotState, "applicantEnrolled">) {
  return state.applicantEnrolled ? [...learners, applicant] : learners;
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
    registrationOpen: site.registrationOpen && site.available > 0 && !state.applicantEnrolled,
    registered: state.applicantEnrolled,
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
/**
 * The sites whose staff hold a created learner's record: the sites of the Program Classes they are placed in.
 * The distributed Class is operated from the community workspace in this scenario, and a learner with no
 * placement (a community sign-up) belongs to the Community Learning Center.
 */
export function learnerRecordSites(state: PilotState, learnerId: string) {
  const placements = state.personalLearning[learnerId] ?? {};
  const sites = new Set(
    state.programPlans.flatMap((plan) =>
      plan.classRecord && Object.hasOwn(placements, plan.id) ? [plan.classRecord.deployment.site ?? "center"] : [],
    ),
  );
  if (Object.hasOwn(placements, "network-local") || !sites.size) sites.add("center");
  return [...sites];
}

/** Why a site cannot be authorized to open yet, or null when it is ready. */
export function siteOpeningBlocker(state: PilotState, siteId: string) {
  if (state.institutions.sites.find((row) => row.id === siteId)?.status !== "active")
    return "Reopen the site before authorizing it to open.";
  if (!eligibleFaculty(state, siteId).length)
    return "Activate an Instructor at this site before authorizing it to open.";
  return null;
}

/**
 * Why Classes at a site cannot open registration, or null. The Community Learning Center follows its Launch
 * Studio operating authorization; every other site needs its own current authorization.
 */
export function siteRegistrationBlocker(registry: InstitutionRegistry, siteId: string) {
  return siteId === "center" || currentSiteAuthorization(registry, siteId)
    ? null
    : "Authorize this site to open before opening registration.";
}

/** Authorizes a ready site to open, recording who authorized it and why. */
export function authorizeSiteOpening(state: PilotState, siteId: string, reason: string, actorKey: string): PilotState {
  const institutions = authorizeSite(state.institutions, siteId, reason, actorKey, siteOpeningBlocker(state, siteId));
  return institutions === state.institutions ? state : { ...state, institutions };
}

/**
 * Revokes a site's operating authorization with a reason. Registration closes for its Classes; existing
 * placements, attendance and completions are kept.
 */
export function revokeSiteOpening(state: PilotState, siteId: string, reason: string, actorKey: string): PilotState {
  const institutions = revokeSiteAuthorization(state.institutions, siteId, reason, actorKey);
  if (institutions === state.institutions) return state;
  return {
    ...state,
    institutions,
    programPlans: state.programPlans.map((plan) =>
      plan.classRecord && (plan.classRecord.deployment.site ?? "center") === siteId
        ? { ...plan, classRecord: { ...plan.classRecord, registrationOpen: false } }
        : plan,
    ),
  };
}

/** Why two learner records cannot be merged, or null. Both must exist and hold no records in the same Class. */
export function learnerMergeBlocker(state: PilotState, keepId: string, duplicateId: string) {
  const ids = state.learnerAccounts.map((row) => row.id);
  if (keepId === duplicateId || !ids.includes(keepId) || !ids.includes(duplicateId))
    return "Choose another learner record to merge.";
  const keep = state.personalLearning[keepId] ?? {};
  const duplicate = state.personalLearning[duplicateId] ?? {};
  const held = (learnerId: string, placements: Record<string, unknown>) =>
    new Set([
      ...Object.keys(placements),
      ...Object.entries(state.classInstruction).flatMap(([classId, record]) =>
        [...(record.waitlist ?? []), ...(record.seatOffers ?? [])].includes(learnerId) ? [classId] : [],
      ),
    ]);
  const keepClasses = held(keepId, keep);
  if ([...held(duplicateId, duplicate)].some((classId) => keepClasses.has(classId)))
    return "Both records hold a place in the same Class. Withdraw one of the places before merging.";
  return null;
}

/**
 * Merges a duplicate learner record into the record kept. The duplicate's placements, Class attendance,
 * completions and their history, scores, waitlist places and seat offers, enrollment history, notes, saved
 * learning, follows, shares, calendar and community event registrations, profile and completion reviews move to
 * the kept record; its identity is kept in the record's merge history and its id is retired. Blocked merges
 * change nothing.
 */
export function mergeLearnerRecords(state: PilotState, keepId: string, duplicateId: string): PilotState {
  if (learnerMergeBlocker(state, keepId, duplicateId)) return state;
  const swap = (id: string) => (id === duplicateId ? keepId : id);
  const moveKey = <Value>(
    record: Record<string, Value> | undefined,
    combine: (keep: Value, duplicate: Value) => Value,
  ) => {
    if (!record || !Object.hasOwn(record, duplicateId)) return record;
    const { [duplicateId]: moved, ...rest } = record;
    return { ...rest, [keepId]: Object.hasOwn(rest, keepId) ? combine(rest[keepId]!, moved!) : moved! };
  };
  const classInstruction = Object.fromEntries(
    Object.entries(state.classInstruction).map(([classId, record]) => [
      classId,
      {
        ...record,
        attendance: Object.fromEntries(
          Object.entries(record.attendance).map(([sessionId, rows]) => [
            sessionId,
            Object.fromEntries(Object.entries(rows).map(([learnerId, code]) => [swap(learnerId), code])),
          ]),
        ),
        completions: Object.fromEntries(Object.entries(record.completions).map(([id, value]) => [swap(id), value])),
        ...(record.scores
          ? { scores: Object.fromEntries(Object.entries(record.scores).map(([id, value]) => [swap(id), value])) }
          : {}),
        ...(record.waitlist ? { waitlist: record.waitlist.map(swap) } : {}),
        ...(record.seatOffers ? { seatOffers: record.seatOffers.map(swap) } : {}),
        ...(record.completionHistory
          ? { completionHistory: record.completionHistory.map((row) => ({ ...row, learnerId: swap(row.learnerId) })) }
          : {}),
      },
    ]),
  );
  const unique = (values: readonly string[]) => [...new Set(values)];
  return {
    ...state,
    learnerAccounts: mergeLearnerAccounts(state.learnerAccounts, keepId, duplicateId),
    personalLearning: moveKey(state.personalLearning, (keep, duplicate) => ({ ...keep, ...duplicate }))!,
    personalEnrollmentHistory: moveKey(state.personalEnrollmentHistory, (keep, duplicate) => [...keep, ...duplicate])!,
    learnerNotes: moveKey(state.learnerNotes, (keep, duplicate) => ({ ...duplicate, ...keep }))!,
    savedLearning: moveKey(state.savedLearning, (keep, duplicate) => unique([...keep, ...duplicate])),
    institutionFollows: moveKey(state.institutionFollows, (keep, duplicate) => [
      ...keep,
      ...duplicate.filter((row) => !keep.some((item) => item.id === row.id)),
    ]),
    participantIntelligence: moveKey(state.participantIntelligence, (keep) => keep)!,
    // A share between the two records becomes a share with oneself and is dropped.
    learningShares: state.learningShares
      ?.map((row) => ({
        ...row,
        sender: swap(row.sender) as typeof row.sender,
        recipient: swap(row.recipient) as typeof row.recipient,
      }))
      .filter((row) => row.sender !== row.recipient),
    calendarEvents: state.calendarEvents?.map((row) => ({ ...row, owner: swap(row.owner) as typeof row.owner })),
    communityEvents: state.communityEvents.map((event) => {
      const keepRegistered = event.registrations.some((row) => row.person === keepId);
      return {
        ...event,
        registrations: event.registrations.flatMap((row) =>
          row.person !== duplicateId ? [row] : keepRegistered ? [] : [{ ...row, person: keepId as typeof row.person }],
        ),
      };
    }),
    offeringCompletions: Object.fromEntries(
      Object.entries(state.offeringCompletions).map(([key, value]) => [
        key.endsWith(":" + duplicateId) ? key.slice(0, -duplicateId.length) + keepId : key,
        value,
      ]),
    ),
    classInstruction,
  };
}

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
  return {
    organization: "Community Learning Network",
    site: state.launch.savedName || "Community Learning Center",
    capacity,
    enrolled,
    held: Number(!state.applicantEnrolled && state.applicantSeat === "held"),
    available: Math.max(0, capacity - enrolled - Number(!state.applicantEnrolled && state.applicantSeat === "held")),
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

export const reviewedOfferingIds = ["demo-ministry", "network-local"] as const;

/** Reviewed completion snapshot key: the offering for Alex Morgan, `offering:learner` for any other learner. */
export function offeringCompletionKey(id: string, learnerId = "dashboard") {
  return learnerId === "dashboard" ? id : id + ":" + learnerId;
}

/** Keeps snapshots only for registered learners of reviewed offerings. */
export function restoreOfferingCompletions(
  raw: unknown,
  offerings: ReturnType<typeof ecosystemOfferings>,
  ecosystem: EcosystemState,
  personalLearning: Record<string, EcosystemState> = {},
): Record<string, CompletionSnapshot> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const entries = raw as Record<string, unknown>;
  const reviewed = offerings.filter((offering) => reviewedOfferingIds.some((id) => id === offering.id));
  const learners = [
    ["dashboard", ecosystem] as const,
    ...Object.entries(personalLearning).map(([id, placements]) => [id, placements] as const),
  ];
  return Object.fromEntries(
    reviewed.flatMap((offering) =>
      learners.flatMap(([learnerId, placements]) => {
        const key = offeringCompletionKey(offering.id, learnerId);
        return Object.hasOwn(placements, offering.id) && Object.hasOwn(entries, key)
          ? [[key, restoreCompletion(entries[key], offering.lessons)]]
          : [];
      }),
    ),
  );
}

/** Reviewed completion for one learner (Alex Morgan by default) of a reviewed offering. */
export function offeringCompletion(state: PilotState, id: string, learnerId = "dashboard") {
  const offering = ecosystemOfferings(state.networkDistribution, state.curriculum.versions).find(
    (item) => item.id === id && reviewedOfferingIds.some((key) => key === id),
  );
  const placements = learnerId === "dashboard" ? state.ecosystem : (state.personalLearning[learnerId] ?? {});
  const required = offering?.lessons ?? [];
  const completed = offering ? (placements[id] ?? []) : [];
  const current = state.offeringCompletions[offeringCompletionKey(id, learnerId)] ?? initialCompletion;
  return { offering, required, completed, current, confirmed: completionConfirmed(current, required, completed) };
}

/** Credential records for a completion snapshot's awards, labelled by confirmation and revocation state. */
function projectCompletionAwards(
  snapshot: CompletionSnapshot,
  confirmed: boolean,
  prefix: string,
  title: string,
  detail: string,
) {
  return snapshot.awards.map((award) => {
    const label = credentialAwardStatus(snapshot, award, confirmed);
    const custom = award.definitionId && award.definitionId !== "completion";
    return {
      id: prefix + "-completion-" + award.id,
      offeringId: prefix === "digital" ? pilotClass.id : prefix === "leadership" ? "demo-leadership" : prefix,
      kind: award.kind ?? ("completion_certificate" as const),
      motif:
        prefix === "digital" || prefix === "demo-technology" || prefix === "network-local"
          ? ("technology" as const)
          : ("learning" as const),
      title: custom ? (award.title ?? title) : title,
      period: "December 2026",
      detail: custom ? (award.kind === "digital_badge" ? "Noncredit digital badge" : "Noncredit certificate") : detail,
      status: { label, tone: label === "Confirmed" ? ("success" as const) : ("attention" as const) },
    };
  });
}

/** Reviewed offering completions issued to one learner (Alex Morgan by default). */
export function reviewedCompletionCredentials(state: PilotState, learnerId = "dashboard") {
  return reviewedOfferingIds.flatMap((id) => {
    const { offering, current, confirmed } = offeringCompletion(state, id, learnerId);
    return offering
      ? projectCompletionAwards(
          current,
          confirmed,
          id,
          offering.title,
          id === "demo-ministry" ? "Noncredit ministry certificate" : "Local digital-skills achievement",
        )
      : [];
  });
}

export function credentialProjection(state: PilotState) {
  return [
    ...reviewedCompletionCredentials(state),
    ...projectCompletionAwards(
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
    ...projectCompletionAwards(
      state.leadershipCompletion,
      leadershipConfirmed(state),
      "leadership",
      "National Leadership Initiative",
      "National leadership training completion",
    ),
  ];
}

export function updateCompletion(state: PilotState, completion: CompletionSnapshot): PilotState {
  return {
    ...state,
    completion,
    completionAwarded: completionConfirmed(
      completion,
      pilotLessons.map((lesson) => lesson.id),
      state.completed,
    ),
  };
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

function withoutRemovedClasses(workspace: MessageWorkspace, classIds: ReadonlySet<string>): MessageWorkspace {
  return { ...workspace, threads: workspace.threads.filter((thread) => classIds.has(thread.classId)) };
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
  plan: { organizationId: string; classRecord?: { courseId: string; deployment: { site?: string } } },
) {
  if (!registry.organizations.some((row) => row.id === plan.organizationId)) return false;
  const record = plan.classRecord;
  if (!record) return true;
  return (
    courseOrganization(courses, record.courseId) === plan.organizationId &&
    registry.sites.find((row) => row.id === (record.deployment.site ?? "center"))?.organizationId ===
      plan.organizationId
  );
}

export function configureProgramClass(
  state: PilotState,
  programId: string,
  courseId: string,
  draft: LocalDeploymentPlan,
  schedule?: ProgramClassSchedule,
): PilotState {
  const planned = state.programPlans.find((item) => item.id === programId);
  const course =
    courseId === "digital"
      ? { id: "digital", curriculum: state.curriculum }
      : state.authoredCourses.find((item) => item.id === courseId);
  const plan = restoreLocalDeploymentPlan(draft, 0);
  const version = course?.curriculum.published;
  const existing = planned?.classRecord;
  if (!planned || !course || !plan || version === null || version === undefined) return state;
  // The Class uses the Program organization's own curriculum at one of its own sites.
  if (
    !programOwnershipValid(state.institutions, state.authoredCourses, {
      organizationId: planned.organizationId,
      classRecord: { courseId, deployment: plan },
    })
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
  if (plan.delivery !== intendedDelivery || !restoreProgramClassSchedule(schedule)) return state;
  // The host site must be an active registry site and the lead instructor active there. A published Class
  // keeps its site; configuring cannot move it.
  const siteId = plan.site ?? "center";
  if (state.institutions.sites.find((row) => row.id === siteId)?.status !== "active") return state;
  if (!eligibleFaculty(state, siteId).some((row) => row.id === plan.facultyId)) return state;
  if (existing?.published && (existing.deployment.site ?? "center") !== siteId) return state;
  const classRecord = {
    courseId,
    curriculumVersion: version,
    classCurriculumVersion: existing?.classCurriculumVersion ?? version,
    deployment: plan,
    schedule: restoreProgramClassSchedule(schedule)!,
    published: existing?.published ?? false,
    registrationOpen: existing?.registrationOpen ?? false,
  };
  if (JSON.stringify(existing) === JSON.stringify(classRecord)) return state;
  return {
    ...state,
    programPlans: state.programPlans.map((item) => (item.id === programId ? { ...item, classRecord } : item)),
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
