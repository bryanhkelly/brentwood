import { referenceStorage } from "./reference-storage";
import { communityZoneName } from "./community-schedule";
import { institutionAttribution, offeringProfileBrand, siteAttribution } from "./profile-brand";
import { publicCommunitySearch, publicFacultyHref, publicOfferingRelationships } from "./public-community";
import { ParticipantLearningProfile } from "./participant-learning-profile";
import { saveParticipantProfile, type ParticipantProfile } from "./participant-intelligence";
import { LearningPreferenceRegistration } from "./learning-preference-fields";
import { AdultLearningRail, learnerAgendaEntries } from "./adult-learning-rail";
import { bestParticipationStreak, participationStreak } from "./participation-streak";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import { ReferenceAsk } from "./ask";
import { returnToVisitedPage, useManualRouteScrollRestoration, usePageArrival } from "./page-arrival";
import { VirtualMeeting } from "./virtual-meeting";
import { currentPrimaryPath, primaryNavigation } from "./primary-navigation";
import { recordTabPath, siteTabPath, staffTeachingPath } from "./routes";
import { ProgramClassTeaching, StaffTeachingHome } from "./program-class-teaching";
import { createLearnerAccount } from "./learner-account-state";
import {
  attendanceCells,
  classFull,
  classWaitlist,
  acceptSeatOffer,
  classSeatOffers,
  declineSeatOffer,
  joinClassWaitlist,
  leaveClassWaitlist,
  offerWaitlistSeats,
  programClass,
} from "./class-instruction-state";
import {
  ReferenceEnvironmentNotice,
  useDemoSystemAnnouncements,
  SystemAnnouncementManager,
} from "./system-announcements";
import {
  AccountAccessPage,
  ProductAccountMenu,
  Inline,
  ProductNotificationLink,
  BrentwoodProvider,
  Button,
  Field,
  GuardianDashboardPage,
  BackNavigation,
  DashboardPanel,
  DashboardPreviewList,
  LearnerClassPage,
  LearnerDashboardPage,
  Link,
  MyLearningPage,
  CredentialCollection,
  EntityCard,
  Avatar,
  Grid,
  DashboardProgress,
  PageFrame,
  PageHeader,
  Notice,
  NotFoundPage,
  PersonProfilePage,
  RecordAttribution,
  Panel,
  ProductContextSwitcher,
  ProductIcon,
  ProductShell,
  Questionnaire,
  Select,
  Stack,
  Textarea,
  Typography,
  Tooltip,
  UnsavedChangesDialog,
  WorkspaceSearchDialog,
  type WorkspaceSearchResult,
  PageSection,
  type QuestionResponseValue,
} from "@becomuna/brentwood";
import "../../src/library.css";
import "../../src/fonts.css";
import { restoreClassroomLearner } from "../../src/reference/fixtures/classroom-state";
import { pilotClass, pilotLessonContent, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { exampleRecording } from "../../src/reference/fixtures/example-media";
import { pilotKnowledgeChecks } from "./pilot-class-content";
import { InstructorMessagePanel } from "./instructor-message-panel";
import { ClassDiscussionThreads } from "./class-discussion-threads";
import { markWelcomeRead } from "./message-state";
import { meetings } from "../../src/reference/fixtures/pilot-teaching";
import { credentialVersions } from "../../src/reference/fixtures/completion-state";
import { assignmentStatus, releasedGrade } from "./assignment-state";
import { AssessmentExperience } from "./assessment-workflow";
import { DailyAttendanceExperience } from "./daily-attendance";
import { familyStudentEvidence } from "./family-state";
import { GuardianFieldTrips } from "./guardian-field-trips";
import { guardianRegistrationStatus } from "./guardian-change-state";
import { dailyDate, dailyLabel } from "./daily-attendance-state";
import { ClassroomEvidencePanel } from "./classroom-evidence-panel";
import { disconnectDevice } from "./classroom-evidence";
import { assessmentTitle } from "./assessment-state";
import { launchSchedule } from "../../src/reference/fixtures/site-launch-state";
import { findSite, institutionAuthority } from "./institution-state";
import {
  accountSectionPath,
  assignmentPath,
  calendarPath,
  classPath,
  classWorkPath,
  educatorClassPath,
  enrollmentPath,
  learnerRecordPath,
  myLearningSectionPath,
  curriculumLibraryPath,
  onboardingPaths,
  organizationPath,
  resolveRoute,
  routes,
  siteLaunchPath,
  sitePath,
  staffClassPath,
} from "./routes";
import { ContextCalendar, HomeCalendar, projectCalendar } from "./calendar";
import {
  AccountExperience,
  accountIdentity,
  displayDensity,
  accountStorageKey,
  readAccountPreferences,
  type AccountValues,
} from "./personal-account";
import { practiceCurriculumVersion, affiliationAt } from "./educator-state";
import {
  notificationItems,
  changeNotificationStatus,
  markNotificationsRead,
  reconcileNotificationEvents,
  manageNotification,
} from "./notification-state";
import { StaffClass, StaffHome } from "./staff";
import { SecondaryTeachingClass, TeachingWorkspace } from "./teaching";
import { teachingSearch } from "./teaching-state";
import { additionalWorkspaceRecords, conversationRecords, learnerResourceRecords } from "./workspace-record-index";
import { visibleCredentialRecords } from "./record-access";
import { ActiveRoomContext, LearnerRoomHelp, LiveRoom } from "./live-room";
import {
  homeGreeting,
  scopeMeasures,
  ScopedReporting,
  ShcuExecutiveHome,
  WorkspaceIntelligenceSummary,
} from "./home-intelligence";
import { extendedPages } from "./extended";
import { CurrentIntelligence } from "./current-intelligence";
import { LearnerResources } from "./resources";
import { InstitutionalCurriculum, ProgramClassCurriculum } from "./class-materials";
import { ConferenceExperience } from "./conferences";
import { CommunityEventsExperience } from "./events";
import { eventCounts, publicEvents } from "./event-state";
import { publicEventPath } from "./routes";
import { PlatformAdministration, ProfessionalServices } from "../../src/reference/fixtures/operational-examples";
import { Billing } from "../../src/reference/fixtures/billing-example";
import { Purchase } from "../../src/reference/fixtures/purchase-example";
import { CurriculumExperience } from "./curriculum";
import { ClassroomConnectExperience } from "./classroom-connect";
import { EducatorExperience } from "./educator";
import { EducatorCommerce } from "./educator-commerce";
import { ProfessionalPractice } from "./professional-practice";
import { OpportunityExperience } from "./opportunities";
import { LicensingExperience, CurriculumPurchase } from "./licensing";
import { EducatorDelivery, EducatorLearnerClass, EducatorRegistration } from "./educator-delivery";
import { CatalogExperience } from "./catalog";
import { ProgramClassSetup } from "./program-class-setup";
import { ProgramCreateSetup } from "./program-create-setup";
import { OutreachExperience } from "./outreach";
import { CampaignExperience } from "./campaigns";
import {
  ClassroomDisplayExample,
  FacilitatorSessionExample,
} from "../../src/reference/fixtures/facilitated-learning-example";
import { InstitutionalSettings } from "./settings";
import { ReferenceGuidance } from "./guidance";
import { Participation } from "./participation";
import { StudentCare } from "./student-care";
import { LearningOperations } from "./learning-operations";
import { AcademicRecordExperience } from "./academic-records";
import { DemoOfferingClass, DemoOfferingRegistration } from "./ecosystem-learning";
import {
  CommunityDiscovery,
  LearningCollections,
  LearningActions,
  LearningDiscovery,
  PublicLearningDetails,
  PublicInstitutionProfile,
  PublicCommunityRelatedProfile,
  PublicEventDetails,
  InstitutionRelationships,
  learningScheduleLabel,
} from "./learning-discovery";
import {
  demoLessonId,
  demoRegistrationPath,
  personalLearningPath,
  personalProgramProjection,
  personalSkillEvidence,
  personalLearningRecommendations,
  nextLearningAfterClass,
  publicLearningOffering,
  learningRecommendationReason,
  toggleSavedLearning,
  updateInstitutionFollow,
  sendLearningShare,
  learningSharePeople,
  receivedLearningShares,
  publicLearningPath,
  publicInstitutionHref,
} from "./ecosystem-state";
import { executeCommand } from "./interaction-contract";
import { PersonalEnrollmentChange } from "./personal-enrollment-change";
import { transferPersonalEnrollment, withdrawPersonalEnrollment } from "./enrollment-change-state";
import { enrollmentOperations } from "./enrollment-operations";
import { personalReferenceOfferings, programSeatsTaken, referenceOfferings } from "./reference-offerings";
import { SiteOperations } from "./site-operations";
import { LearnerRecord } from "./learner-record";
import {
  homeFor,
  isLearnerRecordId,
  isStaffWorkspace,
  staffRoleWorkspaces,
  staffWorkspace,
  personas,
  readPersona,
  routePersona,
  nextProfileTrail,
  type LearnerRecordId,
  type Persona,
  type Workspace,
} from "./persona";
import { LaunchAudienceReview, LaunchOnboarding } from "./launch-onboarding";
import { LaunchQualification } from "./launch-qualification";
import { EnrollmentPolicy } from "./enrollment-policy";
import { ProfessionalExample } from "../../src/reference/fixtures/professional-profile-page-example";
import { AdminExperience, type AdminKind } from "./admin";
import { SharedExperience, type SharedKind } from "./shared";
import { WebsiteBrandExample, PublishedWebsiteExample } from "../../src/reference/fixtures/website-brand-example";
import { LaunchConversation } from "./launch-conversation";
import { launchSections } from "./launch-conversation-config";
import { LaunchExample } from "../../src/reference/fixtures/launch-example";
import {
  demoPortrait,
  exampleClassArtwork,
  exampleDigitalSkillsCover,
  examplePortrait,
} from "../../src/reference/fixtures/example-record-images";
import {
  completeActivity,
  initialState,
  instructorFor,
  learnerRecordSites,
  enrolledPeople,
  launchTeamProjection,
  invitedStaffProjection,
  launchPreparationEvidence,
  recordLaunchPreparation,
  reconcileLaunchReadiness,
  publishProfile,
  saveProfile,
  publishEducatorProfile,
  saveEducatorProfile,
  progress,
  restoreState,
  saveNote,
  storageKey,
  siteProjection,
  siteLabel,
  siteRecordPath,
  websiteProgramProjection,
  type PilotState,
} from "./state";

type MomentumClass = {
  id: string;
  title: string;
  href: string;
  progress: { value: number; max: number };
};

function learnerMomentum({
  credentials,
  credentialHref,
  classes,
  attendance,
  pendingBadges = [],
}: {
  credentials: ReturnType<typeof visibleCredentialRecords>;
  credentialHref: (id: string) => string;
  classes: readonly MomentumClass[];
  attendance?: readonly (string | undefined)[];
  pendingBadges?: readonly { id: string; title: string; value: number; max: number; href: string }[];
}): NonNullable<import("@becomuna/brentwood").LearnerDashboardPageProps["momentum"]> {
  const current = participationStreak(attendance);
  const best = bestParticipationStreak(attendance);
  const milestones = classes
    .filter(({ progress }) => progress.max > 0 && progress.value > 0 && progress.value < progress.max)
    .sort((a, b) => b.progress.value / b.progress.max - a.progress.value / a.progress.max)
    .map((entry) => ({
      id: entry.id,
      title: entry.title,
      context: entry.progress.max - entry.progress.value + " activities remaining",
      ...entry.progress,
      href: entry.href,
      kind: "milestone" as const,
    }));
  return {
    learningHref: "#" + routes.learning.path,
    achievementsHref: "#" + routes.credentials.path,
    streak: current !== null && best !== null ? { current, best, context: "Recorded pilot attendance" } : undefined,
    completedActivities: classes.reduce((sum, entry) => sum + entry.progress.value, 0),
    completedClasses: classes.filter(({ progress }) => progress.max > 0 && progress.value === progress.max).length,
    earnedBadges: credentials
      .filter((record) => record.kind === "digital_badge" && ["Confirmed", "Issued"].includes(record.status.label))
      .map((record) => ({ ...record, href: credentialHref(record.id) })),
    upcoming: [
      ...pendingBadges.map((badge) => ({
        ...badge,
        kind: "badge" as const,
        context:
          badge.value === badge.max
            ? "Activities complete. Review and issuance required."
            : badge.max - badge.value + " required activities remaining. Review and issuance required.",
      })),
      ...milestones,
    ],
  };
}

function readState() {
  try {
    return restoreState(referenceStorage.local.getItem(storageKey));
  } catch {
    return initialState();
  }
}

function pathFromHash(hash: string) {
  return hash.slice(1) || "/";
}

function currentPath() {
  return pathFromHash(window.location.hash);
}

function navigate(path: string) {
  window.location.hash = path;
}

function LaunchDestinations({ items }: { items: readonly { label: string; path: string; detail: string }[] }) {
  return (
    <Panel title="Related launch workspaces" description="Continue planning in the existing product workspace.">
      <Stack gap="relaxed">
        {items.map((item) => (
          <Stack key={item.path} gap="compact">
            <Link href={"#" + item.path}>{item.label}</Link>
            <Typography as="p" tone="muted" variant="caption">
              {item.detail}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Panel>
  );
}

function ClassExperience({
  state,
  update,
  lessonId,
  tab = "overview",
  storageFailed,
  focused,
  onMessageInstructor,
  onGetHelp,
  virtualSession,
  workspace,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  /** Whose Class page this is; discussions take part as this workspace. */
  workspace: string;
  virtualSession?: { stage: ReactNode; tools: ReactNode };
  lessonId?: string;
  tab?: string;
  storageFailed: boolean;
  focused: boolean;
  onMessageInstructor: () => void;
  onGetHelp: () => void;
}) {
  const [initialLesson] = useState(
    () => pilotLessons.find((item) => !state.completed.includes(item.id))?.id ?? "intro",
  );
  const selected = lessonId ?? initialLesson;
  const lesson = pilotLessons.find((item) => item.id === selected) ?? pilotLessons[0]!;
  const draft = state.notes[lesson.id] ?? "";
  const done = state.completed.includes(lesson.id);
  const [recordingLesson, setRecordingLesson] = useState<string>();
  const [virtualTab, setVirtualTab] = useState("overview");
  const content = pilotLessonContent[lesson.id]!;
  const check = pilotKnowledgeChecks[lesson.id]!;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [reviewing, setReviewing] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState<Record<string, string>>({});
  const [activeCheckpoint, setActiveCheckpoint] = useState<{ lessonId: string; id: string }>();
  const [completedCheckpoints, setCompletedCheckpoints] = useState<readonly string[]>([]);
  const [submittedCheckpoints, setSubmittedCheckpoints] = useState<readonly string[]>([]);
  const [checkpointResponses, setCheckpointResponses] = useState<Record<string, QuestionResponseValue>>({});
  const checkpointId = "recording-check-" + lesson.id;
  const checkpointQuestionId = "recording-question-" + lesson.id;
  const checkpointResponse = checkpointResponses[checkpointQuestionId] ?? "";
  const checkpointSubmitted = submittedCheckpoints.includes(checkpointId);
  return (
    <LearnerClassPage
      focused={focused}
      state={{
        kind: "ready",
        title: pilotClass.title,
        description: pilotClass.description,
        imageSrc: exampleClassArtwork,
        coverImageSrc: exampleDigitalSkillsCover,
        instructors: [
          {
            ...instructorFor(state),
            photoSrc: examplePortrait,
            profileAllowed: true,
            profileHref: "#/people/teacher",
            messageAllowed: true,
          },
        ],
        headerMetadata: [{ label: "Sessions", value: String(pilotLessons.length) }],
        session: virtualSession
          ? { title: "Virtual class session", description: "Virtual class delivery" }
          : { title: lesson.title, detail: lesson.detail, description: content.introduction },
        delivery: virtualSession
          ? {
              kind: "live",
              session: {
                title: "Virtual class session",
                provider: { id: "classroom", label: "Becomuna" },
                state: { kind: "ready" },
              },
            }
          : {
              kind: "recorded",
              media: {
                title: lesson.title + " recording preview",
                state:
                  recordingLesson === lesson.id
                    ? exampleRecording
                    : {
                        kind: "idle",
                        description: "Sample media player. The original lesson recording is not available.",
                      },
                onActivate: () => setRecordingLesson(lesson.id),
                chapters: [
                  { id: "lesson-source", title: "Inspect the source", startTime: 0 },
                  { id: "lesson-evidence", title: "Compare the evidence", startTime: 1 },
                ],
                transcript: [
                  {
                    id: "lesson-source",
                    text: "Identify the publisher, evidence and publication date.",
                    startTime: 0,
                  },
                  {
                    id: "lesson-evidence",
                    text: "Compare independent sources before drawing a conclusion.",
                    startTime: 1,
                  },
                ],
              },
              knowledgeCheck: {
                checkpoints: [
                  {
                    id: checkpointId,
                    title: "Recording knowledge check",
                    seconds: 0.5,
                    timecodeOrigin: "manual",
                    presentation: "inline",
                    questions: [
                      {
                        id: checkpointQuestionId,
                        title: check.question,
                        required: true,
                        response: {
                          kind: "single-choice",
                          options: check.options.map((option, index) => ({ id: String(index), label: option })),
                        },
                        explanation: checkpointSubmitted ? (
                          <Typography as="p">{check.explanation}</Typography>
                        ) : undefined,
                      },
                    ],
                  },
                ],
                activeCheckpointId: activeCheckpoint?.lessonId === lesson.id ? activeCheckpoint.id : undefined,
                onActiveCheckpointChange: (id) => setActiveCheckpoint(id ? { lessonId: lesson.id, id } : undefined),
                completedCheckpointIds: completedCheckpoints,
                submittedCheckpointIds: submittedCheckpoints,
                responses: checkpointResponses,
                onResponseChange: (id, value) => setCheckpointResponses((current) => ({ ...current, [id]: value })),
                errors: checkpointResponse
                  ? {}
                  : { [checkpointQuestionId]: "Choose an answer before submitting the recording check." },
                onSubmitCheckpoint: (id) => {
                  setSubmittedCheckpoints((current) => [...new Set([...current, id])]);
                  setCompletedCheckpoints((current) => [...new Set([...current, id])]);
                },
              },
            },
        liveClassroom: virtualSession?.stage,
        sessionActions: !virtualSession && (
          <Button disabled={done} onClick={() => update(completeActivity(state, lesson.id))}>
            {done ? "Activity completed" : "Mark activity complete"}
          </Button>
        ),
        lessonTools: virtualSession ? (
          virtualSession.tools
        ) : (
          <Panel title="Class support">
            <Stack gap="compact">
              <Button variant="ghost" onClick={onMessageInstructor}>
                Contact your instructor
              </Button>
              <Link href={"#" + classPath(pilotClass.id, { lesson: lesson.id, tab: "calendar" })}>
                View class calendar
              </Link>
              <Link href={"#" + routes.virtualMeeting.path}>Join virtual meeting</Link>
              <Typography as="p" variant="caption" tone="muted">
                Virtual class delivery
              </Typography>
            </Stack>
          </Panel>
        ),
        activities: virtualSession
          ? []
          : pilotLessons.map((item) => ({
              ...item,
              href: "#" + classPath(pilotClass.id, { lesson: item.id, tab: "overview" }),
              state: state.completed.includes(item.id) ? "complete" : "available",
              openAllowed: true,
            })),
        selectedActivityId: selected,
        progress: { label: "Class progress", ...progress(state) },
        sessionTabId: "overview",
        selectedTab: virtualSession ? virtualTab : tab,
        tabs: [
          {
            id: "overview",
            label: "Overview",
            content: (
              <Stack>
                <Panel title="Learning objectives">
                  <Stack gap="compact">
                    {content.objectives.map((objective) => (
                      <Typography as="p" key={objective}>
                        {objective}
                      </Typography>
                    ))}
                  </Stack>
                </Panel>
                <Panel title="Guided practice">
                  <Typography as="p">{content.practice}</Typography>
                </Panel>
              </Stack>
            ),
          },
          {
            id: "transcript",
            label: "Transcript",
            content: (
              <Stack>
                <Panel title="Instructor reading">
                  <Stack>
                    <Typography as="p">{content.introduction}</Typography>
                    {content.objectives.map((objective) => (
                      <Typography key={objective} as="p">
                        {objective}.
                      </Typography>
                    ))}
                    <Typography as="p">{content.practice}</Typography>
                  </Stack>
                </Panel>
                <Notice>This original lesson reading is not a transcript of the sample video.</Notice>
              </Stack>
            ),
          },
          {
            id: "assignments",
            label: "Assignments",
            content: (
              <Panel title="Class assignments">
                <Stack>
                  {state.assignments
                    .filter((record) => record.state === "published")
                    .map((record) => (
                      <Stack key={record.id} gap="compact">
                        <Link href={"#" + classWorkPath(assignmentPath(record.id), lesson.id)} variant="entity">
                          {record.title}
                        </Link>
                        <Typography as="p" tone="muted" variant="caption">
                          {assignmentStatus(record)} · {record.max} points
                          {record.dueDate ? " · Due " + record.dueDate : ""}
                        </Typography>
                        {releasedGrade(record) && (
                          <Typography as="p">
                            Released result: {releasedGrade(record)?.points} / {record.max}
                          </Typography>
                        )}
                      </Stack>
                    ))}
                </Stack>
              </Panel>
            ),
          },
          {
            id: "assessments",
            label: "Assessments",
            content: (
              <Stack gap="relaxed">
                <Questionnaire
                  title="Practice knowledge check"
                  description="Self-check only. No grade or credit is awarded."
                  experience="knowledge-check"
                  delivery="single-page"
                  questions={[
                    {
                      id: "practice-" + lesson.id,
                      title: check.question,
                      required: true,
                      response: {
                        kind: "single-choice",
                        options: check.options.map((option, index) => ({ id: String(index), label: option })),
                      },
                    },
                  ]}
                  responses={{ ["practice-" + lesson.id]: answers[lesson.id] ?? "" }}
                  onResponseChange={(_, value) => {
                    setAnswers((prior) => ({ ...prior, [lesson.id]: typeof value === "string" ? value : "" }));
                    setReviewing((prior) => ({ ...prior, [lesson.id]: false }));
                    setChecked((prior) => ({ ...prior, [lesson.id]: "" }));
                  }}
                  errors={answers[lesson.id] ? {} : { ["practice-" + lesson.id]: "Choose an answer before checking." }}
                  review={!!reviewing[lesson.id]}
                  onReviewChange={(next) => {
                    setReviewing((prior) => ({ ...prior, [lesson.id]: next }));
                    if (!next) setChecked((prior) => ({ ...prior, [lesson.id]: "" }));
                  }}
                  submitted={!!checked[lesson.id] && Number(checked[lesson.id]) === check.correct}
                  reviewLabel="Review answer"
                  submitLabel="Check answer"
                  onSubmit={() => setChecked((prior) => ({ ...prior, [lesson.id]: answers[lesson.id] ?? "" }))}
                  actions={
                    checked[lesson.id] && Number(checked[lesson.id]) !== check.correct ? (
                      <Notice tone="info">Try again. {check.explanation}</Notice>
                    ) : undefined
                  }
                  completion={<Notice tone="success">Correct. {check.explanation}</Notice>}
                />
                <Panel title="Class assessments">
                  {state.assessment.stage === "open" && state.assessment.access ? (
                    <Stack gap="compact">
                      <Link href={"#" + classWorkPath(routes.assessmentAttempt.path, lesson.id)} variant="entity">
                        {assessmentTitle}
                      </Link>
                      <Typography as="p" tone="muted">
                        {state.assessment.released
                          ? "Released result: " + state.assessment.score + " / 5"
                          : state.assessment.attempt === "submitted"
                            ? "Submitted"
                            : state.assessment.attempt === "in_progress"
                              ? "In progress"
                              : "Available"}
                      </Typography>
                    </Stack>
                  ) : (
                    <Notice>No graded assessments are available to you yet.</Notice>
                  )}
                </Panel>
              </Stack>
            ),
          },
          {
            id: "discussions",
            label: "Discussions",
            content: (
              <ClassDiscussionThreads
                state={state}
                update={update}
                storageFailed={storageFailed}
                classId={pilotClass.id}
                workspace={workspace}
              />
            ),
          },
          {
            id: "resources",
            label: "Resources",
            content: (
              <Stack gap="relaxed">
                <LearnerResources state={state} lesson={lesson.id} />
                <InstitutionalCurriculum state={state} />
              </Stack>
            ),
          },
          {
            id: "calendar",
            label: "Calendar",
            content: <ContextCalendar state={state} persona="dashboard" scope="class" />,
          },
          {
            id: "notes",
            label: "My notes",
            content: (
              <Stack>
                <Panel title="Reflection prompt">
                  <Typography as="p">{content.practice}</Typography>
                </Panel>
                <Field label="Session notes">
                  <Textarea
                    value={draft}
                    onChange={(event) => update(saveNote(state, lesson.id, event.target.value))}
                  />
                </Field>
                <Typography as="p" variant="caption" tone="muted">
                  Notes save automatically on this device.
                </Typography>
                <Button variant="outline" onClick={() => update(saveNote(state, lesson.id, draft))}>
                  Save notes
                </Button>
                {storageFailed && (
                  <Notice tone="attention">Notes are in memory only. Retry saving before leaving.</Notice>
                )}
                {!storageFailed && state.notes[lesson.id] !== undefined && (
                  <Typography as="p" role="status">
                    Notes saved.
                  </Typography>
                )}
              </Stack>
            ),
          },
        ],
      }}
      onSelectActivity={(id) => navigate(classPath(pilotClass.id, { lesson: id, tab: "overview" }))}
      onTabChange={(id) =>
        virtualSession ? setVirtualTab(id) : navigate(classPath(pilotClass.id, { lesson: lesson.id, tab: id }))
      }
      onOpenInstructor={() => navigate("/people/teacher")}
      onMessageInstructor={onMessageInstructor}
      onGetHelp={onGetHelp}
    />
  );
}

function ReferenceApp({ onSignOut }: { onSignOut: () => void }) {
  const [path, setPath] = useState(currentPath);
  const [persona, setPersona] = useState<Persona>(() => {
    try {
      return (
        routePersona(resolveRoute(currentPath())) ?? readPersona(referenceStorage.session.getItem("brentwood-reference:persona"))
      );
    } catch {
      return "dashboard";
    }
  });
  const profileTrail = useRef<string[]>([]);
  /** Test-persona selection of a specific staff member in the instructor workspace; not an authorization grant. */
  const [actingStaff, setActingStaff] = useState<string | null>(() => {
    try {
      return referenceStorage.session.getItem("brentwood-reference:acting-staff");
    } catch {
      return null;
    }
  });
  /** A created learner signed in to the adult learner workspace; their own data is shown. */
  const [actingLearner, setActingLearner] = useState<string | null>(() => {
    try {
      return referenceStorage.session.getItem("brentwood-reference:acting-learner");
    } catch {
      return null;
    }
  });
  const [state, setState] = useState(readState);
  const [accountPreferences, setAccountPreferences] = useState(readAccountPreferences);
  const [accountStorageFailed, setAccountStorageFailed] = useState(false);
  const [accountDirty, setAccountDirty] = useState(false);
  const [returnPaths, setReturnPaths] = useState<Partial<Record<Persona, string>>>(() => {
    const initial = currentPath();
    const initialRoute = resolveRoute(initial);
    return initialRoute.kind !== "missing" && initialRoute.kind !== "assistant" && !initial.startsWith("/account")
      ? { [routePersona(initialRoute) ?? persona]: initial }
      : {};
  });
  const [pendingAccountAction, setPendingAccountAction] = useState<(() => void) | null>(null);
  const [epoch] = useState(0);
  const [guidancePanelTarget, setGuidancePanelTarget] = useState<HTMLDivElement | null>(null);
  const [storageFailed, setStorageFailed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchOrigin = useRef<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [focusMode, setFocusMode] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [instructorMessageOpen, setInstructorMessageOpen] = useState(false);
  const messageLauncher = useRef<HTMLElement | null>(null);
  const [askExpanded, setAskExpanded] = useState(false);
  const askLauncher = useRef<HTMLButtonElement>(null);
  const askScroll = useRef<number | null>(null);

  useEffect(() => {
    if (!storageFailed && !accountStorageFailed && !accountDirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [storageFailed, accountStorageFailed, accountDirty]);

  useEffect(() => {
    // Apply each hash change by the URL it carried. Reading location instead skips an
    // intermediate route (and its persona) when navigations arrive faster than React renders.
    const sync = (event: HashChangeEvent) => {
      const nextPath = pathFromHash(new URL(event.newURL).hash);
      if (accountDirty && nextPath !== path) {
        window.history.replaceState(null, "", "#" + path);
        setPendingAccountAction(() => () => navigate(nextPath));
        return;
      }
      const nextRoute = resolveRoute(nextPath);
      const nextPersona = routePersona(nextRoute);
      profileTrail.current = nextProfileTrail(profileTrail.current, path, nextPath);
      if (nextRoute.kind !== "missing" && nextRoute.kind !== "assistant" && !nextPath.startsWith("/account")) {
        setReturnPaths((previous) => ({ ...previous, [nextPersona ?? persona]: nextPath }));
      }
      if (nextPersona) setPersona(nextPersona);
      if (nextPath !== path) {
        setAskExpanded(false);
        askScroll.current = null;
        if (nextPersona && nextPersona !== persona) setAskOpen(false);
        if (nextRoute.kind === "assistant") setAskOpen(false);
        if (searchOrigin.current !== nextPath) setSearchOpen(false);
        const previousRoute = resolveRoute(path);
        const sameLearningClass =
          (previousRoute.kind === "class" || previousRoute.kind === "personalLearningClass") &&
          (nextRoute.kind === "class" || nextRoute.kind === "personalLearningClass") &&
          previousRoute.kind === nextRoute.kind &&
          previousRoute.classId === nextRoute.classId;
        if (!sameLearningClass) {
          setFocusMode(false);
          setInstructorMessageOpen(false);
        }
        if (nextPersona && nextPersona !== persona) setInstructorMessageOpen(false);
      }
      setPath(nextPath);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [accountDirty, path, persona]);

  function guardAccountAction(action: () => void) {
    if (accountDirty) setPendingAccountAction(() => action);
    else action();
  }

  function update(candidate: PilotState, reset = false) {
    const reconciled = reconcileLaunchReadiness(candidate);
    const next = reset
      ? reconciled
      : reconcileNotificationEvents(state, reconciled, accountPreferences, new Date().toISOString());
    setState(next);
    try {
      referenceStorage.local.setItem(storageKey, JSON.stringify(next));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }

  const route = resolveRoute(path);
  const launchSite =
    route.kind === "launch" && "siteId" in route && route.siteId && route.organizationId
      ? { siteId: route.siteId, organizationId: route.organizationId }
      : undefined;
  const result = progress(state);
  const sessions = launchSchedule(state.launch);
  const scheduleRange = sessions[0]!.label + " – " + sessions.at(-1)!.label;
  useEffect(() => {
    try {
      referenceStorage.session.setItem("brentwood-reference:persona", persona);
    } catch {
      // Persona continuity remains available in memory.
    }
  }, [persona]);
  useEffect(() => {
    try {
      if (actingLearner) referenceStorage.session.setItem("brentwood-reference:acting-learner", actingLearner);
      else referenceStorage.session.removeItem("brentwood-reference:acting-learner");
    } catch {
      // Acting identity remains available in memory.
    }
  }, [actingLearner]);
  useEffect(() => {
    try {
      if (actingStaff) referenceStorage.session.setItem("brentwood-reference:acting-staff", actingStaff);
      else referenceStorage.session.removeItem("brentwood-reference:acting-staff");
    } catch {
      // Acting identity remains available in memory.
    }
  }, [actingStaff]);
  const adminKinds = [
    "registrar",
    "siteHome",
    "organizations",
    "organization",
    "people",
    "site",
    "programs",
    "program",
    "deployments",
    "deployment",
    "classes",
    "classRecord",
    "enrollment",
    "registration",
  ] as const;
  const sharedKinds = [
    "assignments",
    "grades",
    "attendance",
    "records",
    "reportCards",
    "credentials",
    "familyRecords",
    "messages",
    "notifications",
    "calendar",
    "event",
  ] as const;
  const isAdmin = adminKinds.some((kind) => kind === route.kind);
  const isShared = sharedKinds.some((kind) => kind === route.kind);
  const isExtended = Object.hasOwn(extendedPages, route.kind);
  /**
   * A created staff member acting in their role's workspace. Their role, not the route, defines the workspace
   * on every route, and their authority comes from their own grants; access that is no longer active ends it.
   */
  const actingRecord = state.staffInvitations.find(
    (item) => item.id === actingStaff && item.status === "active" && !!staffRoleWorkspaces[item.role],
  );
  const actingWorkspace = actingRecord ? staffRoleWorkspaces[actingRecord.role] : undefined;
  const activeRole = actingWorkspace ?? routePersona(route) ?? persona;
  const actingInstructor = actingRecord?.role === "Instructor" ? actingRecord.id : null;
  const actingLeader = actingRecord?.role === "Site leader" ? actingRecord : undefined;
  const actingRegistrar = actingRecord?.role === "Registrar" ? actingRecord : undefined;
  const actingOrganization = actingRecord
    ? (findSite(state.institutions, actingRecord.site)?.organizationId ?? "")
    : "";
  /** Created staff who can act in a workspace: active Instructors, Site leaders and Registrars. */
  const workspaceStaff = state.staffInvitations.filter(
    (item) => !!staffRoleWorkspaces[item.role] && item.status === "active",
  );
  const authority = institutionAuthority(state.institutions, state.staffInvitations, {
    persona: activeRole,
    staffId: actingRecord?.id,
  });
  const learnerRecord =
    activeRole === "adult" && actingLearner && isLearnerRecordId(actingLearner)
      ? state.learnerAccounts.find((row) => row.id === actingLearner)
      : undefined;
  /**
   * Key for per-person data: the created learner or staff member when one is acting, otherwise the persona.
   * Created people never see the seeded persona's account settings, messages or notifications.
   */
  const dataKey: Workspace = learnerRecord
    ? (learnerRecord.id as LearnerRecordId)
    : actingRecord && actingWorkspace
      ? staffWorkspace(actingWorkspace, actingRecord.id)
      : activeRole;
  usePageArrival(path, true, activeRole);
  const systemAnnouncements = useDemoSystemAnnouncements(activeRole);
  const accountValues = accountPreferences[dataKey] ?? {};
  const paneSize = (value: string | undefined) => (value === "compact" || value === "wide" ? value : "standard");
  /** A created learner or staff member acting in a workspace: their own record, not the seeded persona's. */
  const actingPerson = learnerRecord ?? actingRecord;
  const identity = actingPerson
    ? {
        ...accountIdentity(activeRole, state, accountValues),
        name: accountValues.preferredName?.trim() || actingPerson.name,
        email: actingPerson.email,
        role: actingRecord && actingPerson === actingRecord ? actingRecord.role : "Learner",
        // Never the seeded persona's professional profile.
        professional: undefined,
        // Their own uploaded photo, or initials; never the seeded persona's portrait.
        photoSrc: /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(accountValues.photo ?? "")
          ? accountValues.photo
          : undefined,
      }
    : accountIdentity(activeRole, state, accountValues);
  function saveAccountValues(values: AccountValues) {
    const next = { ...accountPreferences, [dataKey]: values };
    setAccountPreferences(next);
    try {
      referenceStorage.local.setItem(accountStorageKey, JSON.stringify(next));
      setAccountStorageFailed(false);
    } catch {
      setAccountStorageFailed(true);
    }
  }
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        accountValues.theme === "Dark" || ((accountValues.theme ?? "System") === "System" && media.matches)
          ? "dark"
          : "light";
      document.documentElement.dataset.density = displayDensity(accountValues.density);
      document.documentElement.dataset.workspaceRail =
        accountValues.contextualPanel === "Stacked" ? "stacked" : "adaptive";
      document.documentElement.dataset.workspaceWidth =
        accountValues.workspaceWidth === "Full width"
          ? "full"
          : accountValues.workspaceWidth === "Centered"
            ? "centered"
            : "adaptive";
      if (accountValues.motion === "Prefer reduced motion") document.documentElement.dataset.motion = "reduce";
      else delete document.documentElement.dataset.motion;
    };
    apply();
    media.addEventListener("change", apply);
    return () => {
      media.removeEventListener("change", apply);
      delete document.documentElement.dataset.theme;
      delete document.documentElement.dataset.density;
      delete document.documentElement.dataset.workspaceWidth;
      delete document.documentElement.dataset.workspaceRail;
      delete document.documentElement.dataset.motion;
    };
  }, [
    accountValues.theme,
    accountValues.density,
    accountValues.workspaceWidth,
    accountValues.contextualPanel,
    accountValues.motion,
  ]);
  const inAccount = path === routes.account.path || path.startsWith(routes.account.path + "/");
  const [notificationClock, setNotificationClock] = useState(() => new Date().toISOString());
  useEffect(() => {
    const timer = setInterval(() => setNotificationClock(new Date().toISOString()), 60000);
    return () => clearInterval(timer);
  }, []);
  const demoOfferings = referenceOfferings(state);
  const notifications = notificationItems(dataKey, state, accountValues, notificationClock, demoOfferings);
  const navEntries =
    activeRole === "shcuExecutive"
      ? [routes.shcuExecutive]
      : activeRole === "dashboard"
        ? [
            routes.dashboard,
            routes.learning,
            routes.assignments,
            routes.grades,
            routes.attendance,
            routes.records,
            routes.reportCards,
            routes.credentials,
            routes.messages,
            routes.calendar,
            routes.connect,
            routes.groups,
            routes.conferences,
            routes.communityEvents,
            routes.surveyResponse,
            routes.studentCare,
            routes.discovery,
            routes.serviceDiscovery,
            ...state.practice.offerings
              .filter((item) => item.status === "published")
              .map((item) => ({
                ...routes.educatorRegistration,
                path: educatorClassPath(item.id, "registration"),
                label: item.title,
              })),
          ]
        : activeRole === "adult" || activeRole === "olderAdult"
          ? [routes[activeRole], routes.learning, routes.calendar]
          : activeRole === "family"
            ? [
                routes.family,
                routes.familyMembers,
                routes.familyRecords,
                { ...routes.reportCards, path: "/family/report-cards" },
                { ...routes.records, path: "/family/transcripts" },
                routes.guardianGroups,
                routes.guardianFieldTrips,
                routes.conferences,
                routes.calendar,
                routes.communityEvents,
              ]
            : activeRole === "registrar"
              ? [routes.registrar, routes.enrollment, routes.calendar]
              : activeRole === "siteHome"
                ? [
                    routes.siteHome,
                    routes.organizations,
                    routes.people,
                    routes.siteOpportunities,
                    routes.programs,
                    routes.deployments,
                    routes.classes,
                    { ...routes.enrollment, path: enrollmentPath("siteHome") },
                    ...(state.launch.opened ? [] : [routes.launch]),
                    routes.curriculum,
                    routes.campaigns,
                    routes.surveys,
                    routes.studentServices,
                    routes.catalog,
                    routes.curriculumMarketplace,
                    routes.siteLicensing,
                    routes.completion,
                    routes.fieldTrips,
                    routes.schoolYears,
                    routes.enrichment,
                    routes.safeguarding,
                    routes.events,
                    routes.calendar,
                    routes.services,
                    routes.procurement,
                    routes.billing,
                  ]
                : activeRole === "intelligence"
                  ? [
                      routes.intelligence,
                      routes.geography,
                      routes.funding,
                      routes.networkOpportunities,
                      routes.impact,
                      routes.reports,
                      routes.analysis,
                      routes.calendar,
                    ]
                  : activeRole === "teaching"
                    ? [
                        routes.teaching,
                        routes.myTeaching,
                        routes.teachingQueue,
                        routes.teacherAssignments,
                        routes.staffAttendance,
                        routes.scoring,
                        routes.calendar,
                        routes.messages,
                        routes.conferences,
                        routes.communityEvents,
                      ]
                    : activeRole === "practice"
                      ? [
                          routes.practice,
                          routes.practiceTeaching,
                          routes.practiceQueue,
                          routes.educatorCurriculum,
                          routes.publisherLicensing,
                          routes.offerings,

                          routes.educatorAgreements,
                          routes.educatorOpportunities,
                          routes.educatorServices,
                          routes.communityEvents,
                          routes.educatorEarnings,
                          routes.calendar,
                          routes.messages,
                        ]
                      : activeRole === "facilitation"
                        ? [routes.facilitation, routes.liveRoom, routes.calendar, routes.messages]
                        : [routes[activeRole], routes.calendar];
  // An acting staff member works only in their own teaching home and Classes.
  const primary = actingInstructor
    ? [{ ...routes.staffTeaching, path: staffTeachingPath(actingInstructor) }, routes.communityEvents]
    : actingLeader
      ? [
          { ...routes.organization, path: organizationPath(actingOrganization) },
          { ...routes.people, path: organizationPath(actingOrganization) + "/people" },
          { ...routes.curriculum, path: curriculumLibraryPath(actingOrganization) },
          routes.programs,
          routes.events,
          routes.organizations,
        ]
      : actingRegistrar
        ? [routes.programs]
        : primaryNavigation(activeRole);
  const destinations = [
    navEntries[0]!,
    routes.scopedReporting,
    ...navEntries.slice(1),
    ...(activeRole === "shcuExecutive" || navEntries.some((entry) => entry.path === routes.learning.path)
      ? []
      : [routes.learning]),
    ...primary
      .filter(
        (entry) =>
          !navEntries.some((candidate) => candidate.path === entry.path) &&
          entry.path !== routes.scopedReporting.path &&
          entry.path !== routes.learning.path,
      )
      .map((entry) => ({ ...routes[activeRole], ...entry })),
  ];
  const personalOfferings = personalReferenceOfferings(state);
  const enrolledPracticeClasses = state.practice.offerings.flatMap((offering) => {
    const pinned = practiceCurriculumVersion(offering, state.educatorCurriculum, state.educatorAuthoredCourses);
    return offering.status === "published" && offering.registered && pinned ? [{ offering, pinned }] : [];
  });
  const roleRecordGroups =
    activeRole === "dashboard"
      ? [
          {
            id: "class-records",
            label: "Classes and lessons",
            items: [
              { path: classPath(pilotClass.id), label: pilotClass.title, detail: pilotClass.description },
              ...enrolledPracticeClasses.flatMap(({ offering, pinned }) => [
                {
                  path: classPath(offering.id),
                  label: offering.title,
                  detail: "Teacher-authored curriculum · Version " + pinned.id,
                },
                ...pinned.items.map((activity, index) => ({
                  path: classPath(offering.id, { lesson: "activity-" + (index + 1), tab: "overview" }),
                  label: activity.title,
                  detail: offering.title,
                })),
              ]),
              ...demoOfferings
                .filter((offering) => Object.hasOwn(state.ecosystem, offering.id))
                .flatMap((offering) => [
                  {
                    path: classPath(offering.id),
                    label: offering.title,
                    detail: offering.organization + " · " + offering.description,
                  },
                  ...offering.lessons.map((lesson) => ({
                    path: classPath(offering.id, { lesson: demoLessonId(lesson), tab: "overview" }),
                    label: lesson,
                    detail: offering.title + " · " + offering.organization,
                  })),
                ]),
              ...pilotLessons.map((lesson) => ({
                path: classPath(pilotClass.id, { lesson: lesson.id, tab: "overview" }),
                label: lesson.title,
                detail: pilotClass.title + " · " + lesson.detail,
              })),
            ],
          },
          {
            id: "assignment-records",
            label: "Assignments",
            items: state.assignments
              .filter((record) => record.state === "published")
              .map((record) => ({
                path: assignmentPath(record.id),
                label: record.title,
                detail: pilotClass.title + " · " + record.max + " points",
                keywords: record.instructions,
              })),
          },
          {
            id: "resource-records",
            label: "Resources and notes",
            items: learnerResourceRecords(state),
          },
          {
            id: "people-records",
            label: "People",
            items: [{ path: "/people/teacher", label: instructorFor(state).name, detail: "Class instructor" }],
          },
          {
            id: "message-records",
            label: "Messages",
            items: conversationRecords(state, dataKey),
          },
        ]
      : activeRole === "teaching" || activeRole === "practice"
        ? teachingSearch(state, activeRole)
        : [];
  const recordGroups = [
    ...roleRecordGroups,
    ...additionalWorkspaceRecords(state, dataKey),
    {
      id: "public-community-records",
      label: "Community profiles",
      items: publicCommunitySearch(state.communityEvents),
    },
  ];
  const seenRecordDestinations = new Set<string>();
  for (const group of recordGroups) {
    group.items = group.items.filter((entry) => {
      const route = resolveRoute(entry.path);
      const target = routePersona(route);
      if (route.kind === "missing" || (target && target !== activeRole) || seenRecordDestinations.has(entry.path))
        return false;
      seenRecordDestinations.add(entry.path);
      return true;
    });
  }
  const recordDestinations = recordGroups.flatMap((group) => group.items);
  const searchable = [
    ...destinations.map((entry) => ({ path: entry.path, label: entry.label, detail: "Workspace page" })),
    ...recordDestinations,
  ];
  const destinationIds = new Set(searchable.map((entry) => entry.path));
  function storedPaths(value: string | undefined): string[] {
    try {
      const parsed: unknown = JSON.parse(value ?? "[]");
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
    } catch {
      return [];
    }
  }
  const recent = storedPaths(accountValues.recentDestinations).filter((id) => destinationIds.has(id));
  const currentDestination = searchable.find((entry) => entry.path === path);
  const recentEligible = destinationIds.has(path) && path !== homeFor(activeRole);
  useEffect(() => {
    if (!recentEligible) return;
    const values = accountPreferences[dataKey] ?? {};
    let previous: string[] = [];
    try {
      const parsed: unknown = JSON.parse(values.recentDestinations ?? "[]");
      if (Array.isArray(parsed)) previous = parsed.filter((id): id is string => typeof id === "string");
    } catch {
      // Ignore invalid local preferences.
    }
    if (previous[0] === path) return;
    const next = {
      ...accountPreferences,
      [dataKey]: {
        ...values,
        recentDestinations: JSON.stringify([path, ...previous.filter((id) => id !== path)].slice(0, 12)),
      },
    };
    // Persist after the current render; cancel superseded navigation or preference updates.
    const timer = window.setTimeout(() => {
      setAccountPreferences(next);
      try {
        referenceStorage.local.setItem(accountStorageKey, JSON.stringify(next));
        setAccountStorageFailed(false);
      } catch {
        setAccountStorageFailed(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [path, dataKey, recentEligible, accountPreferences]);
  const showSearch = () => {
    searchOrigin.current = currentPath();
    setSearchQuery("");
    setSearchOpen(true);
  };
  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        event.altKey ||
        event.shiftKey ||
        !(event.ctrlKey || event.metaKey) ||
        event.key.toLowerCase() !== "k" ||
        document.querySelector("dialog[open]")
      )
        return;
      event.preventDefault();
      showSearch();
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, []);
  const categories: readonly { label: string; paths: readonly string[] }[] = [
    {
      label: "Community & schedule",
      paths: [
        routes.calendar.path,
        routes.messages.path,
        routes.connect.path,
        routes.groups.path,
        routes.guardianGroups.path,
        routes.guardianFieldTrips.path,
        routes.conferences.path,
        routes.events.path,
        routes.communityEvents.path,
      ],
    },
    {
      label: "Records & progress",
      paths: [
        routes.grades.path,
        routes.attendance.path,
        routes.records.path,
        routes.reportCards.path,
        routes.credentials.path,
        routes.familyRecords.path,
        routes.staffAttendance.path,
        routes.scoring.path,
        routes.completion.path,
      ],
    },
    {
      label: "Learning & instruction",
      paths: [
        routes.learning.path,
        routes.myTeaching.path,
        routes.teachingQueue.path,
        routes.practiceTeaching.path,
        routes.practiceQueue.path,
        routes.teacherAssignments.path,
        routes.assignments.path,
        routes.classes.path,
        routes.programs.path,
        routes.deployments.path,
        routes.curriculum.path,
        routes.educatorCurriculum.path,
        routes.offerings.path,
        routes.liveRoom.path,
        routes.session.path,
        routes.display.path,
      ],
    },
    {
      label: "Marketplace & commerce",
      paths: [
        routes.discovery.path,
        routes.serviceDiscovery.path,
        routes.catalog.path,
        routes.curriculumMarketplace.path,
        routes.siteLicensing.path,
        routes.publisherLicensing.path,
        routes.billing.path,
        routes.procurement.path,
        routes.educatorEarnings.path,
        routes.educatorAgreements.path,
        routes.educatorServices.path,
      ],
    },
  ];
  const navCategory = (entry: (typeof destinations)[number]) =>
    entry === destinations[0] || entry === routes.scopedReporting
      ? "Overview"
      : (categories.find((category) => category.paths.includes(entry.path))?.label ?? "Workspace tools");
  const searchNavigationGroups = Array.from(new Set(destinations.map(navCategory))).map((label) => ({
    id: label,
    label,
    items: destinations.filter((entry) => navCategory(entry) === label),
  }));
  const navigationGroups = [{ id: "primary", label: "", items: primary }];
  const selectedPrimary = currentPrimaryPath(activeRole, path);
  const matchesSearch = (entry: { path?: string; label: string; detail?: string; keywords?: string }) => {
    const aliases = entry.path === routes.learning.path ? "my classes courses learning portfolio" : "";
    const haystack = [entry.label, entry.detail, entry.keywords, aliases].filter(Boolean).join(" ").toLocaleLowerCase();
    return searchQuery
      .trim()
      .toLocaleLowerCase()
      .split(/\s+/)
      .every((term) => haystack.includes(term));
  };
  const searchResult = (entry: { path: string; label: string; detail?: string }): WorkspaceSearchResult => {
    const route = resolveRoute(entry.path);
    const base = { id: entry.path, label: entry.label, detail: entry.detail };
    if (route.kind === "publicLearning") {
      const offering = publicLearningOffering(route.offeringId, demoOfferings);
      if (offering)
        return {
          ...base,
          detail: offering.organization + " · " + offering.delivery,
          identity: { kind: "class", imageSrc: offeringProfileBrand(offering).imageSrc },
        };
    }
    if (route.kind === "publicInstitution" || route.kind === "publicLearningSite") {
      return {
        ...base,
        identity: {
          kind: route.kind === "publicInstitution" ? "organization" : "site",
          imageSrc:
            route.kind === "publicInstitution"
              ? institutionAttribution(entry.label).imageSrc
              : siteAttribution(route.id, state.website)?.imageSrc,
        },
      };
    }
    if (route.kind === "publicFaculty") return { ...base, identity: { kind: "user", shape: "circle" } };
    if (route.kind === "publicProgram") return { ...base, identity: { kind: "program" } };
    if (route.kind === "publicEvent" || entry.path.startsWith("/community/events/"))
      return { ...base, identity: { kind: "calendar" } };
    if (entry.path.startsWith("/learning/credentials/")) return { ...base, identity: { kind: "evidence" } };
    if (entry.path.startsWith("/people/")) return { ...base, identity: { kind: "user", shape: "circle" } };
    return base;
  };
  const searchGroups: { id: string; label: string; items: WorkspaceSearchResult[] }[] = [
    {
      id: "recent",
      label: "Recent destinations",
      items: recent.flatMap((id) => searchable.filter((entry) => entry.path === id && matchesSearch(entry))),
    },
    ...searchNavigationGroups.map((group) => ({ ...group, items: group.items.filter(matchesSearch) })),
  ].map((group) => ({
    id: group.id,
    label: group.label,
    items: group.items.map((entry) =>
      searchResult({
        ...entry,
        detail: group.id === "recent" && "detail" in entry ? String(entry.detail) : group.label,
      }),
    ),
  }));
  searchGroups.push(
    ...recordGroups.map((group) => ({
      id: group.id,
      label: group.label,
      items: searchQuery.trim() ? group.items.filter(matchesSearch).map(searchResult) : [],
    })),
  );
  const workspaceCommands = [
    {
      id: "action:appearance",
      label: "Open appearance settings",
      run: () => navigate(accountSectionPath("appearance")),
    },
    {
      id: "action:notifications",
      label: "Open notification preferences",
      run: () => navigate(accountSectionPath("notifications")),
    },
    ...(activeRole === "dashboard" && route.kind === "class" && route.classId === pilotClass.id
      ? [
          ["overview", "Open Class overview"],
          ["assignments", "Open Class assignments"],
          ["assessments", "Open Class assessments"],
          ["discussions", "Open Class discussions"],
          ["resources", "Open session resources"],
          ["notes", "Open session notes"],
        ].map(([tab, label]) => ({
          id: "action:class-" + tab,
          label: label!,
          run: () =>
            navigate(
              classPath(pilotClass.id, {
                lesson:
                  route.lesson ?? pilotLessons.find((lesson) => !state.completed.includes(lesson.id))?.id ?? "intro",
                tab,
              }),
            ),
        }))
      : []),
    ...(!inAccount
      ? [
          {
            id: "action:focus",
            label: focusMode ? "Exit focus mode" : "Enter focus mode",
            run: () => setFocusMode(!focusMode),
          },
        ]
      : []),
  ];
  searchGroups.push({
    id: "commands",
    label: "Commands",
    items: workspaceCommands
      .filter((command) => command.label.toLowerCase().includes(searchQuery.trim().toLowerCase()))
      .map((command) => ({ id: command.id, label: command.label, detail: "Workspace action" })),
  });
  const isHome = path === homeFor(activeRole);
  const measures = scopeMeasures(dataKey, state);
  const greeting = homeGreeting(
    ["facilitation", "registrar", "siteHome", "intelligence", "platform"].includes(activeRole)
      ? undefined
      : activeRole === "shcuExecutive"
        ? "Bishop Macklin"
        : identity.name.split(" ")[0],
    accountValues,
    notificationClock,
  );
  const item = {
    id: pilotClass.id,
    href: "#" + classPath(pilotClass.id),
    title: pilotClass.title,
    description: pilotClass.description,
    imageSrc: exampleClassArtwork,
    coverImageSrc: exampleDigitalSkillsCover,
    next: pilotLessons.find((lesson) => !state.completed.includes(lesson.id))?.title,
    resumeHref:
      "#" +
      classPath(pilotClass.id, { lesson: pilotLessons.find((lesson) => !state.completed.includes(lesson.id))?.id }),
    instructors: [instructorFor(state).name],
    instructorProfiles: [{ name: instructorFor(state).name, photoSrc: examplePortrait, href: "#/people/teacher" }],
    delivery: pilotClass.delivery,
    openAllowed: true,
    progress: { ...result, description: result.value + " of " + result.max + " sessions completed" },
  };
  const ecosystemClasses = demoOfferings
    .filter((offering) => Object.hasOwn(state.ecosystem, offering.id))
    .map((offering) => {
      const completed = state.ecosystem[offering.id] ?? [];
      const next = offering.lessons.find((lesson) => !completed.includes(lesson));
      return {
        id: offering.id,
        href: "#" + classPath(offering.id),
        title: offering.title,
        description: offering.description,
        organization: offering.organization,
        organizationHref: publicInstitutionHref(offering.organization),
        organizationImageSrc: offeringProfileBrand(offering).institutionImageSrc,
        imageSrc: offeringProfileBrand(offering, state.website).imageSrc,
        coverImageSrc: offeringProfileBrand(offering, state.website).coverImageSrc,
        coverImageFit: offeringProfileBrand(offering, state.website).coverImageFit,
        participation: offering.id === "demo-secondary" ? "Academic learning" : "Noncredit learning",
        next,
        resumeHref: next ? "#" + classPath(offering.id, { lesson: demoLessonId(next) }) : undefined,
        instructors: publicOfferingRelationships(offering.id).faculty.map((person) => person.name),
        instructorProfiles: publicOfferingRelationships(offering.id).faculty.map((person) => ({
          name: person.name,
          href: publicFacultyHref(person.id),
        })),
        scheduledDate: offering.schedule ? learningScheduleLabel(offering) : undefined,
        openAllowed: true,
        progress: {
          value: completed.length,
          max: offering.lessons.length,
          description: completed.length + " of " + offering.lessons.length + " activities completed",
        },
        dates: "Schedule to be announced",
        delivery: offering.delivery,
        status:
          completed.length === offering.lessons.length
            ? { label: "Completed", tone: "success" as const }
            : { label: "In progress", tone: "info" as const },
      };
    });
  const practiceClasses = enrolledPracticeClasses.map(({ offering, pinned }) => {
    const completed = offering.completedActivityIds ?? [];
    const next = pinned.items.find((activity) => !completed.includes(activity.id));
    return {
      id: offering.id,
      href: "#" + classPath(offering.id),
      title: offering.title,
      description: "Teacher-authored curriculum · Version " + pinned.id,
      organization: siteLabel(state, offering.site),
      participation: "Noncredit learning",
      dates: "Starts " + offering.start,
      delivery: "Independent study",
      next: next?.title,
      resumeHref: next ? "#" + classPath(offering.id, { lesson: next.id }) : undefined,
      openAllowed: true,
      progress: {
        value: completed.length,
        max: pinned.items.length,
        description: completed.length + " of " + pinned.items.length + " activities completed",
      },
      status: next ? { label: "In progress", tone: "info" as const } : { label: "Completed", tone: "success" as const },
    };
  });
  const open = (id: string) => navigate(classPath(id));
  const canFocus = [
    "learning",
    "class",
    "virtualMeeting",
    "personalLearningClass",
    "staffClass",
    "curriculumDetail",
    "educatorCurriculumDetail",
  ].includes(route.kind);
  function restoreAskScroll() {
    const position = askScroll.current;
    askScroll.current = null;
    if (position !== null) requestAnimationFrame(() => window.scrollTo({ top: position, behavior: "instant" }));
  }
  function closeAsk(returnToWorkspace = true) {
    if (returnToWorkspace && route.kind === "assistant") {
      navigate(returnPaths[activeRole] ?? homeFor(activeRole));
    }
    setAskOpen(false);
    setAskExpanded(false);
    restoreAskScroll();
    requestAnimationFrame(() => askLauncher.current?.focus({ preventScroll: true }));
  }
  function closeInstructorMessage() {
    setInstructorMessageOpen(false);
    requestAnimationFrame(() => messageLauncher.current?.focus({ preventScroll: true }));
  }
  function openInstructorMessage() {
    messageLauncher.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setAskOpen(false);
    setAskExpanded(false);
    setInstructorMessageOpen(true);
    update({
      ...state,
      messageWorkspace: markWelcomeRead(state.messageWorkspace, "learner", state.replies.length + 1),
    });
  }
  function openClassHelp() {
    setInstructorMessageOpen(false);
    setAskExpanded(false);
    setAskOpen(true);
  }
  function expandAsk() {
    askScroll.current = window.scrollY;
    setAskExpanded(true);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" }));
  }
  function collapseAsk() {
    setAskExpanded(false);
    restoreAskScroll();
  }
  useEffect(() => {
    if (!askOpen && !instructorMessageOpen && route.kind !== "assistant") return;
    function dismiss(event: KeyboardEvent) {
      if (
        event.key !== "Escape" ||
        event.defaultPrevented ||
        event.isComposing ||
        searchOpen ||
        pendingAccountAction ||
        document.querySelector(
          'dialog[open], [role="dialog"][aria-modal="true"]:not([hidden]), [role="menu"]:popover-open',
        )
      )
        return;
      event.preventDefault();
      if (instructorMessageOpen) closeInstructorMessage();
      else closeAsk();
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  });
  const askProps = {
    persona: activeRole,
    curriculumOrganizationId: actingLeader ? actingOrganization : "community",
    state,
    values: accountValues,
    onSave: saveAccountValues,
    onUpdate: update,
    scope: measures,
    context: currentDestination?.label ?? route.kind,
    contextPath: path,
    onFind: showSearch,
    help: (onExit: () => void) => (
      <ReferenceGuidance
        key={activeRole + ":help"}
        persona={activeRole}
        suggest={false}
        path={path}
        panelTarget={null}
        pilot={state}
        level={accountValues.guidanceLevel}
        onLevelChange={(level) => saveAccountValues({ ...accountValues, guidanceLevel: level })}
        settingsHref={"#" + accountSectionPath("learning")}
        embedded
        onExit={onExit}
      />
    ),
    onOpenPreferences: () =>
      guardAccountAction(() => {
        closeAsk(false);
        navigate(accountSectionPath("ai"));
      }),
    destinations: searchable.filter((entry) => {
      const targetRole = routePersona(resolveRoute(entry.path));
      return targetRole === undefined || targetRole === activeRole;
    }),
    notifications,
  };
  const personalPlacements = state.personalLearning[dataKey] ?? {};
  const personalCredentials = visibleCredentialRecords(state, dataKey).map((credential) => ({
    ...credential,
    issuerImageSrc: credential.issuer ? institutionAttribution(credential.issuer).imageSrc : undefined,
  }));
  const credentialHref = (id: string) => "#" + learnerRecordPath("credentials", id, activeRole === "family");
  const achievementCollection = (
    <Panel title="Badges and certificates" description="Your issued learning achievements, across institutions.">
      <CredentialCollection records={personalCredentials} recordHref={credentialHref} />
    </Panel>
  );
  const personalPrograms = personalProgramProjection(dataKey, personalPlacements);
  const personalSkills = personalSkillEvidence(personalPlacements);
  const learningPreferences = state.participantIntelligence[dataKey];
  const institutionFollows = state.institutionFollows?.[dataKey] ?? [];
  const changeFollow = (id: string, action: "follow" | "unfollow" | "enable-announcements" | "disable-announcements") =>
    update({
      ...state,
      institutionFollows: updateInstitutionFollow(state.institutionFollows ?? {}, activeRole, id, action),
    });
  const discoveryPreferences = {
    ...learningPreferences,
    followedInstitutionIds: institutionFollows.map((item) => item.id),
  };
  const learningGoals = learningPreferences?.goals ?? [];
  const recommendations = personalLearningRecommendations(
    personalPlacements,
    learningGoals,
    discoveryPreferences,
    personalOfferings,
  );
  const personalizedRecommendations = recommendations.filter((offering) =>
    learningRecommendationReason(offering, personalPlacements, learningGoals, discoveryPreferences),
  );
  const savedLearning = state.savedLearning?.[dataKey] ?? [];
  const toggleSaved = (id: string) =>
    update({
      ...state,
      savedLearning: toggleSavedLearning(state.savedLearning ?? {}, activeRole, id, personalOfferings),
    });
  /** In-app recommendations are sent as this workspace to seeded learners or created learners. */
  const shareRecipients = [
    ...learningSharePeople,
    ...state.learnerAccounts.map((row) => ({ id: row.id, label: row.name })),
  ];
  const internalShare = {
    sender: dataKey,
    recipients: shareRecipients,
    onSend: (id: string, recipient: string) => {
      const previous = state.learningShares ?? [];
      const next = sendLearningShare(
        previous,
        dataKey,
        recipient,
        id,
        "learning-share-" + crypto.randomUUID(),
        new Date().toISOString(),
        personalOfferings,
      );
      if (next.length === previous.length) return false;
      update({ ...state, learningShares: next });
      return true;
    },
  };
  const discoveryProps = {
    registrationAllowed: ["adult", "olderAdult", "teaching", "dashboard"].includes(activeRole),
    placements: personalPlacements,
    saved: savedLearning,
    onToggle: toggleSaved,
    internal: internalShare,
    goals: learningGoals,
    preferences: discoveryPreferences,
  };
  const upcomingLearning = personalOfferings
    .filter((offering) => offering.schedule && offering.schedule.date >= "2026-12-06")
    .sort((a, b) => a.schedule!.date.localeCompare(b.schedule!.date));
  const personalClasses = personalOfferings
    .filter((offering) => Object.hasOwn(personalPlacements, offering.id))
    .map((offering) => {
      const completed = personalPlacements[offering.id] ?? [];
      const next = offering.lessons.find((lesson) => !completed.includes(lesson));
      return {
        id: offering.id,
        title: offering.title,
        href: "#" + personalLearningPath(offering.id),
        organization: offering.organization,
        organizationHref: publicInstitutionHref(offering.organization),
        organizationImageSrc: offeringProfileBrand(offering).institutionImageSrc,
        imageSrc: offeringProfileBrand(offering, state.website).imageSrc,
        coverImageSrc: offeringProfileBrand(offering, state.website).coverImageSrc,
        coverImageFit: offeringProfileBrand(offering, state.website).coverImageFit,
        participation: "Noncredit learning",
        description: offering.description,
        next,
        resumeHref: next
          ? "#" + personalLearningPath(offering.id) + "?" + new URLSearchParams({ lesson: demoLessonId(next) })
          : undefined,
        dates: offering.schedule ? learningScheduleLabel(offering) : "December 2026",
        delivery: offering.delivery,
        scheduledDate: offering.schedule ? learningScheduleLabel(offering) : undefined,
        instructors: publicOfferingRelationships(offering.id).faculty.map((person) => person.name),
        instructorProfiles: publicOfferingRelationships(offering.id).faculty.map((person) => ({
          name: person.name,
          href: publicFacultyHref(person.id),
        })),
        progress: {
          value: completed.length,
          max: offering.lessons.length,
          description: completed.length + " of " + offering.lessons.length + " activities completed",
        },
        status:
          completed.length === offering.lessons.length
            ? { label: "Completed", tone: "success" as const }
            : { label: "In progress", tone: "info" as const },
        openAllowed: true,
        relatedActions: (
          <LearningActions
            id={offering.id}
            offering={offering}
            saved={savedLearning.includes(offering.id)}
            onToggle={toggleSaved}
            internal={internalShare}
            iconOnly
            showDetails={false}
          />
        ),
      };
    });
  const personalResume = personalClasses.find((entry) => entry.openAllowed && entry.next);
  const revision = state.assignments.find((record) => assignmentStatus(record) === "Revision requested");
  const studentResume = [item, ...ecosystemClasses, ...practiceClasses].find(
    (entry) => entry.openAllowed && entry.next,
  );
  const studentHomeResume =
    revision && item.openAllowed
      ? {
          ...item,
          next: revision.title,
          activityLabel: "Assignment revision",
          activityMeta: revision.dueDate ? "Due " + revision.dueDate : undefined,
          resumeLabel: "Revise assignment",
          resumeHref: "#" + assignmentPath(revision.id),
          progress: undefined,
        }
      : studentResume;
  const agendaDate = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(notificationClock));
  const agendaAssignmentIds = new Set(
    learnerAgendaEntries(state, "dashboard", agendaDate).flatMap((entry) =>
      entry.assignmentId ? [entry.assignmentId] : [],
    ),
  );
  function updateClassroomProjection(classroom: PilotState["classroom"]) {
    const classroomLearner = restoreClassroomLearner(state.classroomLearner, classroom);
    update({
      ...state,
      classroom,
      classroomLearner,
      classroomEvidence: classroomLearner.pairedCode
        ? state.classroomEvidence
        : disconnectDevice(state.classroomEvidence),
    });
  }
  let page: ReactNode;
  /**
   * A created staff member works only in their role's workspace, within their grants. Shared communications,
   * calendar and account settings are always theirs; learner records check their own permission.
   *  - Site leader: organization administration (records, People, Launch Studio, faculty, curriculum, Programs).
   *  - Registrar: Program registration on the Programs page.
   *  - Instructor: their teaching home and the Program Classes they lead.
   * Community pilot workspaces belong to the seeded personas.
   */
  const sharedStaffRoutes = ["messages", "notifications", "calendar", "personalAccount"];
  /** Organizers (Instructors and Site leaders) run their own community events. */
  const eventRoutes = ["events", "communityEvents", "communityEvent"];
  const learnerRecordRoute = route.kind === "personRecord" && isLearnerRecordId(route.personId);
  const staffRouteAllowed =
    !actingRecord ||
    sharedStaffRoutes.includes(route.kind) ||
    learnerRecordRoute ||
    (actingLeader &&
      (["organizations", "organization", "people", "faculty", "programs", "curriculumDetail"].includes(route.kind) ||
        (route.kind === "site" && "recordId" in route && !!route.recordId && authority.managesSite(route.recordId)) ||
        (route.kind === "launch" && !!launchSite && authority.managesSite(launchSite.siteId)) ||
        (route.kind === "curriculum" && "organizationId" in route && !!route.organizationId) ||
        (route.kind === "catalog" &&
          route.setup &&
          "programId" in route &&
          state.programPlans.some((plan) => plan.id === route.programId && authority.manages(plan.organizationId))) ||
        (route.kind === "personRecord" &&
          state.staffInvitations.some((item) => item.id === route.personId && authority.managesSite(item.site))))) ||
    (actingRegistrar && route.kind === "programs") ||
    (!!(actingLeader || actingInstructor) && eventRoutes.includes(route.kind)) ||
    (actingInstructor &&
      ((route.kind === "staffTeaching" && route.staffId === actingInstructor) ||
        route.kind === "programClassTeaching"));
  const actingHome = actingLeader
    ? organizationPath(actingOrganization)
    : actingRegistrar
      ? routes.programs.path
      : actingInstructor
        ? staffTeachingPath(actingInstructor)
        : homeFor(activeRole);
  if (!staffRouteAllowed) {
    page = (
      <PageFrame width="dashboard">
        <PageHeader title="Not available" />
        <Notice tone="attention">
          {actingRecord!.name}&apos;s active role grants do not include this workspace.{" "}
          <Link href={"#" + actingHome}>Open your workspace</Link>
        </Notice>
      </PageFrame>
    );
  } else if (route.kind === "virtualMeeting") {
    const host = activeRole === "teaching";
    page =
      host || activeRole === "dashboard" ? (
        <VirtualMeeting
          key={activeRole + ":" + epoch}
          title={pilotClass.title}
          host={host}
          name={identity.name}
          classroomConnect={
            host ? (
              <FacilitatorSessionExample
                embedded
                projection={state.classroom}
                onProjectionChange={updateClassroomProjection}
                participation={
                  <ClassroomEvidencePanel
                    state={state.classroomEvidence}
                    update={(classroomEvidence) => update({ ...state, classroomEvidence })}
                  />
                }
              />
            ) : (
              <ClassroomConnectExperience embedded state={state} update={update} go={navigate} />
            )
          }
          onReturn={() => navigate(host ? staffClassPath(pilotClass.id, "instructor") : classPath(pilotClass.id))}
          renderClassroom={
            !host
              ? (stage, tools) => (
                  <ClassExperience
                    state={state}
                    update={update}
                    storageFailed={storageFailed}
                    focused={focusMode}
                    onMessageInstructor={openInstructorMessage}
                    workspace={dataKey}
                    onGetHelp={openClassHelp}
                    virtualSession={{ stage, tools }}
                  />
                )
              : undefined
          }
        />
      ) : (
        <NotFoundPage
          message="This meeting is available to the assigned learner and instructor."
          onReturn={() => navigate(homeFor(activeRole))}
        />
      );
  } else if (route.kind === "assistant") {
    page = (
      <ReferenceAsk
        key={activeRole + ":workspace:" + epoch}
        {...askProps}
        mode="workspace"
        onClose={() => closeAsk()}
      />
    );
  } else if (route.kind === "shcuExecutive") {
    page = <ShcuExecutiveHome state={state} />;
  } else if (route.kind === "scopedReporting") {
    page = (
      <ScopedReporting
        key={activeRole + ":" + path + ":" + epoch}
        persona={dataKey}
        state={state}
        asOf={notificationClock}
        organizationId={"organizationId" in route ? route.organizationId : undefined}
      />
    );
  } else if (route.kind === "personalAccount") {
    page = (
      <AccountExperience
        key={activeRole + route.section + epoch}
        section={route.section}
        persona={dataKey}
        state={state}
        values={accountValues}
        onSave={saveAccountValues}
        institutionRelationships={<InstitutionRelationships follows={institutionFollows} onChange={changeFollow} />}
        achievements={achievementCollection}
        onSaveLearningProfile={(profile) =>
          update({
            ...state,
            participantIntelligence: saveParticipantProfile(
              state.participantIntelligence,
              state.personalLearning,
              activeRole,
              profile,
            ),
          })
        }
        go={navigate}
        onSignOut={() => guardAccountAction(onSignOut)}
        onDirtyChange={setAccountDirty}
        returnPath={returnPaths[activeRole] ?? homeFor(activeRole)}
      />
    );
  } else if (route.kind === "dashboard") {
    page = (
      <LearnerDashboardPage
        classes={[item, ...ecosystemClasses, ...practiceClasses]}
        resume={studentHomeResume}
        overallProgress={{
          value:
            result.value +
            [...ecosystemClasses, ...practiceClasses].reduce((sum, entry) => sum + entry.progress.value, 0),
          max:
            result.max + [...ecosystemClasses, ...practiceClasses].reduce((sum, entry) => sum + entry.progress.max, 0),
        }}
        welcome={{
          title: "Welcome, " + identity.name.split(" ")[0] + ".",
          context: "Your learning day · December 2026",
        }}
        tasks={state.assignments
          .filter(
            (record) =>
              ["Assigned", "Revision requested"].includes(assignmentStatus(record)) &&
              !agendaAssignmentIds.has(record.id) &&
              !(record.id === revision?.id && item.openAllowed),
          )
          .sort(
            (a, b) =>
              Number(assignmentStatus(b) === "Revision requested") -
                Number(assignmentStatus(a) === "Revision requested") ||
              (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"),
          )
          .map((record) => ({
            id: record.id,
            title: record.title,
            description: pilotClass.title + (record.dueDate ? " · Due " + record.dueDate : ""),
            status: assignmentStatus(record),
            actionLabel: assignmentStatus(record) === "Revision requested" ? "Revise assignment" : "View assignment",
            actionAllowed: true,
          }))}
        onTaskOpen={(id) => navigate(assignmentPath(id))}
        tasksHref={"#" + routes.assignments.path}
        releasedGrades={[
          ...state.assignments.flatMap((record) => {
            const grade = releasedGrade(record);
            return grade
              ? [
                  {
                    id: record.id,
                    title: record.title,
                    description: pilotClass.title,
                    meta: grade.points + " / " + record.max,
                    href: "#" + routes.grades.path,
                  },
                ]
              : [];
          }),
          ...(state.assessment.released
            ? [
                {
                  id: "assessment-pilot",
                  title: assessmentTitle,
                  description: pilotClass.title,
                  meta: state.assessment.score + " / 5",
                  href: "#" + routes.grades.path,
                },
              ]
            : []),
        ]}
        community={[
          {
            id: "groups",
            title: "Study groups",
            description: "Learn with your community",
            href: "#" + routes.groups.path,
          },
          {
            id: "discover",
            title: "Discover learning",
            description: "Explore more opportunities",
            href: "#" + routes.discovery.path,
          },
        ]}
        discovery={
          <AdultLearningRail
            section="discovery"
            state={state}
            persona={dataKey}
            onToggle={toggleSaved}
            internal={internalShare}
          />
        }
        agenda={
          <AdultLearningRail
            section="schedule"
            state={state}
            persona={dataKey}
            onToggle={toggleSaved}
            asOfDate={agendaDate}
          />
        }
        contextRail={
          <>
            <DashboardPanel
              title="Recent announcements"
              action={<Link href={"#" + routes.notifications.path}>View all</Link>}
            >
              <DashboardPreviewList
                items={notifications
                  .filter((item) => item.status !== "dismissed" && !item.snoozedUntil)
                  // Announcements lead this panel; other notifications follow, newest first.
                  .sort(
                    (a, b) =>
                      Number(b.id.includes("announcement:")) - Number(a.id.includes("announcement:")) ||
                      b.occurredAt.localeCompare(a.occurredAt),
                  )
                  .slice(0, 3)
                  .map((item) => ({
                    id: item.id,
                    title: item.title,
                    description: item.body,
                    meta: item.status === "unread" ? "New" : "Read",
                    href: "#" + routes.notifications.path,
                  }))}
              />
            </DashboardPanel>
          </>
        }
        momentum={learnerMomentum({
          credentials: personalCredentials,
          credentialHref,
          classes: [item, ...ecosystemClasses, ...practiceClasses],
          attendance: meetings.map((meeting) => attendanceCells(state)["alex:" + meeting.id]),
          pendingBadges: credentialVersions(state.completion)
            .filter(
              (version, _, versions) =>
                version.kind === "digital_badge" &&
                version.state === "published" &&
                !versions.some(
                  (other) =>
                    other.definitionId === version.definitionId &&
                    other.state === "published" &&
                    other.revision > version.revision,
                ) &&
                !state.completion.awards.some((award) => award.definitionId === version.definitionId),
            )
            .map((version) => ({
              id: version.id,
              title: version.title,
              value: result.value,
              max: result.max,
              href: "#" + classPath(pilotClass.id),
            })),
        })}
        highlights={
          state.assignments.some((record) => ["Submitted", "Resubmitted"].includes(assignmentStatus(record))) ? (
            <DashboardPanel
              title="Awaiting feedback"
              action={<Link href={"#" + routes.assignments.path}>View assignments</Link>}
            >
              <DashboardPreviewList
                items={state.assignments
                  .filter((record) => ["Submitted", "Resubmitted"].includes(assignmentStatus(record)))
                  .map((record) => ({
                    id: record.id,
                    title: record.title,
                    description: pilotClass.title,
                    meta: assignmentStatus(record),
                    href: "#" + assignmentPath(record.id),
                  }))}
              />
            </DashboardPanel>
          ) : undefined
        }
        onOpen={open}
      />
    );
  } else if (route.kind === "publicInstitution" || route.kind === "publicLearningSite") {
    page = (
      <PublicInstitutionProfile
        key={route.kind + route.id}
        id={route.id}
        events={state.communityEvents}
        website={state.website}
        follows={institutionFollows}
        onFollowChange={changeFollow}
        kind={route.kind === "publicLearningSite" ? "site" : "institution"}
        onReturn={() => returnToVisitedPage(profileTrail.current.at(-1) ?? homeFor(activeRole))}
      />
    );
  } else if (route.kind === "publicFaculty" || route.kind === "publicProgram") {
    page = (
      <PublicCommunityRelatedProfile
        key={route.kind + route.id}
        id={route.id}
        kind={route.kind === "publicFaculty" ? "faculty" : "program"}
        onReturn={() => returnToVisitedPage(profileTrail.current.at(-1) ?? homeFor(activeRole))}
      />
    );
  } else if (route.kind === "publicLearning") {
    const offering = publicLearningOffering(route.offeringId, demoOfferings);
    // Personal learning belongs to persona learners and created learners; created staff act only in their role.
    const personal = ["adult", "olderAdult", "teaching"].includes(activeRole) && !isStaffWorkspace(dataKey);
    const registered = personal && Object.hasOwn(personalPlacements, route.offeringId);
    function registerPersonal(profile?: ParticipantProfile) {
      if (!offering) return;
      if (!registered) {
        const result = executeCommand(
          enrollmentOperations.registerDirect,
          personalPlacements,
          { offeringId: offering.id },
          { offerings: personalOfferings, registeredCount: (id) => programSeatsTaken(state, id) },
        );
        if (result.status !== "applied") return;
        const placements = result.state;
        const personalLearning = {
          ...state.personalLearning,
          [dataKey]: placements,
        };
        update({
          ...state,
          personalLearning,
          participantIntelligence: profile
            ? saveParticipantProfile(state.participantIntelligence, personalLearning, activeRole, profile)
            : state.participantIntelligence,
        });
      }
      navigate(personalLearningPath(offering.id));
    }
    page = offering ? (
      <PublicLearningDetails
        offering={offering}
        website={state.website}
        onReturn={() => returnToVisitedPage(profileTrail.current.at(-1) ?? homeFor(activeRole))}
        registered={registered}
        registrationUnavailable={
          (!personal && activeRole !== "dashboard") || (!registered && offering.registrationOpen === false)
        }
        actionLabel={
          offering.registrationOpen === false && !registered
            ? "Registration closed"
            : registered
              ? "Open my class"
              : personal
                ? "Confirm free registration"
                : "View registration"
        }
        onContinue={() => {
          if (personal) registerPersonal();
          else if (activeRole === "dashboard") navigate(demoRegistrationPath(offering.id));
        }}
        registrationAction={
          !personal && activeRole !== "dashboard" ? (
            <Notice>Registration is unavailable for this account.</Notice>
          ) : personal && !registered && offering.registrationOpen === false ? (
            <Notice>Registration is closed. Existing registrations are not affected.</Notice>
          ) : personal && !registered && classSeatOffers(state, offering.id).includes(dataKey) ? (
            <Stack>
              <Notice tone="success">
                A seat is held for you. Accept it to register, or decline it for the next learner.
              </Notice>
              <Inline>
                <Button onClick={() => update(acceptSeatOffer(state, offering.id, dataKey))}>Accept seat</Button>
                <Button variant="outline" onClick={() => update(declineSeatOffer(state, offering.id, dataKey))}>
                  Decline seat
                </Button>
              </Inline>
            </Stack>
          ) : personal && !registered && classFull(state, offering.id) ? (
            classWaitlist(state, offering.id).includes(dataKey) ? (
              <Stack>
                <Notice>
                  {"You are number " +
                    (classWaitlist(state, offering.id).indexOf(dataKey) + 1) +
                    " on the waitlist. When a seat opens, it is held for you to accept."}
                </Notice>
                <Button variant="outline" onClick={() => update(leaveClassWaitlist(state, offering.id, dataKey))}>
                  Leave waitlist
                </Button>
              </Stack>
            ) : (
              <Stack>
                <Notice tone="attention">This Class is full.</Notice>
                <Button onClick={() => update(joinClassWaitlist(state, offering.id, dataKey))}>Join waitlist</Button>
              </Stack>
            )
          ) : personal && !registered ? (
            <LearningPreferenceRegistration
              key={activeRole + offering.id}
              profile={learningPreferences}
              legacy={accountValues}
              onRegister={registerPersonal}
            />
          ) : undefined
        }
        actions={
          personal || activeRole === "dashboard" ? (
            <LearningActions
              id={offering.id}
              offering={offering}
              saved={savedLearning.includes(offering.id)}
              onToggle={toggleSaved}
              internal={internalShare}
              iconOnly
              outlined
              showDetails={false}
            />
          ) : undefined
        }
      />
    ) : (
      <NotFoundPage message="Public offering unavailable." onReturn={() => navigate(routes.learning.path)} />
    );
  } else if (route.kind === "personalLearningClass") {
    const offering = personalOfferings.find((entry) => entry.id === route.classId);
    page =
      offering && Object.hasOwn(personalPlacements, offering.id) ? (
        <DemoOfferingClass
          noteOwner={dataKey}
          materials={
            programClass(state, route.classId) ? (
              <ProgramClassCurriculum state={state} classId={route.classId} />
            ) : undefined
          }
          discussions={
            programClass(state, route.classId) ? (
              <ClassDiscussionThreads
                state={state}
                update={update}
                storageFailed={storageFailed}
                classId={route.classId}
                workspace={dataKey}
              />
            ) : undefined
          }
          key={activeRole + route.classId + epoch}
          focused={focusMode}
          id={route.classId}
          lessonId={route.lesson}
          enrollmentActions={
            // Completed Classes are final; only active enrollments can be withdrawn or transferred.
            offering.lessons.every((lesson) => personalPlacements[offering.id]?.includes(lesson)) ? undefined : (
              <PersonalEnrollmentChange
                offering={offering}
                placements={personalPlacements}
                offerings={personalOfferings}
                onWithdraw={() => {
                  const change = withdrawPersonalEnrollment(
                    personalPlacements,
                    state.personalEnrollmentHistory[dataKey] ?? [],
                    offering.id,
                  );
                  // A freed seat is offered to the first learner on the Class waitlist.
                  update(
                    offerWaitlistSeats(
                      {
                        ...state,
                        personalLearning: { ...state.personalLearning, [dataKey]: change.placements },
                        personalEnrollmentHistory: {
                          ...state.personalEnrollmentHistory,
                          [dataKey]: change.history,
                        },
                      },
                      offering.id,
                    ),
                  );
                  navigate(myLearningSectionPath("history"));
                }}
                onTransfer={(toOfferingId) => {
                  const change = transferPersonalEnrollment(
                    personalPlacements,
                    state.personalEnrollmentHistory[dataKey] ?? [],
                    offering.id,
                    toOfferingId,
                    personalOfferings,
                  );
                  if (!Object.hasOwn(change.placements, toOfferingId)) return;
                  update({
                    ...state,
                    personalLearning: { ...state.personalLearning, [dataKey]: change.placements },
                    personalEnrollmentHistory: { ...state.personalEnrollmentHistory, [dataKey]: change.history },
                  });
                  navigate(personalLearningPath(toOfferingId));
                }}
              />
            )
          }
          learningActions={
            <LearningActions
              id={offering.id}
              offering={offering}
              saved={savedLearning.includes(offering.id)}
              onToggle={toggleSaved}
              internal={internalShare}
              iconOnly
              outlined
              showDetails={false}
            />
          }
          nextLearning={
            <LearningDiscovery
              {...discoveryProps}
              title={
                offering.lessons.every((lesson) => personalPlacements[offering.id]?.includes(lesson))
                  ? "Continue your learning journey"
                  : "Related classes"
              }
              offerings={nextLearningAfterClass(offering.id, personalPlacements, learningGoals, discoveryPreferences)}
              empty="No additional related classes are available yet."
            />
          }
          state={{ ...state, ecosystem: personalPlacements }}
          update={(candidate) =>
            update({
              ...state,
              personalLearning: { ...state.personalLearning, [dataKey]: candidate.ecosystem },
              learnerNotes: candidate.learnerNotes,
            })
          }
          go={(destination) =>
            navigate(
              destination.startsWith("/learning/classes/")
                ? destination.replace("/learning/classes/", "/personal-learning/classes/")
                : routes.learning.path,
            )
          }
        />
      ) : (
        <NotFoundPage message="No personal enrollment in this class." onReturn={() => navigate(routes.learning.path)} />
      );
  } else if (route.kind === "adult" || route.kind === "olderAdult") {
    page = (
      <LearnerDashboardPage
        welcome={{ title: greeting.greeting, context: greeting.date }}
        classes={personalClasses.filter((entry) => entry.status.label !== "Completed")}
        resume={personalResume}
        momentum={learnerMomentum({ credentials: personalCredentials, credentialHref, classes: personalClasses })}
        discovery={
          <AdultLearningRail
            section="discovery"
            state={state}
            persona={dataKey}
            onToggle={toggleSaved}
            internal={internalShare}
          />
        }
        agenda={
          <AdultLearningRail
            section="schedule"
            state={state}
            persona={dataKey}
            onToggle={toggleSaved}
            asOfDate={agendaDate}
          />
        }
        onOpen={(id) => navigate(personalLearningPath(id))}
      />
    );
  } else if (route.kind === "learning" && activeRole !== "dashboard") {
    page = (
      <MyLearningPage
        key={activeRole}
        learnerName={identity.name}
        section={route.section ?? "overview"}
        onSectionChange={(section) => navigate(myLearningSectionPath(section))}
        classes={personalClasses}
        resume={personalResume}
        achievements={achievementCollection}
        onOpen={(id) => navigate(personalLearningPath(id))}
        overview={
          <Stack gap="relaxed">
            <LearningDiscovery {...discoveryProps} title="Upcoming classes" offerings={upcomingLearning} />
            <Link href={"#" + routes.calendar.path}>View learning opportunities on your calendar</Link>
            <Link href={"#" + accountSectionPath("learning")}>Edit my goals, interests and hobbies</Link>
            <LearningDiscovery
              {...discoveryProps}
              title="Recommended for you"
              offerings={personalizedRecommendations.slice(0, 3)}
              empty="Explore upcoming classes to discover something new."
            />
          </Stack>
        }
        sections={[
          { id: "achievements", label: "Achievements", content: achievementCollection },
          ...(["adult", "olderAdult", "teaching"].includes(activeRole)
            ? [
                {
                  id: "goals",
                  label: "Goals & feedback",
                  content: (
                    <ParticipantLearningProfile
                      key={activeRole}
                      profile={state.participantIntelligence[dataKey]}
                      placements={personalPlacements}
                      onSave={(profile) =>
                        update({
                          ...state,
                          participantIntelligence: saveParticipantProfile(
                            state.participantIntelligence,
                            state.personalLearning,
                            activeRole,
                            profile,
                          ),
                        })
                      }
                    />
                  ),
                },
              ]
            : []),
          {
            id: "programs",
            label: "Programs",
            content: (
              <Panel title="My programs">
                <Stack>
                  {personalPrograms.length === 0 && (
                    <Typography as="p" tone="muted">
                      No program memberships recorded.
                    </Typography>
                  )}
                  <Grid columns={2}>
                    {personalPrograms.map((program) => (
                      <EntityCard
                        key={program.id}
                        eyebrow="Learning pathway"
                        title={program.title}
                        leading={<Avatar name={program.title} shape="square" fallbackIcon="program" />}
                        meta={program.completed + " of " + program.classes.length + " required classes completed"}
                      >
                        <Stack>
                          <DashboardProgress
                            label={program.title + " progress"}
                            value={program.completed}
                            max={program.classes.length}
                          />
                          {program.classes.map((offering) => (
                            <Link
                              key={offering.id}
                              href={
                                "#" +
                                (Object.hasOwn(personalPlacements, offering.id)
                                  ? personalLearningPath(offering.id)
                                  : publicLearningPath(offering.id))
                              }
                            >
                              {offering.title}
                            </Link>
                          ))}
                        </Stack>
                      </EntityCard>
                    ))}
                  </Grid>
                </Stack>
              </Panel>
            ),
          },
          {
            id: "skills",
            label: "Skills",
            content: (
              <Panel title="Skills and learning evidence">
                <Stack>
                  {personalSkills.length === 0 && (
                    <Typography as="p" tone="muted">
                      No mapped learning evidence yet.
                    </Typography>
                  )}
                  {personalSkills.map((skill) => (
                    <PageSection title={skill.skill} key={skill.skill} headingLevel="h3">
                      <Link href={"#" + personalLearningPath(skill.classId)}>View supporting class</Link>
                    </PageSection>
                  ))}
                  <Typography as="p" tone="muted">
                    Completed activities provide learning evidence, not independent competency certification.
                  </Typography>
                </Stack>
              </Panel>
            ),
          },
          {
            id: "portfolio",
            label: "Portfolio",
            content: (
              <Panel title="Learning portfolio">
                <Stack>
                  <Typography as="p" tone="muted">
                    Private collection of completed learning evidence. Public sharing is not enabled.
                  </Typography>
                  {personalSkills.map((skill) => (
                    <PageSection title={skill.skill} key={skill.skill} headingLevel="h3">
                      <Typography as="p">{skill.lessons.join(" · ")}</Typography>
                      <Link href={"#" + personalLearningPath(skill.classId)}>Open source evidence</Link>
                    </PageSection>
                  ))}
                  {!personalSkills.length && <Typography as="p">No portfolio evidence recorded.</Typography>}
                </Stack>
              </Panel>
            ),
          },
          {
            id: "history",
            label: "History",
            content: (
              <Panel title="Learning record">
                <Stack>
                  <Typography as="p" tone="muted">
                    Records grouped by class. Individual activity completion dates are unavailable.
                  </Typography>
                  {personalClasses.map((entry) => (
                    <Stack key={entry.id}>
                      <Link href={"#" + personalLearningPath(entry.id)}>{entry.title}</Link>
                      <Typography as="p">
                        <RecordAttribution {...institutionAttribution(entry.organization)} /> · {entry.status.label} ·{" "}
                        {entry.progress.value} of {entry.progress.max} activities
                      </Typography>
                    </Stack>
                  ))}
                  {(state.personalEnrollmentHistory[dataKey] ?? []).map((change, index) => {
                    const left = personalOfferings.find((item) => item.id === change.offeringId);
                    const to = personalOfferings.find((item) => item.id === change.toOfferingId);
                    return (
                      <Stack key={change.offeringId + ":" + index}>
                        <Typography as="p">{left?.title ?? change.offeringId}</Typography>
                        <Typography as="p">
                          {change.kind === "withdrawn"
                            ? "Withdrawn"
                            : "Transferred to " + (to?.title ?? "another class")}{" "}
                          · {change.completed.length} of {left?.lessons.length ?? change.completed.length} activities
                          completed before the change
                        </Typography>
                      </Stack>
                    );
                  })}
                </Stack>
              </Panel>
            ),
          },
          {
            id: "discover",
            label: "Explore",
            content: (
              <Stack gap="relaxed">
                <LearningCollections {...discoveryProps} profile={learningPreferences} />
                <LearningDiscovery
                  {...discoveryProps}
                  offerings={[
                    ...recommendations,
                    ...personalOfferings.filter((offering) => Object.hasOwn(personalPlacements, offering.id)),
                  ]}
                  searchable
                />
                {["adult", "olderAdult", "teaching"].includes(activeRole) && (
                  <CommunityDiscovery
                    events={state.communityEvents}
                    persona={dataKey}
                    profile={learningPreferences}
                    date="2026-12-06"
                  />
                )}
              </Stack>
            ),
          },
          {
            id: "shared-with-me",
            label: "Shared with me",
            content: (
              <LearningDiscovery
                {...discoveryProps}
                title="Classes recommended by other learners"
                offerings={personalOfferings.filter((offering) =>
                  receivedLearningShares(state.learningShares ?? [], dataKey).some(
                    (share) => share.offeringId === offering.id,
                  ),
                )}
                empty="Recommendations from other learners will appear here."
              />
            ),
          },
          {
            id: "saved",
            label: "Saved",
            content: (
              <LearningDiscovery
                {...discoveryProps}
                title="Saved for later"
                offerings={personalOfferings.filter((item) => savedLearning.includes(item.id))}
                empty="Save a class to return to it later."
              />
            ),
          },
        ]}
      />
    );
  } else if (route.kind === "learning") {
    page = (
      <MyLearningPage
        learnerName={identity.name}
        resume={studentResume}
        achievements={
          <Stack gap="relaxed">
            {achievementCollection}
            <Panel title="Academic records">
              <Inline>
                <Link href={"#" + routes.records.path}>Open transcripts</Link>
                <Link href={"#" + routes.reportCards.path}>Open report cards</Link>
              </Inline>
            </Panel>
          </Stack>
        }
        relatedNavigation={
          <Inline>
            <Link href={"#" + routes.activity.path}>Learning activity</Link>
            <Link href={"#" + routes.discovery.path}>Discover learning</Link>
            <Link href={"#" + onboardingPaths.student}>Student onboarding</Link>
          </Inline>
        }
        classes={[
          {
            ...item,
            organization: "Community Learning Network",
            participation: "Noncredit learning",
            dates: scheduleRange,
            delivery: pilotClass.delivery,
            status:
              result.value === result.max
                ? { label: "Completed", tone: "success" }
                : { label: "In progress", tone: "info" },
          },
          ...ecosystemClasses,
          ...practiceClasses,
        ]}
        onOpen={open}
      />
    );
  } else if (
    route.kind === "class" &&
    route.classId === pilotClass.id &&
    (!route.lesson || pilotLessons.some((lesson) => lesson.id === route.lesson))
  ) {
    page = (
      <ClassExperience
        key={epoch}
        state={state}
        update={update}
        lessonId={route.lesson}
        tab={route.tab}
        storageFailed={storageFailed}
        focused={focusMode}
        onMessageInstructor={openInstructorMessage}
        workspace={dataKey}
        onGetHelp={openClassHelp}
      />
    );
  } else if (route.kind === "class" && demoOfferings.some((offering) => offering.id === route.classId)) {
    page = (
      <DemoOfferingClass
        noteOwner={dataKey}
        key={route.classId + epoch}
        focused={focusMode}
        id={route.classId}
        lessonId={route.lesson}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "class" && state.practice.offerings.some((offering) => offering.id === route.classId)) {
    page = (
      <EducatorLearnerClass
        key={route.classId + epoch}
        focused={focusMode}
        id={route.classId}
        lessonId={route.lesson}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "demoRegistration") {
    page = (
      <DemoOfferingRegistration
        id={route.offeringId}
        guardian={route.guardian}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "family" || route.kind === "familyMembers") {
    const evidence = familyStudentEvidence(state);
    const calendar = projectCalendar(state, "family").filter(
      (entry) => entry.date >= "2026-12-06" && entry.scopes?.includes("family") && !entry.cancelled,
    );
    const timeline = (entries: typeof calendar) =>
      entries.slice(0, 4).map((entry) => ({ ...entry, timeLabel: entry.date + " · " + entry.timeLabel }));
    const familyLearners = evidence.map((student) => ({
      id: student.id,
      name: student.name,
      detail: student.detail,
      classes: 1,
      progress: student.progress,
      currentLearning: pilotClass.title,
      attendance: student.attendance.attended + " of " + student.attendance.recorded,
      upcoming: timeline(
        student.id === "alex" ? calendar : calendar.filter((entry) => entry.record?.kind === "session"),
      ),
      href: "#" + routes.familyMembers.path + "?learner=" + student.id,
      update: student.progress ? undefined : "Individual lesson completion has not been published.",
    }));
    const selected = route.kind === "familyMembers" ? route.learnerId : undefined;
    const selectedLearner = familyLearners.find((student) => student.id === selected);
    const selectedEvidence = evidence.find((student) => student.id === selected);
    const totals = evidence.reduce(
      (sum, student) => ({
        attended: sum.attended + student.attendance.attended,
        recorded: sum.recorded + student.attendance.recorded,
      }),
      { attended: 0, recorded: 0 },
    );
    const familyLearner = {
      name: "Your family",
      classes: familyLearners.length,
      attendance: totals.attended + " of " + totals.recorded,
      upcoming: timeline(calendar),
    };
    const authorized = selected === undefined || !!selectedLearner;
    page = !authorized ? (
      <NotFoundPage
        message="This student is not available in your family workspace."
        onReturn={() => navigate(routes.familyMembers.path)}
      />
    ) : (
      <GuardianDashboardPage
        welcome={
          route.kind === "family"
            ? {
                title: "Welcome, " + identity.name.split(" ")[0] + ".",
                context: "Family workspace · December 2026",
              }
            : undefined
        }
        heading={route.kind === "familyMembers" && !selected ? "My Family" : undefined}
        profile={!!selected}
        learners={selected ? undefined : familyLearners}
        directory={route.kind === "familyMembers" && !selected}
        navigation={
          selected ? (
            <BackNavigation label="Back to My Family" onBack={() => navigate(routes.familyMembers.path)} />
          ) : undefined
        }
        onViewDetails={undefined}
        related={
          selectedEvidence ? (
            <Stack gap="relaxed">
              <DashboardPanel title="Released assignment results">
                <Stack gap="compact">
                  {selectedEvidence.results.map((record) => (
                    <EntityCard
                      key={record.id}
                      size="sm"
                      title={record.title}
                      subtitle={record.points + " / " + record.max + " points"}
                    >
                      {record.feedback || "No written feedback released."}
                    </EntityCard>
                  ))}
                  {selectedEvidence.results.length === 0 && <Notice>No assignment results have been released.</Notice>}
                </Stack>
              </DashboardPanel>
              {selected === "alex" ? (
                <DashboardPanel title="Student records">
                  <DashboardPreviewList
                    items={[
                      { id: "attendance", title: "Attendance", href: "#" + routes.familyRecords.path },
                      { id: "report-cards", title: "Report cards", href: "#/family/report-cards" },
                      { id: "transcripts", title: "Transcripts", href: "#/family/transcripts" },
                      { id: "credentials", title: "Credentials", href: "#" + routes.credentials.path },
                    ]}
                  />
                </DashboardPanel>
              ) : (
                <DashboardPanel title="Attendance records">
                  <Stack gap="compact">
                    {selectedEvidence.daily.map((record) => (
                      <Typography as="p" key={record.id}>
                        {dailyDate(record.date)} · {dailyLabel(record.state)}
                      </Typography>
                    ))}
                    {selectedEvidence.daily.length === 0 && <Notice>No official daily attendance recorded.</Notice>}
                  </Stack>
                </DashboardPanel>
              )}
            </Stack>
          ) : undefined
        }
        metricsAction={!selected && <Link href={"#" + routes.scopedReporting.path}>View reporting</Link>}
        tasks={
          selected && selected !== "alex" ? undefined : (
            <Stack gap="relaxed">
              <DashboardPanel title="Enrollment applications">
                <DashboardPreviewList
                  items={[
                    {
                      id: "after-school",
                      title: "After-School Learning",
                      description: "Alex Morgan · " + guardianRegistrationStatus(state),
                      href: "#/family/registration/demo-after-school",
                    },
                  ]}
                />
              </DashboardPanel>
              <DashboardPanel title="Supporting your learner">
                <DashboardPreviewList
                  items={[
                    {
                      id: "attendance",
                      title: "Attendance",
                      description: "Review attendance or report an absence",
                      href: "#" + routes.familyRecords.path,
                    },
                    {
                      id: "onboarding",
                      title: "Family onboarding",
                      description: "Prepare application and participation requirements",
                      href: "#" + onboardingPaths.family,
                    },
                    {
                      id: "records",
                      title: "Report cards",
                      description: "Review released academic results",
                      href: "#/family/report-cards",
                    },
                    {
                      id: "transcripts",
                      title: "Transcripts",
                      description: "View issued records",
                      href: "#/family/transcripts",
                    },
                    {
                      id: "groups",
                      title: "Study groups",
                      description: "Manage participation permissions",
                      href: "#" + routes.guardianGroups.path,
                    },
                    {
                      id: "field-trips",
                      title: "Field trips",
                      description: "Sign or decline trip permissions",
                      href: "#" + routes.guardianFieldTrips.path,
                    },
                    {
                      id: "conferences",
                      title: "Teacher conferences",
                      description: "Meet with educators",
                      href: "#" + routes.conferences.path,
                    },
                  ]}
                />
              </DashboardPanel>
            </Stack>
          )
        }
        state={{
          kind: "ready",
          learner: selectedLearner ?? familyLearner,
        }}
      />
    );
  } else if (route.kind === "academicScoring" || route.kind === "academicIssuance") {
    page = (
      <AcademicRecordExperience
        key={route.kind + epoch}
        mode={route.kind === "academicScoring" ? "teacher" : "registrar"}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "teachingWorkspace") {
    page = <TeachingWorkspace key={path + epoch} state={state} teachingRole={route.role} queue={route.queue} />;
  } else if (route.kind === "programClassTeaching") {
    page = (
      <ProgramClassTeaching
        key={route.programId + epoch}
        state={state}
        update={update}
        classId={route.programId}
        actorId={actingInstructor ?? "teacher"}
        storageFailed={storageFailed}
      />
    );
  } else if (route.kind === "staffTeaching") {
    page =
      actingInstructor === route.staffId ? (
        <StaffTeachingHome key={epoch} state={state} staffId={route.staffId} />
      ) : (
        <PageFrame width="dashboard">
          <PageHeader title="Teaching" />
          <Notice tone="attention">Switch to this staff member's workspace to view their teaching.</Notice>
        </PageFrame>
      );
  } else if (route.kind === "staffClass" && route.classId === "demo-secondary" && route.mode === "instructor") {
    page = <SecondaryTeachingClass key={epoch} state={state} go={navigate} />;
  } else if (route.kind === "teaching" || route.kind === "facilitation") {
    const mode = route.kind === "teaching" ? "instructor" : "facilitator";
    page = (
      <StaffHome state={state} mode={mode} open={() => navigate(staffClassPath(pilotClass.id, mode))} go={navigate} />
    );
  } else if (route.kind === "staffClass" && route.classId === pilotClass.id) {
    page = (
      <StaffClass
        key={path + epoch}
        mode={route.mode}
        initialTab={route.tab}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (
    route.kind === "educatorServices" ||
    route.kind === "serviceDiscovery" ||
    route.kind === "serviceEngagement"
  ) {
    page = (
      <ProfessionalPractice
        key={path + epoch}
        provider={route.kind === "educatorServices" || (route.kind === "serviceEngagement" && route.provider)}
        id={route.kind === "serviceEngagement" ? route.engagementId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "educatorDelivery") {
    page = (
      <EducatorDelivery
        key={route.offeringId + epoch}
        id={route.offeringId}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "educatorRegistration") {
    page = <EducatorRegistration id={route.offeringId} state={state} update={update} go={navigate} />;
  } else if (route.kind === "educatorCurriculum" || route.kind === "educatorCurriculumDetail") {
    page = (
      <CurriculumExperience
        paneSize={paneSize(accountValues.editorPaneSize)}
        onPaneSizeChange={(size) => saveAccountValues({ ...accountValues, editorPaneSize: size })}
        key={route.kind + epoch}
        educator
        id={route.kind === "educatorCurriculumDetail" ? route.courseId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (
    route.kind === "networkOpportunities" ||
    route.kind === "siteOpportunities" ||
    route.kind === "educatorOpportunities" ||
    route.kind === "opportunityDetail"
  ) {
    page = (
      <OpportunityExperience
        key={path + epoch}
        kind={route.kind}
        id={route.kind === "opportunityDetail" ? route.opportunityId : undefined}
        initialSite={route.kind === "opportunityDetail" ? route.siteId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "curriculumPurchase") {
    page = (
      <CurriculumPurchase
        key={path + epoch}
        id={route.listingId}
        site={route.siteId}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (
    route.kind === "curriculumMarketplace" ||
    route.kind === "curriculumListing" ||
    route.kind === "publisherLicensing" ||
    route.kind === "siteLicensing"
  ) {
    page = (
      <LicensingExperience
        key={path + epoch}
        kind={route.kind}
        id={route.kind === "curriculumListing" ? route.listingId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (
    route.kind === "educatorAgreements" ||
    route.kind === "siteAgreements" ||
    route.kind === "educatorEarnings"
  ) {
    page = <EducatorCommerce key={route.kind + epoch} kind={route.kind} state={state} update={update} go={navigate} />;
  } else if (
    route.kind === "practice" ||
    route.kind === "affiliations" ||
    route.kind === "offerings" ||
    route.kind === "faculty" ||
    route.kind === "facultyReview" ||
    route.kind === "entrepreneurClass"
  ) {
    page = (
      <EducatorExperience
        key={path + epoch}
        kind={route.kind}
        id={route.kind === "entrepreneurClass" ? route.offeringId : undefined}
        managesSite={authority.managesSite}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "personRecord" && state.learnerAccounts.some((row) => row.id === route.personId)) {
    // A learner record created in the application: its own Classes and certificates.
    page = (
      <LearnerRecord
        key={route.personId + epoch}
        state={state}
        update={update}
        account={state.learnerAccounts.find((row) => row.id === route.personId)!}
        // Staff of the learner's sites: those who register there correct the record; instructors view it.
        permitted={{
          view: learnerRecordSites(state, route.personId).some(
            (site) => authority.can(site, "register") || authority.can(site, "instruct"),
          ),
          edit: learnerRecordSites(state, route.personId).some((site) => authority.can(site, "register")),
        }}
        homeHref={"#" + homeFor(activeRole)}
      />
    );
  } else if (
    route.kind === "personRecord" &&
    !(
      (activeRole === "siteHome" || activeRole === "registrar") &&
      (route.personId === "teacher" ||
        (route.personId === "independent-educator" && affiliationAt(state.practice, "center") === "active"))
    )
  ) {
    const learner = enrolledPeople(state).find((person) => person.id === route.personId);
    const invited = invitedStaffProjection(state).find((person) => person.id === route.personId);
    const staff = launchTeamProjection(state).find((person) => person.id === route.personId) ?? invited;
    const administrator = activeRole === "siteHome" || activeRole === "registrar";
    const permitted =
      administrator || (Boolean(learner) && (activeRole === "teaching" || activeRole === "facilitation"));
    const fromRoster = activeRole === "siteHome" && "from" in route && route.from === "class-roster";
    const relatedClass = administrator
      ? recordTabPath(routes.classRecord.path, "roster")
      : staffClassPath(pilotClass.id, activeRole === "facilitation" ? "facilitator" : "instructor");
    page = (
      <PersonProfilePage
        breadcrumbs={
          <Link
            href={
              "#" +
              (activeRole === "registrar"
                ? routes.enrollment.path
                : fromRoster
                  ? relatedClass
                  : administrator
                    ? routes.people.path
                    : permitted
                      ? relatedClass
                      : homeFor(activeRole))
            }
          >
            {activeRole === "registrar"
              ? "Enrollment"
              : fromRoster
                ? "Class roster"
                : administrator
                  ? "People"
                  : permitted
                    ? "Class"
                    : "Workspace home"}
          </Link>
        }
        state={
          permitted && (learner || staff)
            ? {
                kind: "ready",
                profile: {
                  name: learner?.label ?? staff?.name ?? "",
                  subtitle: learner ? "Learner" : (staff?.role ?? ""),
                  headerMetadata: [
                    {
                      label: "Learning site",
                      value: invited ? siteLabel(state, invited.site) : siteProjection(state).site,
                    },
                    ...(invited ? [{ label: "Access", value: invited.status.label }] : []),
                    ...(learner?.detail ? [{ label: "Learning context", value: learner.detail }] : []),
                  ],
                  biography: staff?.responsibility,
                  portfolio: learner
                    ? [
                        {
                          id: pilotClass.id,
                          title: pilotClass.title,
                          detail: pilotClass.delivery,
                          description: pilotClass.description,
                          imageSrc: exampleClassArtwork,
                          facts: [{ label: "Sessions", value: String(pilotLessons.length) }],
                          href: activeRole === "registrar" ? undefined : "#" + relatedClass,
                          openAllowed: activeRole !== "registrar",
                        },
                      ]
                    : undefined,
                  facts: [
                    {
                      label: "Site",
                      value:
                        activeRole === "siteHome" ? (
                          <Link variant="entity" href={"#" + siteRecordPath(state, invited?.site ?? "center")}>
                            {siteLabel(state, invited?.site ?? "center")}
                          </Link>
                        ) : (
                          siteLabel(state, invited?.site ?? "center")
                        ),
                    },
                    ...(learner
                      ? [
                          {
                            label: "Class",
                            value: pilotClass.title,
                          },
                        ]
                      : []),
                    ...(staff ? [{ label: "Assignment", value: staff.role }] : []),
                  ],
                },
              }
            : { kind: "restricted", message: "This person profile is unavailable in your workspace." }
        }
      />
    );
  } else if (route.kind === "teacher" || (route.kind === "personRecord" && route.personId === "teacher")) {
    const classHref =
      activeRole === "teaching"
        ? "#" + staffClassPath(pilotClass.id, "instructor")
        : activeRole === "siteHome"
          ? "#" + routes.classRecord.path
          : activeRole === "dashboard"
            ? "#" + classPath(pilotClass.id)
            : undefined;
    page = (
      <PersonProfilePage
        state={{
          kind: "ready",
          profile: {
            name: instructorFor(state).name,
            subtitle: instructorFor(state).detail,
            photoSrc: examplePortrait,
            biography: state.publicProfile.biography,
            expertise: state.publicProfile.expertise.split("\n").filter(Boolean),
            headerMetadata: [
              { label: "Teaching area", value: "Digital skills and responsible AI" },
              { label: "Learning format", value: pilotClass.delivery },
            ],
            summary: [
              { id: "programs", label: "Current teaching program", value: "1", detail: "Pilot program" },
              { id: "sessions", label: "Learning sessions", value: String(pilotLessons.length) },
            ],
            background: [
              {
                label: "Teaching approach",
                value: "Practical demonstrations, guided exercises, independent source checking and reflection.",
              },
              {
                label: "Instructional focus",
                value: "Applying digital tools to everyday tasks while protecting sensitive information.",
              },
            ],
            portfolio: [
              {
                id: pilotClass.id,
                title: pilotClass.title,
                detail: pilotClass.delivery,
                description:
                  pilotClass.description +
                  ". Learn to use AI responsibly, evaluate information and improve everyday workflows.",
                imageSrc: exampleClassArtwork,
                facts: [
                  { label: "Schedule", value: pilotClass.dates },
                  { label: "Sessions", value: String(pilotLessons.length) },
                ],
                openAllowed: Boolean(classHref),
                href: classHref,
              },
            ],
          },
        }}
        breadcrumbs={
          route.kind === "personRecord" && (
            <Link href={"#" + (activeRole === "registrar" ? routes.enrollment.path : routes.people.path)}>
              {activeRole === "registrar" ? "Enrollment" : "People"}
            </Link>
          )
        }
        actions={
          <Inline>
            {activeRole === "dashboard" && <Button onClick={openInstructorMessage}>Message instructor</Button>}
            <Button asChild variant="outline">
              <Link href={"#" + calendarPath(undefined, undefined, "faculty")}>View faculty schedule</Link>
            </Button>
          </Inline>
        }
        rail={
          <Panel title="Current teaching">
            <Stack>
              <Typography as="p" variant="subheading">
                {pilotClass.title}
              </Typography>
              <Typography as="p" variant="caption" tone="muted">
                {pilotClass.dates} · {pilotClass.delivery}
              </Typography>
              <Stack gap="compact">
                {pilotLessons.map((lesson) => (
                  <Inline key={lesson.id} align="start" wrap={false}>
                    <ProductIcon name="class" size="compact" />
                    <Stack gap="none">
                      <Typography as="p" variant="caption" tone="muted">
                        {lesson.detail}
                      </Typography>
                      <Typography as="p">{lesson.title}</Typography>
                    </Stack>
                  </Inline>
                ))}
              </Stack>
              {classHref && (
                <Button asChild>
                  <Link href={classHref}>View class</Link>
                </Button>
              )}
            </Stack>
          </Panel>
        }
        onOpenPortfolioItem={open}
      />
    );
  } else if (
    route.kind === "publicEducator" ||
    (route.kind === "personRecord" && route.personId === "independent-educator")
  ) {
    const publishedOfferings = state.practice.offerings.filter((item) => item.status === "published");
    const publishedServices = state.professional.services.filter((item) => item.status === "published");
    const affiliations = Object.entries(state.practice.affiliations)
      .filter(([, status]) => status === "active")
      .map(([id]) => siteLabel(state, id));
    page = (
      <PersonProfilePage
        state={{
          kind: "ready",
          profile: {
            name: state.educatorPublicProfile.displayName,
            subtitle: state.educatorPublicProfile.title,
            photoSrc: demoPortrait("independent-educator"),
            biography: state.educatorPublicProfile.biography,
            expertise: state.educatorPublicProfile.expertise.split("\n").filter(Boolean),
            headerMetadata: [{ label: "Practice", value: "Independent educator" }],
            summary: [
              { id: "offerings", label: "Published classes", value: String(publishedOfferings.length) },
              { id: "services", label: "Published services", value: String(publishedServices.length) },
            ],
            facts: affiliations.length ? [{ label: "Faculty affiliations", value: affiliations.join(" · ") }] : [],
            portfolio: publishedOfferings.map((item) => ({
              id: item.id,
              title: item.title,
              detail: siteLabel(state, item.site),
              facts: [
                { label: "Starts", value: item.start },
                { label: "Tuition", value: item.tuition === 0 ? "Free" : "$" + item.tuition.toLocaleString("en-US") },
              ],
              openAllowed: true,
              href: "#" + educatorClassPath(item.id, "registration"),
            })),
          },
        }}
        breadcrumbs={
          route.kind === "personRecord" && (
            <Link href={"#" + (activeRole === "registrar" ? routes.enrollment.path : routes.people.path)}>
              {activeRole === "registrar" ? "Enrollment" : "People"}
            </Link>
          )
        }
        actions={<Button onClick={() => navigate(routes.serviceDiscovery.path)}>Explore professional services</Button>}
        rail={
          publishedServices.length > 0 && (
            <Panel title="Professional services">
              <Stack>
                {publishedServices.slice(0, 4).map((service) => (
                  <EntityCard
                    key={service.id}
                    size="sm"
                    title={service.title}
                    subtitle={service.category}
                    facts={[{ label: "Fee", value: "$" + service.fee.toLocaleString("en-US") }]}
                  >
                    {service.description}
                  </EntityCard>
                ))}
              </Stack>
            </Panel>
          )
        }
        onOpenPortfolioItem={(id) => navigate(educatorClassPath(id, "registration"))}
      />
    );
  } else if (route.kind === "programs" && route.create) {
    page = (
      <ProgramCreateSetup
        state={state}
        update={update}
        go={navigate}
        organizations={state.institutions.organizations.filter(
          (row) => row.status === "active" && authority.manages(row.id),
        )}
      />
    );
  } else if (isAdmin) {
    page = (
      <AdminExperience
        key={path + epoch}
        authority={authority}
        kind={route.kind as AdminKind}
        recordId={"recordId" in route ? route.recordId : undefined}
        initialCreate={"create" in route && route.create}
        siteTab={"tab" in route ? route.tab : undefined}
        recordPath={path}
        workspace={activeRole === "siteHome" ? "siteHome" : "registrar"}
        initialReview={
          route.kind === "enrollment" &&
          "review" in route &&
          (route.review === "applicant" || route.review === "demo-after-school")
            ? route.review
            : undefined
        }
        state={state}
        update={update}
        go={navigate}
        showGuidanceChecklist={accountValues.guidanceLevel === "Enhanced" && accountValues.guidanceChecklist !== "Hide"}
        onDismissGuidance={() => saveAccountValues({ ...accountValues, guidanceChecklist: "Hide" })}
        peopleConfiguration={
          accountValues[route.kind === "people" ? "peopleConfiguration" : route.kind + "DirectoryConfiguration"]
        }
        onPeopleConfigurationChange={(value) =>
          saveAccountValues({
            ...accountValues,
            [route.kind === "people" ? "peopleConfiguration" : route.kind + "DirectoryConfiguration"]: value,
          })
        }
      />
    );
  } else if (isShared) {
    page = (
      <SharedExperience
        queueSize={paneSize(accountValues.messageQueueSize)}
        onQueueSizeChange={(size) => saveAccountValues({ ...accountValues, messageQueueSize: size })}
        notificationValues={accountValues}
        notificationClock={notificationClock}
        onManageNotification={(item, action) =>
          saveAccountValues(manageNotification(accountValues, item, action, new Date().toISOString()))
        }
        key={route.kind + activeRole + epoch + (route.kind === "messages" || route.kind === "assignments" ? path : "")}
        kind={route.kind as SharedKind}
        calendarDate={route.kind === "calendar" && "date" in route ? route.date : undefined}
        calendarScope={"scope" in route ? route.scope : undefined}
        eventId={
          (route.kind === "calendar" || route.kind === "event") && "eventId" in route ? route.eventId : undefined
        }
        assignmentId={route.kind === "assignments" && "assignmentId" in route ? route.assignmentId : undefined}
        assignmentLearnerId={route.kind === "assignments" && "learnerId" in route ? route.learnerId : undefined}
        learnerRecordId={"learnerRecordId" in route ? route.learnerRecordId : undefined}
        threadId={route.kind === "messages" && "threadId" in route ? route.threadId : undefined}
        fromLesson={"fromLesson" in route ? route.fromLesson : undefined}
        storageFailed={storageFailed}
        focusMode={focusMode}
        onFocusModeChange={setFocusMode}
        persona={dataKey}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "educatorProfile") {
    page = (
      <ProfessionalExample
        key={"educator-" + epoch}
        version={{ profile: state.educatorPrivateProfile, revision: state.educatorProfileRevision }}
        onSaveVersion={(profile) => update(saveEducatorProfile(state, profile))}
        publication={
          <Panel title="Profile publication" description="Publish the independent educator's saved profile.">
            <Stack>
              <Typography as="p">Published name: {state.educatorPublicProfile.displayName}</Typography>
              <Button
                disabled={JSON.stringify(state.educatorPrivateProfile) === JSON.stringify(state.educatorPublicProfile)}
                onClick={() => update(publishEducatorProfile(state))}
              >
                Publish saved profile
              </Button>
              <Button variant="outline" onClick={() => navigate(routes.publicEducator.path)}>
                View published profile
              </Button>
            </Stack>
          </Panel>
        }
      />
    );
  } else if (route.kind === "professional") {
    page = (
      <ProfessionalExample
        key={epoch}
        version={{ profile: state.privateProfile, revision: state.profileRevision }}
        onSaveVersion={(profile) => update(saveProfile(state, profile))}
        publication={
          <Panel title="Profile publication" description="Publish the saved private version to your community.">
            <Stack>
              <Typography as="p">Published name: {state.publicProfile.displayName}</Typography>
              <Button
                disabled={JSON.stringify(state.privateProfile) === JSON.stringify(state.publicProfile)}
                onClick={() => update(publishProfile(state))}
              >
                Publish saved profile
              </Button>
              <Button variant="outline" onClick={() => navigate("/people/teacher")}>
                View published profile
              </Button>
            </Stack>
          </Panel>
        }
      />
    );
  } else if (
    route.kind === "fieldTrips" ||
    route.kind === "schoolYears" ||
    route.kind === "goLinks" ||
    route.kind === "enrichment" ||
    route.kind === "workflows"
  ) {
    page = (
      <SiteOperations
        key={path + epoch}
        kind={route.kind}
        setup={route.kind === "schoolYears" && route.setup}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "catalog") {
    page = route.setup ? (
      <ProgramClassSetup
        key={epoch}
        manages={authority.manages}
        programId={"programId" in route ? route.programId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    ) : (
      <CatalogExperience key={epoch} state={state} update={update} go={navigate} />
    );
  } else if (route.kind === "completion" || route.kind === "activity" || route.kind === "discovery") {
    page = (
      <LearningOperations
        key={path + epoch}
        kind={route.kind}
        leadership={"leadership" in route && route.leadership}
        offeringId={"offeringId" in route ? route.offeringId : undefined}
        learnerId={"learnerId" in route ? route.learnerId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "studentServices" || route.kind === "safeguarding" || route.kind === "studentCare") {
    page = <StudentCare key={route.kind + epoch} kind={route.kind} state={state} update={update} />;
  } else if (route.kind === "guardianFieldTrips") {
    page = <GuardianFieldTrips key={epoch} state={state} update={update} />;
  } else if (route.kind === "guardianGroups" || route.kind === "surveys" || route.kind === "surveyResponse") {
    page = <Participation key={route.kind + epoch} kind={route.kind} state={state} update={update} go={navigate} />;
  } else if (route.kind === "settings") {
    page = <InstitutionalSettings key={epoch} state={state} update={update} />;
  } else if (route.kind === "connect") {
    page = <ClassroomConnectExperience key={epoch} state={state} update={update} go={navigate} />;
  } else if (route.kind === "roomHelp") {
    page = <LearnerRoomHelp state={state} update={update} />;
  } else if (route.kind === "liveRoom") {
    page = <LiveRoom id={route.id} mode={route.mode} state={state} update={update} />;
  } else if (route.kind === "session") {
    page = (
      <FacilitatorSessionExample
        key={epoch}
        projection={state.classroom}
        onProjectionChange={updateClassroomProjection}
        participation={
          <ClassroomEvidencePanel
            state={state.classroomEvidence}
            update={(classroomEvidence) => update({ ...state, classroomEvidence })}
          />
        }
        onOpenDisplay={() => navigate(routes.display.path)}
      />
    );
  } else if (route.kind === "campaigns" || route.kind === "campaignDetail") {
    page = (
      <CampaignExperience
        state={state}
        update={update}
        go={navigate}
        id={route.kind === "campaignDetail" ? route.campaignId : undefined}
        setup={route.kind === "campaigns" && route.setup}
      />
    );
  } else if (route.kind === "curriculum" || route.kind === "curriculumDetail") {
    page = (
      <CurriculumExperience
        paneSize={paneSize(accountValues.editorPaneSize)}
        onPaneSizeChange={(size) => saveAccountValues({ ...accountValues, editorPaneSize: size })}
        state={state}
        update={update}
        go={navigate}
        id={route.kind === "curriculumDetail" ? route.courseId : undefined}
        organizationId={route.kind === "curriculum" && "organizationId" in route ? route.organizationId : undefined}
        manages={authority.manages}
      />
    );
  } else if (route.kind === "purchase" || route.kind === "procurement") {
    const kind = route.kind;
    page = (
      <Purchase
        key={kind + epoch}
        organization={kind === "procurement"}
        record={state.commerce[kind]}
        onChange={(record) => update({ ...state, commerce: { ...state.commerce, [kind]: record } })}
      />
    );
  } else if (route.kind === "billing") {
    page = (
      <Billing
        key={epoch}
        status={state.commerce.billing}
        onChange={(billing) => update({ ...state, commerce: { ...state.commerce, billing } })}
      />
    );
  } else if (route.kind === "services") {
    page = (
      <ProfessionalServices
        key={epoch}
        record={state.engagement}
        onChange={(engagement) => update({ ...state, engagement })}
      />
    );
  } else if (route.kind === "platform") {
    page = (
      <PlatformAdministration
        key={epoch}
        registry={state.grantRegistry}
        onChange={(grantRegistry) => update({ ...state, grantRegistry })}
      />
    );
  } else if (
    route.kind === "events" ||
    route.kind === "communityEvents" ||
    route.kind === "communityEvent" ||
    route.kind === "publicEvent"
  ) {
    page = (
      <CommunityEventsExperience
        key={path + epoch}
        id={route.kind === "communityEvent" || route.kind === "publicEvent" ? route.id : undefined}
        publicOnly={route.kind === "publicEvent"}
        scope={route.kind === "communityEvent" && "scope" in route ? route.scope : undefined}
        state={state}
        persona={dataKey}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "conferences") {
    page = (
      <ConferenceExperience
        key={epoch + activeRole}
        state={state.conferences}
        persona={activeRole}
        update={(conferences) => update({ ...state, conferences })}
      />
    );
  } else if (route.kind === "scoring" || route.kind === "assessmentAttempt") {
    page = (
      <AssessmentExperience
        key={route.kind + epoch}
        learner={route.kind === "assessmentAttempt"}
        returnHref={
          route.kind === "assessmentAttempt" && "fromLesson" in route && route.fromLesson
            ? "#" + classPath(pilotClass.id, { lesson: route.fromLesson, tab: "assessments" })
            : undefined
        }
        state={state.assessment}
        drafts={{
          values: state.workDrafts,
          storageFailed,
          write: (id, fields) => update({ ...state, workDrafts: writeWorkDraft(state.workDrafts, id, fields) }),
          retry: () => update(state),
        }}
        update={(assessment, clearDraft) =>
          update({ ...state, assessment, workDrafts: clearWorkDraft(state.workDrafts, clearDraft) })
        }
      />
    );
  } else if (route.kind === "staffAttendance") {
    page = (
      <DailyAttendanceExperience
        key={epoch}
        staff
        state={state.dailyAttendance}
        update={(dailyAttendance) => update({ ...state, dailyAttendance })}
      />
    );
  } else if (
    route.kind === "intelligence" ||
    route.kind === "geography" ||
    route.kind === "funding" ||
    route.kind === "impact" ||
    route.kind === "reports" ||
    route.kind === "analysis"
  ) {
    page = (
      <CurrentIntelligence
        key={"intelligence:" + activeRole + ":" + epoch}
        kind={route.kind}
        state={state}
        asOf={notificationClock}
        go={navigate}
      />
    );
  } else if (isExtended) {
    const Experience = extendedPages[route.kind as keyof typeof extendedPages];
    page = (
      <Experience
        key={route.kind + epoch + ":" + state.groupPermission}
        awaitingGuardianPermission={activeRole === "dashboard" && !state.groupPermission}
      />
    );
  } else if (route.kind === "enrollmentPolicy") {
    page =
      activeRole === "registrar" || activeRole === "siteHome" ? (
        <EnrollmentPolicy
          key={activeRole + path}
          state={state}
          setup={route.setup}
          update={update}
          go={navigate}
          returnPath={activeRole === "siteHome" ? enrollmentPath("siteHome") : routes.enrollment.path}
        />
      ) : (
        <NotFoundPage
          message="Enrollment configuration is unavailable in this workspace."
          onReturn={() => navigate(homeFor(activeRole))}
        />
      );
  } else if (route.kind === "onboardingReview") {
    page = (
      <PageFrame width="reading">
        <PageHeader title={route.staff ? "Staff onboarding review" : "Enrollment onboarding review"} />
        <Stack gap="relaxed">
          <LaunchAudienceReview
            key={path + epoch}
            include={route.staff ? ["staff"] : ["family", "student"]}
            drafts={state.launch.audienceDrafts ?? {}}
            update={(audienceDrafts) => update({ ...state, launch: { ...state.launch, audienceDrafts } })}
          />
          <Link href={"#" + (route.staff ? routes.people.path : routes.enrollment.path)}>Return to operations</Link>
        </Stack>
      </PageFrame>
    );
  } else if (route.kind === "launchOnboarding") {
    page = (
      <LaunchOnboarding
        key={route.audience + epoch}
        audience={route.audience}
        drafts={state.launch.audienceDrafts ?? {}}
        update={(audienceDrafts) => update({ ...state, launch: { ...state.launch, audienceDrafts } })}
      />
    );
  } else if (
    route.kind === "launch" &&
    launchSite &&
    !state.institutions.sites.some(
      (row) =>
        row.id === launchSite.siteId && row.organizationId === launchSite.organizationId && row.status === "active",
    )
  ) {
    page = <NotFoundPage message="Site unavailable." onReturn={() => navigate(routes.site.path)} />;
  } else if (route.kind === "launch" && (!("legacy" in route) || !route.legacy)) {
    page = (
      <LaunchConversation
        key={
          epoch +
          ":" +
          ("siteId" in route ? route.siteId : "center") +
          ":" +
          (("section" in route ? route.section : undefined) ?? "overview")
        }
        section={("section" in route ? route.section : undefined) ?? "overview"}
        siteId={"siteId" in route ? route.siteId : "center"}
        state={state}
        update={update}
      />
    );
  } else if (route.kind === "launch") {
    page = (
      <LaunchExample
        key={epoch}
        snapshot={state.launch}
        onSnapshotChange={(launch) => update({ ...state, launch })}
        websitePublished={state.website.published !== null}
        instructorName={state.publicProfile.displayName}
        instructorHref="#/people/teacher"
        classHref={"#" + routes.classRecord.path}
        scheduleSummary={
          siteProjection(state).capacity +
          " seats · " +
          siteProjection(state).available +
          " available. Review dates and sessions in the existing Class record."
        }
        onOpenWebsite={() => navigate(routes.websiteBrand.path)}
        outreachMaterialsReady={state.outreachPlans.some((item) => item.reviewed && !item.archived)}
        readiness={launchPreparationEvidence(state).map((item) => ({
          ...item,
          href:
            "#" +
            {
              catalog: routes.catalog.path,
              facilities: routes.site.path,
              team: routes.people.path,
              schedule: routes.classes.path,
              funding: routes.enrollment.path,
              safety: routes.safeguarding.path,
            }[item.id],
          onReview: () => update(recordLaunchPreparation(state, item.id)),
        }))}
        onReadinessReview={() => update({ ...state, launch: { ...state.launch, review: true } })}
        stageContent={{
          Overview: (
            <Stack gap="relaxed">
              <LaunchDestinations
                items={[
                  {
                    label: "Family onboarding",
                    path: onboardingPaths.family,
                    detail: "Application and document preparation.",
                  },
                  {
                    label: "Student onboarding",
                    path: onboardingPaths.student,
                    detail: "Profile and learning choices.",
                  },
                  {
                    label: "Staff onboarding",
                    path: onboardingPaths.staff,
                    detail: "Responsibilities and qualifications.",
                  },
                ]}
              />
              <LaunchAudienceReview
                drafts={state.launch.audienceDrafts ?? {}}
                update={(audienceDrafts) => update({ ...state, launch: { ...state.launch, audienceDrafts } })}
              />
            </Stack>
          ),
          Establish: (
            <LaunchDestinations
              items={[
                {
                  label: "Site profile and spaces",
                  path: routes.site.path,
                  detail: "Review site identity and spaces.",
                },
                { label: "Programs and audiences", path: routes.programs.path, detail: "Review available programs." },
                {
                  label: "Website & Brand",
                  path: routes.websiteBrand.path,
                  detail: "Prepare the site's public identity.",
                },
              ]}
            />
          ),
          Introduce: <OutreachExperience state={state} update={update} go={navigate} />,
          Prepare: (
            <LaunchQualification
              key={state.deploymentPlan?.delivery ?? state.launch.planning.site.delivery}
              delivery={state.deploymentPlan?.delivery ?? state.launch.planning.site.delivery}
              saved={state.launch.qualification}
              update={(qualification) => update({ ...state, launch: { ...state.launch, qualification } })}
            />
          ),
          Open: (
            <LaunchDestinations
              items={[
                ...(state.launch.enrollment
                  ? [
                      {
                        label: "Continue to site operations",
                        path: routes.siteHome.path,
                        detail: "Run the operating site using the existing site leader dashboard.",
                      },
                    ]
                  : []),
                {
                  label: "Published website preview",
                  path: routes.websitePreview.path,
                  detail: "Inspect the published revision.",
                },
                { label: "Managed Go Links", path: routes.goLinks.path, detail: "Review the site's friendly links." },
              ]}
            />
          ),
        }}
      />
    );
  } else if (route.kind === "websiteBrand") {
    page = (
      <WebsiteBrandExample
        key={epoch}
        state={state.website}
        update={(website) =>
          update({
            ...state,
            website,
            goLinkActive: website.published !== null && state.goLinkActive,
            launch: website.published === null ? { ...state.launch, enrollment: false } : state.launch,
          })
        }
        siteName={siteProjection(state).site}
        faculty={state.publicProfile.displayName}
        siteStory={state.launch.planning.site}
        programs={websiteProgramProjection(state)}
        events={publicEvents(state.communityEvents).map((event) => ({
          id: event.id,
          title: event.title,
          detail: event.description,
          schedule: event.date + " · " + event.start + "–" + event.end + " " + communityZoneName(),
          location: event.location,
          registrationLabel: eventCounts(event).available ? "Registration available" : "Waitlist available",
        }))}
        onReturn={() => navigate(state.launch.opened ? siteTabPath() : routes.launch.path)}
        onPublicPreview={() => navigate(routes.websitePreview.path)}
      />
    );
  } else if (route.kind === "websitePreview") {
    page = (
      <PublishedWebsiteExample
        state={state.website}
        programs={websiteProgramProjection(state)}
        events={publicEvents(state.communityEvents).map((event) => ({
          id: event.id,
          title: event.title,
          detail: event.description,
          schedule: event.date + " · " + event.start + "–" + event.end + " " + communityZoneName(),
          location: event.location,
          registrationLabel: eventCounts(event).available
            ? "Preview registration as learner"
            : "Preview waitlist as learner",
          href: "#" + publicEventPath(event.id) + "?preview=learner",
        }))}
        onReturn={() => navigate(routes.websiteBrand.path)}
        onRegistration={(id) =>
          navigate(
            id === "digital"
              ? routes.registration.path
              : id.startsWith("demo-")
                ? demoRegistrationPath(id)
                : educatorClassPath(id, "registration"),
          )
        }
      />
    );
  } else {
    page = (
      <NotFoundPage
        message="This destination is not included in the current reference scenario."
        onReturn={() => navigate(homeFor(activeRole))}
      />
    );
  }

  if (route.kind === "display")
    return <ClassroomDisplayExample projection={state.classroom} onExit={() => navigate(routes.session.path)} />;

  return (
    <BrentwoodProvider
      locale={accountValues.locale ?? "en-US"}
      timeZone={accountValues.timezone ?? "America/Los_Angeles"}
    >
      <ProductShell
        systemAnnouncements={systemAnnouncements.channel}
        homePresentation={
          isHome
            ? {
                ...greeting,
                wallpaper: accountValues.homeWallpaper !== "Hide",
                calendar: ["dashboard", "adult", "olderAdult"].includes(activeRole) ? undefined : (
                  <HomeCalendar key={activeRole} state={state} persona={dataKey} />
                ),
                intelligence: ["practice", "siteHome", "platform"].includes(activeRole) ? (
                  <WorkspaceIntelligenceSummary scope={measures} />
                ) : undefined,
              }
            : undefined
        }
        navigationMode={inAccount || focusMode ? "none" : "workspace"}
        supportPanelRef={focusMode && !askOpen && !instructorMessageOpen ? undefined : setGuidancePanelTarget}
        supportPanelExpanded={askOpen && askExpanded && route.kind !== "assistant"}
        supportPanelOccupied={(askOpen && route.kind !== "assistant") || instructorMessageOpen}
        onSupportPanelRequest={() => (instructorMessageOpen ? closeInstructorMessage() : closeAsk(false))}
        supportPanelSize={
          accountValues.supportPanelSize === "Wide"
            ? "wide"
            : accountValues.supportPanelSize === "Compact"
              ? "compact"
              : "standard"
        }
        collapsedGroupIds={storedPaths(accountValues.collapsedNavigationGroups)}
        onGroupToggle={(id) => {
          const collapsed = storedPaths(accountValues.collapsedNavigationGroups);
          const next = collapsed.includes(id) ? collapsed.filter((item) => item !== id) : [...collapsed, id];
          saveAccountValues({ ...accountValues, collapsedNavigationGroups: JSON.stringify(next) });
        }}
        automaticCollapse={accountValues.navigationLayout === "Automatic"}
        collapsed={
          accountValues.navigationLayout === "Automatic" ? undefined : accountValues.navigationLayout === "Icons only"
        }
        onCollapsedChange={(collapsed) =>
          saveAccountValues({ ...accountValues, navigationLayout: collapsed ? "Icons only" : "Expanded" })
        }
        mobileDestinations={
          route.kind === "launch"
            ? []
            : primary.map((entry) => ({
                id: entry.path,
                label: entry.label,
                icon: <ProductIcon name={entry.icon} />,
                href: "#" + entry.path,
                current: entry.path === selectedPrimary,
              }))
        }
        groups={
          inAccount || focusMode
            ? []
            : route.kind === "launch" && (!("legacy" in route) || !route.legacy)
              ? [
                  {
                    id: "launch",
                    label: "Launch Studio",
                    items: [
                      {
                        id: "back",
                        label: launchSite ? "Site record" : "Site operations",
                        icon: <ProductIcon name="home" />,
                        href:
                          "#" +
                          (launchSite ? sitePath(launchSite.siteId, launchSite.organizationId) : routes.siteHome.path),
                      },
                      ...launchSections.map((section) => ({
                        id: section.id,
                        label: section.label,
                        icon: <ProductIcon name="settings" />,
                        href:
                          "#" + siteLaunchPath(launchSite?.siteId ?? "center", launchSite?.organizationId, section.id),
                        current: section.id === ("section" in route ? route.section : "overview"),
                      })),
                    ],
                  },
                ]
              : navigationGroups.map((group) => ({
                  id: group.id,
                  label: group.label,
                  items: group.items.map((entry) => ({
                    id: entry.path,
                    label: entry.label,
                    icon: <ProductIcon name={entry.icon} />,
                    href: "#" + entry.path,
                    guidanceId: "navigation:" + entry.path,
                    current: entry.path === selectedPrimary,
                  })),
                }))
        }
        context={
          <ProductContextSwitcher
            label="Switch workspace"
            value={
              actingRecord ? "staff:" + actingRecord.id : learnerRecord ? "learner:" + learnerRecord.id : activeRole
            }
            options={[
              { id: "dashboard", label: activeRole === "dashboard" ? identity.name : "Alex Morgan", detail: "Learner" },
              { id: "adult", label: "Danielle Mitchell", detail: "Adult learner" },
              { id: "olderAdult", label: "Evelyn Brooks", detail: "Older adult learner" },
              {
                id: "family",
                label: activeRole === "family" ? identity.name : "Family of Alex Morgan",
                detail: "Guardian",
              },
              {
                id: "teaching",
                // The seeded instructor's own name, even while a created staff member is acting.
                label:
                  activeRole === "teaching" && !actingInstructor
                    ? identity.name
                    : accountIdentity("teaching", state, accountPreferences.teaching ?? {}).name,
                detail: "Classroom instructor",
              },
              {
                id: "practice",
                label: activeRole === "practice" ? identity.name : state.educatorPublicProfile.displayName,
                detail: "Independent educator",
              },
              { id: "facilitation", label: "Room facilitator", detail: "Facilitator" },
              { id: "registrar", label: "Registrar", detail: "Enrollment operations" },
              { id: "siteHome", label: "Site leader", detail: "Site administration" },
              { id: "shcuExecutive", label: "Bishop Macklin", detail: "SHCU executive sponsor" },
              { id: "intelligence", label: "National executive", detail: "Intelligence and reporting" },
              { id: "platform", label: "Platform administrator", detail: "Platform operations" },
              ...workspaceStaff.map((item) => ({
                id: "staff:" + item.id,
                label: item.name,
                detail: item.role + " · " + siteLabel(state, item.site),
              })),
              ...state.learnerAccounts.map((row) => ({ id: "learner:" + row.id, label: row.name, detail: "Learner" })),
            ]}
            onChange={(id) => {
              const learnerId = id.startsWith("learner:") ? id.slice("learner:".length) : null;
              if (learnerId && state.learnerAccounts.some((row) => row.id === learnerId)) {
                guardAccountAction(() => {
                  setAskOpen(false);
                  setInstructorMessageOpen(false);
                  setAskExpanded(false);
                  askScroll.current = null;
                  setActingStaff(null);
                  setActingLearner(learnerId);
                  setPersona("adult");
                  navigate(homeFor("adult"));
                });
                return;
              }
              setActingLearner(null);
              const staffId = id.startsWith("staff:") ? id.slice("staff:".length) : null;
              const staffRecord = workspaceStaff.find((item) => item.id === staffId);
              if (staffRecord) {
                guardAccountAction(() => {
                  setAskOpen(false);
                  setInstructorMessageOpen(false);
                  setAskExpanded(false);
                  askScroll.current = null;
                  setActingStaff(staffRecord.id);
                  setActingLearner(null);
                  if (staffRecord.role === "Site leader") {
                    setPersona("siteHome");
                    navigate(
                      organizationPath(findSite(state.institutions, staffRecord.site)?.organizationId ?? "community"),
                    );
                  } else if (staffRecord.role === "Registrar") {
                    setPersona("registrar");
                    navigate(routes.programs.path);
                  } else {
                    setPersona("teaching");
                    navigate(staffTeachingPath(staffRecord.id));
                  }
                });
                return;
              }
              setActingStaff(null);
              if (
                id === "dashboard" ||
                id === "adult" ||
                id === "olderAdult" ||
                id === "family" ||
                id === "teaching" ||
                id === "practice" ||
                id === "facilitation" ||
                id === "registrar" ||
                id === "siteHome" ||
                id === "shcuExecutive" ||
                id === "intelligence" ||
                id === "platform"
              ) {
                guardAccountAction(() => {
                  setAskOpen(false);
                  setInstructorMessageOpen(false);
                  setAskExpanded(false);
                  askScroll.current = null;
                  setPersona(id);
                  navigate(homeFor(id));
                });
              }
            }}
          />
        }
        actions={
          <Inline gap="compact">
            {activeRole === "platform" && <SystemAnnouncementManager model={systemAnnouncements} />}
            <Tooltip content="Ask, find or get help (Ctrl/Cmd+K to find)" describe={false}>
              <Button
                variant={askOpen || route.kind === "assistant" ? "secondary" : "ghost"}
                size="icon"
                ref={askLauncher}
                aria-label="Ask"
                aria-pressed={askOpen || route.kind === "assistant"}
                onClick={() => {
                  if (askOpen || route.kind === "assistant") closeAsk();
                  else openClassHelp();
                }}
              >
                <ProductIcon name="ai" size="emphasis" />
              </Button>
            </Tooltip>
            {!inAccount && (canFocus || focusMode) && (
              <Tooltip content={focusMode ? "Exit focus mode" : "Focus mode"} describe={false}>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={focusMode ? "Exit focus mode" : "Focus mode"}
                  aria-pressed={focusMode}
                  onClick={() => setFocusMode(!focusMode)}
                >
                  <ProductIcon name={focusMode ? "unfocus" : "focus"} size="emphasis" />
                </Button>
              </Tooltip>
            )}
            <ProductNotificationLink
              href={"#" + routes.notifications.path}
              label="Notification inbox"
              key={activeRole}
              unread={notifications.filter((item) => item.status === "unread" && !item.snoozedUntil).length}
              preferencesHref={"#" + accountSectionPath("notifications")}
              feed={{
                items: notifications,
                now: notificationClock,
                onManage: (item, action) =>
                  saveAccountValues(manageNotification(accountValues, item, action, new Date().toISOString())),
                onStatusChange: (id, status) =>
                  update(changeNotificationStatus(state, dataKey, id, status, demoOfferings)),
                onReadAll: () =>
                  update(markNotificationsRead(state, dataKey, accountValues, notificationClock, demoOfferings)),
              }}
            />
          </Inline>
        }
        account={
          <ProductAccountMenu
            label="Account menu"
            name={identity.name}
            detail={identity.role}
            email={identity.email}
            photoSrc={identity.photoSrc}
            items={[
              { id: "profile", label: "My profile", icon: <ProductIcon name="user" /> },
              { id: "settings", label: "Settings", icon: <ProductIcon name="settings" /> },
              { id: "organizations", label: "My organizations", icon: <ProductIcon name="organization" /> },
              { id: "learning", label: "My Learning", icon: <ProductIcon name="class" /> },
              { id: "signout", label: "Sign out", icon: <ProductIcon name="signOut" />, separatorBefore: true },
            ]}
            onSelect={(id) =>
              guardAccountAction(() => {
                if (id === "signout") onSignOut();
                else if (id === "settings") navigate(routes.account.path);
                else if (id === "learning") navigate(routes.learning.path);
                else if (id === "profile" || id === "organizations") navigate(accountSectionPath(id));
              })
            }
          />
        }
      >
        {storageFailed && (
          <Notice tone="attention">
            <Stack>
              <Typography>Browser storage unavailable. Changes last only until reload.</Typography>
              <Button variant="outline" onClick={() => update(state)}>
                Retry local save
              </Button>
            </Stack>
          </Notice>
        )}
        {accountStorageFailed && (
          <Notice tone="attention">Account preferences cannot be stored. Changes last until reload.</Notice>
        )}
        <ActiveRoomContext state={state} persona={dataKey} />
        {page}
        {instructorMessageOpen &&
          activeRole === "dashboard" &&
          ((route.kind === "class" && route.classId === pilotClass.id) || route.kind === "teacher") &&
          guidancePanelTarget &&
          createPortal(
            <InstructorMessagePanel
              state={state}
              update={update}
              onClose={closeInstructorMessage}
              storageFailed={storageFailed}
            />,
            guidancePanelTarget,
          )}
        {askOpen &&
          route.kind !== "assistant" &&
          guidancePanelTarget &&
          createPortal(
            <ReferenceAsk
              key={activeRole + ":panel:" + epoch}
              {...askProps}
              mode={askExpanded ? "workspace" : "panel"}
              onClose={() => closeAsk()}
              onExpand={expandAsk}
              onCollapse={collapseAsk}
            />,
            guidancePanelTarget,
          )}
        <WorkspaceSearchDialog
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          groups={searchGroups}
          onChoose={(result) => {
            setSearchOpen(false);
            const command = workspaceCommands.find((item) => item.id === result.id);
            if (command) {
              guardAccountAction(command.run);
              return;
            }
            if (!destinationIds.has(result.id)) return;
            guardAccountAction(() => {
              closeAsk(false);
              navigate(result.id);
            });
          }}
        />
        <UnsavedChangesDialog
          open={pendingAccountAction !== null}
          onStay={() => setPendingAccountAction(null)}
          onDiscard={() => {
            const action = pendingAccountAction;
            setPendingAccountAction(null);
            setAccountDirty(false);
            action?.();
          }}
        />
      </ProductShell>
    </BrentwoodProvider>
  );
}

const sessionKey = "brentwood-reference:active-session";
const demoLabels: Record<Persona, string> = {
  dashboard: "Learner",
  adult: "Adult learner · Danielle Mitchell",
  olderAdult: "Older adult learner · Evelyn Brooks",
  family: "Guardian",
  teaching: "Classroom instructor · Jordan Williams",
  practice: "Independent educator · Marcus Johnson",
  facilitation: "Room facilitator",
  registrar: "Registrar",
  siteHome: "Site leader",
  shcuExecutive: "Bishop Macklin · SHCU executive sponsor",
  intelligence: "National executive",
  platform: "Platform administrator",
};

function demoEmail(persona: Persona) {
  return persona.toLowerCase() + "@example.test";
}

type AccessView = "sign-in" | "registration" | "verification";

function ReferenceGate() {
  const [signedIn, setSignedIn] = useState(() => {
    try {
      return referenceStorage.session.getItem(sessionKey) === "active";
    } catch {
      return false;
    }
  });
  const [publicPath, setPublicPath] = useState(currentPath);
  const publicTrail = useRef<string[]>([]);
  const [showSignIn, setShowSignIn] = useState(false);
  const [accessView, setAccessView] = useState<AccessView>("sign-in");
  const [email, setEmail] = useState(demoEmail("dashboard"));
  const [code, setCode] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [verificationAvailable, setVerificationAvailable] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [feedback, setFeedback] = useState<{
    text: string;
    tone?: "success" | "attention";
  } | null>(null);
  useManualRouteScrollRestoration();
  usePageArrival(publicPath, !signedIn, showSignIn ? "sign-in-" + accessView : "public");
  useEffect(() => {
    function onHashChange() {
      const next = currentPath();
      publicTrail.current = nextProfileTrail(publicTrail.current, publicPath, next);
      setPublicPath(next);
      setShowSignIn(false);
      setAccessView("sign-in");
      setVerificationAvailable(false);
      setRegistered(false);
      setFeedback(null);
      setInvalid(false);
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [publicPath]);
  const normalizedEmail = email.trim().toLowerCase();
  const emailValid = /^[^@\s]+@example\.test$/.test(normalizedEmail);
  const identity = personas.find((item) => demoEmail(item) === normalizedEmail);
  /** A learner record created in the application that this email belongs to, if any. */
  const learnerSignIn = readState().learnerAccounts.find((row) => row.email === normalizedEmail);
  function clearOutcome() {
    setInvalid(false);
    setFeedback(null);
  }
  function updateEmail(value: string) {
    setEmail(value);
    setCode("");
    setRegistered(false);
    setVerificationAvailable(false);
    clearOutcome();
  }
  function beginSession() {
    // A new personal account is its own learner record in the adult learner workspace, not a renamed seed.
    let learnerId = learnerSignIn?.id ?? null;
    if (registered) {
      const current = readState();
      const accounts = createLearnerAccount(current.learnerAccounts, {
        firstName,
        lastName,
        email: normalizedEmail,
      });
      learnerId = accounts.at(-1)?.email === normalizedEmail ? accounts.at(-1)!.id : null;
      try {
        referenceStorage.local.setItem(storageKey, JSON.stringify({ ...current, learnerAccounts: accounts }));
      } catch {
        // The fictional account remains available for this session.
      }
    }
    const nextIdentity = learnerId ? "adult" : (identity ?? "dashboard");
    try {
      if (learnerId) referenceStorage.session.setItem("brentwood-reference:acting-learner", learnerId);
      else referenceStorage.session.removeItem("brentwood-reference:acting-learner");
    } catch {
      // The acting learner applies for this session in memory.
    }
    const intended = currentPath();
    try {
      referenceStorage.session.setItem(sessionKey, "active");
      referenceStorage.session.setItem("brentwood-reference:persona", nextIdentity);
    } catch {
      // The fictional session works until refresh.
    }
    if (intended === "/") navigate(homeFor(nextIdentity));
    setCode("");
    setAccessView("sign-in");
    setRegistered(false);
    setVerificationAvailable(false);
    clearOutcome();
    setSignedIn(true);
  }
  function submitAccess() {
    if (accessView === "verification") {
      if (verificationAvailable) beginSession();
      return;
    }
    if (accessView === "registration") {
      if (!firstName.trim() || !lastName.trim()) {
        setFeedback({ text: "Enter both fictional names.", tone: "attention" });
        return;
      }
      if (!emailValid) {
        setInvalid(true);
        setFeedback(null);
        return;
      }
      if (learnerSignIn) {
        setFeedback({ text: "An account with this email already exists. Sign in instead.", tone: "attention" });
        return;
      }
      setRegistered(true);
      setVerificationAvailable(true);
      setAccessView("verification");
      setInvalid(false);
      setFeedback({
        text: "Fictional registration accepted. Confirm access to enter the demo; no email was sent.",
        tone: "success",
      });
      return;
    }
    if (identity || learnerSignIn) {
      if (code !== "000000") {
        setInvalid(true);
        return;
      }
      beginSession();
      return;
    }
    if (!emailValid) {
      setInvalid(true);
      setFeedback(null);
      return;
    }
    setRegistered(false);
    setVerificationAvailable(true);
    setAccessView("verification");
    setInvalid(false);
    setFeedback({
      text: "If this fictional address is eligible, its access link is ready for this demonstration. No email was sent.",
    });
  }
  function signOut() {
    try {
      referenceStorage.session.removeItem(sessionKey);
      referenceStorage.session.removeItem("brentwood-reference:persona");
    } catch {
      // In-memory session still ends.
    }
    navigate("/");
    setEmail(demoEmail("dashboard"));
    setCode("");
    setFirstName("");
    setLastName("");
    setAdultConfirmed(false);
    setAccessView("sign-in");
    setRegistered(false);
    setVerificationAvailable(false);
    clearOutcome();
    setSignedIn(false);
  }
  if (signedIn) return <ReferenceApp onSignOut={signOut} />;
  function renderPublicRoute() {
    const publicRoute = resolveRoute(publicPath);
    if ((publicRoute.kind === "publicInstitution" || publicRoute.kind === "publicLearningSite") && !showSignIn) {
      return (
        <PublicInstitutionProfile
          key={publicRoute.kind + publicRoute.id}
          id={publicRoute.id}
          events={readState().communityEvents}
          website={readState().website}
          kind={publicRoute.kind === "publicLearningSite" ? "site" : "institution"}
          onReturn={() => returnToVisitedPage(publicTrail.current.at(-1) ?? "/")}
        />
      );
    }
    if ((publicRoute.kind === "publicFaculty" || publicRoute.kind === "publicProgram") && !showSignIn) {
      return (
        <PublicCommunityRelatedProfile
          key={publicRoute.kind + publicRoute.id}
          id={publicRoute.id}
          kind={publicRoute.kind === "publicFaculty" ? "faculty" : "program"}
          onReturn={() => returnToVisitedPage(publicTrail.current.at(-1) ?? "/")}
        />
      );
    }
    if (publicRoute.kind === "publicEvent" && !showSignIn) {
      return (
        <PublicEventDetails
          id={publicRoute.id}
          events={readState().communityEvents}
          onReturn={() => returnToVisitedPage(publicTrail.current.at(-1) ?? "/")}
          onContinue={() => {
            updateEmail(demoEmail("adult"));
            setShowSignIn(true);
          }}
        />
      );
    }
    if (publicRoute.kind === "publicLearning" && !showSignIn) {
      const snapshot = readState();
      const offering = publicLearningOffering(publicRoute.offeringId, referenceOfferings(snapshot));
      return offering ? (
        <PublicLearningDetails
          offering={offering}
          website={snapshot.website}
          onReturn={() => returnToVisitedPage(publicTrail.current.at(-1) ?? "/")}
          registrationUnavailable={offering.registrationOpen === false}
          actionLabel={offering.registrationOpen === false ? "Registration closed" : "Sign in to register"}
          onContinue={() => {
            updateEmail(demoEmail("adult"));
            setShowSignIn(true);
          }}
        />
      ) : (
        <NotFoundPage
          message="Public offering unavailable."
          onReturn={() => returnToVisitedPage(publicTrail.current.at(-1) ?? "/")}
        />
      );
    }
    return (
      <AccountAccessPage
        title={
          accessView === "registration"
            ? "Create a personal account"
            : accessView === "verification"
              ? "Confirm access"
              : "Sign in to Becomuna"
        }
        subtitle={
          accessView === "registration"
            ? "Create a fictional adult learner identity. Joining a school or program is a separate step."
            : accessView === "verification"
              ? "Complete the fictional one-time access journey. No credentials or email leave this browser."
              : "Choose a fictional account or request an access link. Do not enter real credentials."
        }
        method={accessView === "sign-in" ? (identity || learnerSignIn ? "access-code" : "access-link") : accessView}
        email={email}
        onEmailChange={updateEmail}
        credential={code}
        onCredentialChange={(value) => {
          setCode(value);
          setInvalid(false);
        }}
        registration={{
          firstName,
          lastName,
          adultConfirmed,
          onFirstNameChange: (value) => {
            setFirstName(value);
            setFeedback(null);
          },
          onLastNameChange: (value) => {
            setLastName(value);
            setFeedback(null);
          },
          onAdultConfirmedChange: setAdultConfirmed,
        }}
        verificationAvailable={verificationAvailable}
        emailError={invalid && !emailValid ? "Use a fictional example.test email address." : undefined}
        credentialError={
          accessView === "sign-in" && (identity || learnerSignIn) && invalid && code !== "000000"
            ? "Enter access code 000000."
            : undefined
        }
        onSubmit={submitAccess}
        feedback={
          <>
            {accessView === "sign-in" && (identity || learnerSignIn) && <Notice>Access code: 000000.</Notice>}
            {feedback && <Notice tone={feedback.tone}>{feedback.text}</Notice>}
          </>
        }
        secondaryActions={
          accessView === "sign-in" ? (
            <>
              <Field label="Account">
                <Select
                  value={identity ?? ""}
                  onChange={(event) => {
                    const next = personas.find((item) => item === event.target.value);
                    if (next) updateEmail(demoEmail(next));
                  }}
                >
                  <option value="" disabled>
                    Select an account
                  </option>
                  {personas.map((item) => (
                    <option key={item} value={item}>
                      {demoLabels[item]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Button
                variant="outline"
                onClick={() => {
                  setFirstName("");
                  setLastName("");
                  setAdultConfirmed(false);
                  setEmail("");
                  setRegistered(false);
                  setVerificationAvailable(false);
                  setAccessView("registration");
                  setShowSignIn(true);
                  clearOutcome();
                }}
              >
                Create a personal account
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  updateEmail(demoEmail("siteHome"));
                  setAccessView("sign-in");
                  setShowSignIn(true);
                  navigate(routes.organizations.path + "?create=organization");
                }}
              >
                Create a site
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setAccessView("sign-in");
                  setShowSignIn(false);
                  navigate("/community/institutions/shcu");
                }}
              >
                Explore programs and locations
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setRegistered(false);
                  setVerificationAvailable(false);
                  setAccessView("verification");
                  setShowSignIn(true);
                  clearOutcome();
                }}
              >
                Preview missing access link
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setAccessView("sign-in");
                setRegistered(false);
                setVerificationAvailable(false);
                setFirstName("");
                setLastName("");
                setAdultConfirmed(false);
                clearOutcome();
              }}
            >
              {accessView === "verification" ? "Request a new access link" : "Return to sign in"}
            </Button>
          )
        }
      />
    );
  }
  return (
    <>
      <ReferenceEnvironmentNotice />
      {renderPublicRoute()}
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <BrentwoodProvider timeZone="America/Los_Angeles">
    <ReferenceGate />
  </BrentwoodProvider>,
);
