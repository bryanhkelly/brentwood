import { BusinessOperationsRoute, ownsBusinessOperationsRoute } from "./business-operations-routes";
import { ownsAdministrationPageRoute, renderAdministrationPageRoute } from "./administration-pages";
import { ownsLearningAdministrationRoute, renderLearningAdministrationRoute } from "./learning-administration-pages";
import { ClassroomRoute, ownsClassroomRoute } from "./classroom-routes";
import { ownsIntelligencePageRoute, renderIntelligencePageRoute } from "./intelligence-pages";
import { LearnerSupportRoute, ownsLearnerSupportRoute } from "./learner-support-routes";
import { ReportingOperationsRoute, ownsReportingOperationsRoute } from "./reporting-operations-routes";
import { ownsPersonProfileRoute, PersonProfileRoute, ProfessionalProfileRoute } from "./profile-routes";
import { ownsInstitutionClassRoute, InstitutionClassRoute, renderPersonalClassRoute } from "./learner-class-routes";
import { projectWorkspaceNavigation } from "./workspace-navigation";
import {
  projectEnrolledPracticeClasses,
  projectWorkspaceSearch,
  projectWorkspaceSearchIndex,
  storedPaths,
} from "./workspace-search";
import { useRecentDestinations } from "./use-recent-destinations";
import { renderPersonalLearning, renderStudentLearning } from "./my-learning-routes";
import { renderGuardianRoute } from "./guardian-routes";
import { renderAdultDashboard, renderStudentDashboard } from "./learner-dashboard-routes";
import { ownsPublicDiscoveryRoute, renderPublicDiscoveryRoute } from "./public-discovery-routes";
import { CalendarPageRoute, ownsCalendarPageRoute } from "./calendar-pages";
import { ownsAdminRoute, ownsInstitutionOperationsRoute, renderInstitutionRoute } from "./institution-routes";
import { ownsSharedRoute, renderSharedRoute } from "./shared-routes";
import { ClassroomDisplayRoute, ownsSharedPageRoute, renderSharedPageRoute } from "./shared-pages";
import { ownsTeachingRoute, renderTeachingRoute } from "./teaching-routes";
import { ownsEducatorRoute, renderEducatorRoute } from "./educator-routes";
import { ownsCommercePageRoute, renderCommercePageRoute } from "./commerce-pages";
import { ownsCommandPageRoute, renderCommandPageRoute } from "./command-pages";
import { renderLaunchRoute } from "./launch-routes";
import { ClassExperience } from "./learner-class-experience";
import { ReferenceGate } from "./reference-gate";
import { referenceSession } from "./reference-session";
import { currentPath, navigate, pathFromHash } from "./reference-navigation";
import { useReferenceIdentity } from "./use-reference-identity";
import { useReferenceActivity } from "./use-reference-activity";
import { useReferenceState } from "./use-reference-state";
import { institutionAttribution, offeringProfileBrand } from "./profile-brand";
import { publicFacultyHref, publicOfferingRelationships } from "./public-community";
import { saveParticipantProfile } from "./participant-intelligence";
import { learnerAgendaEntries } from "./adult-learning-rail";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import { ReferenceAsk } from "./ask";
import { returnToVisitedPage, usePageArrival } from "./page-arrival";
import { VirtualMeeting } from "./virtual-meeting";
import { staffTeachingPath } from "./routes";
import { useDemoSystemAnnouncements, SystemAnnouncementManager } from "./system-announcements";
import {
  ProductAccountMenu,
  Inline,
  ProductNotificationLink,
  BrentwoodProvider,
  Button,
  Link,
  CredentialCollection,
  PageFrame,
  PageHeader,
  Notice,
  NotFoundPage,
  Panel,
  ProductContextSwitcher,
  ProductIcon,
  ProductShell,
  Stack,
  Typography,
  Tooltip,
  UnsavedChangesDialog,
  WorkspaceSearchDialog,
} from "@becomuna/brentwood";
import "../../src/library.css";
import "../../src/fonts.css";
import { restoreClassroomLearner } from "../../src/reference/fixtures/classroom-state";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { InstructorMessagePanel } from "./instructor-message-panel";
import { markWelcomeRead } from "./message-state";
import { assignmentStatus } from "./assignment-state";
import { ClassroomEvidencePanel } from "./classroom-evidence-panel";
import { disconnectDevice } from "./classroom-evidence";
import { findSite, institutionAuthority, seededOrganizationId } from "./institution-state";
import {
  accountSectionPath,
  assignmentPath,
  classPath,
  learnerRecordPath,
  organizationPath,
  resolveRoute,
  routes,
  siteLaunchPath,
  sitePath,
  staffClassPath,
} from "./routes";
import { HomeCalendar } from "./calendar";
import { AccountExperience, accountIdentity, displayDensity, type AccountValues } from "./personal-account";
import {
  notificationItems,
  changeNotificationStatus,
  markNotificationsRead,
  manageNotification,
} from "./notification-state";
import { visibleCredentialRecords } from "./record-access";
import { ActiveRoomContext } from "./live-room";
import {
  homeGreeting,
  scopeMeasures,
  ScopedReporting,
  ShcuExecutiveHome,
  WorkspaceIntelligenceSummary,
} from "./home-intelligence";
import { ClassroomConnectExperience } from "./classroom-connect";
import { FacilitatorSessionExample } from "../../src/reference/fixtures/facilitated-learning-example";
import { ReferenceGuidance } from "./guidance";
import { LearningActions, InstitutionRelationships, learningScheduleLabel } from "./learning-discovery";
import {
  demoLessonId,
  personalLearningPath,
  toggleSavedLearning,
  updateInstitutionFollow,
  sendLearningShare,
  learningSharePeople,
  publicInstitutionHref,
} from "./ecosystem-state";
import { personalReferenceOfferings, referenceOfferings } from "./reference-offerings";
import {
  homeFor,
  isLearnerRecordId,
  staffRoleWorkspaces,
  staffWorkspace,
  routePersona,
  nextProfileTrail,
  type LearnerRecordId,
  type Persona,
  type Workspace,
} from "./persona";
import { launchSections } from "./launch-conversation-config";
import {
  exampleClassArtwork,
  exampleDigitalSkillsCover,
  examplePortrait,
} from "../../src/reference/fixtures/example-record-images";
import { instructorFor, progress, siteLabel, type PilotState } from "./state";
import { resetReferenceSimulation } from "./reference-reset";
import { seededPilotStaffHiddenFromSwitcher } from "./seeded-staff";
import { communitySiteLeaderGrantId, contextSwitcherValue, resolveGrantStaffId } from "./reference-identity";

function ReferenceApp({ onSignOut }: { onSignOut: () => void }) {
  const [path, setPath] = useState(currentPath);
  const { persona, setPersona, actingStaff, setActingStaff, actingLearner, setActingLearner } = useReferenceIdentity();
  const profileTrail = useRef<string[]>([]);
  const { state, accountPreferences, accountStorageFailed, storageFailed, update, persistAccountPreferences } =
    useReferenceState();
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
  }, [accountDirty, path, persona, setPersona]);

  function guardAccountAction(action: () => void) {
    if (accountDirty) setPendingAccountAction(() => action);
    else action();
  }

  const route = resolveRoute(path);
  const launchSite =
    route.kind === "launch" && "siteId" in route && route.siteId && route.organizationId
      ? { siteId: route.siteId, organizationId: route.organizationId }
      : undefined;
  const result = progress(state);
  /**
   * A created staff member acting in their role's workspace. Their role, not the route, defines the workspace
   * on every route, and their authority comes from their own grants; access that is no longer active ends it.
   */
  const actingRecord = state.staffInvitations.find(
    (item) => item.id === actingStaff && item.status === "active" && !!staffRoleWorkspaces[item.role],
  );
  const actingWorkspace = actingRecord ? staffRoleWorkspaces[actingRecord.role] : undefined;
  const routeRole = routePersona(route);
  /** Independent educator routes keep Marcus's workspace even when a staff grant stays in session. */
  const activeRole = routeRole === "practice" ? "practice" : (actingWorkspace ?? routeRole ?? persona);
  const staffRouteActor = routeRole === "practice" ? undefined : actingRecord;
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
  const grantStaffId = resolveGrantStaffId({
    explicitActingStaff: actingStaff,
    routePersona: routeRole,
    storedPersona: persona,
  });
  const authority = institutionAuthority(state.institutions, state.staffInvitations, {
    persona: activeRole,
    staffId: grantStaffId ?? undefined,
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
  useReferenceActivity(dataKey, route.kind, path);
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
    persistAccountPreferences(next);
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
  const navigation = projectWorkspaceNavigation({
    state,
    activeRole,
    actingInstructor,
    actingLeader: !!actingLeader,
    actingRegistrar: !!actingRegistrar,
    actingOrganization,
    path,
  });
  const { primary, destinations, searchNavigationGroups, navigationGroups, selectedPrimary } = navigation;
  const personalOfferings = personalReferenceOfferings(state);
  const enrolledPracticeClasses = projectEnrolledPracticeClasses(state);
  const searchIndex = projectWorkspaceSearchIndex({
    state,
    activeRole,
    dataKey,
    demoOfferings,
    enrolledPracticeClasses,
    destinations,
  });
  const { searchable, destinationIds } = searchIndex;
  const { searchGroups, workspaceCommands, currentDestination, recentEligible } = projectWorkspaceSearch({
    state,
    activeRole,
    route,
    demoOfferings,
    searchIndex,
    searchNavigationGroups,
    recentDestinations: accountValues.recentDestinations,
    path,
    searchQuery,
    inAccount,
    focusMode,
    setFocusMode,
  });
  useRecentDestinations({ path, dataKey, recentEligible, accountPreferences, persistAccountPreferences });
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
  const revision = state.assignments.find((record) => assignmentStatus(record) === "Changes requested");
  const studentResume = [item, ...ecosystemClasses, ...practiceClasses].find(
    (entry) => entry.openAllowed && entry.next,
  );
  const studentHomeResume =
    revision && item.openAllowed
      ? {
          ...item,
          next: revision.title,
          activityLabel: "Assignment version",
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
  const sharedStaffRoutes = [
    "messages",
    "notifications",
    "calendar",
    "personalAccount",
    "personalAppointment",
    "newPersonalAppointment",
    "classAnnouncements",
  ];
  /** Organizers (Instructors and Site leaders) run their own community events. */
  const eventRoutes = ["communityEvent"];
  const learnerRecordRoute = route.kind === "personRecord" && isLearnerRecordId(route.personId);
  /** Seeded community site leaders retain the pilot siteHome routes their grants replace. */
  const communitySiteLeaderRoute =
    communitySiteLeaderGrantId(grantStaffId, state.staffInvitations) &&
    authority.manages(seededOrganizationId) &&
    (routePersona(route) === "siteHome" || route.kind === "publicLearning");
  const staffRouteAllowed =
    !staffRouteActor ||
    communitySiteLeaderRoute ||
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
          {staffRouteActor!.name}&apos;s active role grants do not include this workspace.{" "}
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
    page = renderStudentDashboard({
      state,
      dataKey,
      toggleSaved,
      internalShare,
      agendaDate,
      personalCredentials,
      credentialHref,
      item,
      ecosystemClasses,
      practiceClasses,
      studentHomeResume,
      result,
      name: identity.name,
      agendaAssignmentIds,
      revision,
      notifications,
      open,
    });
  } else if (ownsIntelligencePageRoute(route)) {
    page = renderIntelligencePageRoute({
      route,
      state,
      activeRole,
      dataKey,
      name: identity.name,
      accountValues,
      saveAccountValues,
      destinations: searchable,
      path,
      asOf: notificationClock,
      epoch,
    });
  } else if (ownsSharedPageRoute(route)) {
    page = renderSharedPageRoute({
      route,
      state,
      update,
      epoch,
      activeRole,
      dataKey,
      name: identity.name,
      updateClassroomProjection,
      inbox: () =>
        renderSharedRoute({
          route,
          state,
          update,
          path,
          epoch,
          activeRole,
          dataKey,
          accountValues,
          saveAccountValues,
          notificationClock,
          storageFailed,
          focusMode,
          setFocusMode,
          queueSize: paneSize(accountValues.messageQueueSize),
          messagesPresentation: "embedded",
        }),
    });
  } else if (ownsLearningAdministrationRoute(route)) {
    page = renderLearningAdministrationRoute({ route, state, epoch });
  } else if (ownsAdministrationPageRoute(route)) {
    page = renderAdministrationPageRoute({ route, state, update, path, epoch, authority });
  } else if (ownsCalendarPageRoute(route)) {
    page = (
      <CalendarPageRoute
        key={path + activeRole + epoch}
        route={route}
        state={state}
        update={update}
        activeRole={activeRole}
        dataKey={dataKey}
        timezone={accountValues.timezone ?? "America/Los_Angeles"}
      />
    );
  } else if (ownsPublicDiscoveryRoute(route)) {
    page = renderPublicDiscoveryRoute({
      route,
      state,
      update,
      activeRole,
      dataKey,
      demoOfferings,
      personalOfferings,
      personalPlacements,
      institutionFollows,
      changeFollow,
      learningPreferences,
      accountValues,
      savedLearning,
      toggleSaved,
      internalShare,
      onReturn: () => returnToVisitedPage(profileTrail.current.at(-1) ?? homeFor(activeRole)),
    });
  } else if (route.kind === "personalLearningClass") {
    page = renderPersonalClassRoute({
      route,
      state,
      update,
      activeRole,
      dataKey,
      epoch,
      focusMode,
      storageFailed,
      personalOfferings,
      personalPlacements,
      savedLearning,
      toggleSaved,
      internalShare,
      discoveryProps,
    });
  } else if (route.kind === "adult" || route.kind === "olderAdult") {
    page = renderAdultDashboard({
      state,
      dataKey,
      toggleSaved,
      internalShare,
      agendaDate,
      personalCredentials,
      credentialHref,
      greeting,
      personalClasses,
      personalResume,
    });
  } else if (route.kind === "learning" && activeRole !== "dashboard") {
    page = renderPersonalLearning({
      state,
      update,
      activeRole,
      dataKey,
      name: identity.name,
      section: route.section,
      personalClasses,
      personalResume,
      achievementCollection,
      personalOfferings,
      personalPlacements,
      discoveryProps,
    });
  } else if (route.kind === "learning") {
    page = renderStudentLearning({
      state,
      name: identity.name,
      studentResume,
      achievementCollection,
      item,
      result,
      ecosystemClasses,
      practiceClasses,
      open,
    });
  } else if (ownsInstitutionClassRoute(route, state, demoOfferings)) {
    page = (
      <InstitutionClassRoute
        route={route}
        state={state}
        update={update}
        dataKey={dataKey}
        epoch={epoch}
        focusMode={focusMode}
        storageFailed={storageFailed}
        demoOfferings={demoOfferings}
        openInstructorMessage={openInstructorMessage}
        openClassHelp={openClassHelp}
      />
    );
  } else if (route.kind === "family" || route.kind === "familyMembers") {
    page = renderGuardianRoute({ route, state, name: identity.name });
  } else if (ownsTeachingRoute(route)) {
    page = renderTeachingRoute({ route, state, update, path, epoch, actingInstructor, storageFailed });
  } else if (ownsEducatorRoute(route)) {
    page = renderEducatorRoute({
      route,
      state,
      update,
      path,
      epoch,
      managesSite: authority.managesSite,
      paneSize: paneSize(accountValues.editorPaneSize),
      onPaneSizeChange: (size) => saveAccountValues({ ...accountValues, editorPaneSize: size }),
    });
  } else if (ownsPersonProfileRoute(route)) {
    page = (
      <PersonProfileRoute
        route={route}
        state={state}
        update={update}
        epoch={epoch}
        authority={authority}
        activeRole={activeRole}
        openInstructorMessage={openInstructorMessage}
        open={open}
      />
    );
  } else if (ownsAdminRoute(route)) {
    page = renderInstitutionRoute({
      route,
      state,
      update,
      path,
      epoch,
      authority,
      activeRole,
      accountValues,
      saveAccountValues,
    });
  } else if (ownsSharedRoute(route)) {
    page = renderSharedRoute({
      route,
      state,
      update,
      path,
      epoch,
      activeRole,
      dataKey,
      accountValues,
      saveAccountValues,
      notificationClock,
      storageFailed,
      focusMode,
      setFocusMode,
      queueSize: paneSize(accountValues.messageQueueSize),
    });
  } else if (route.kind === "educatorProfile" || route.kind === "professional") {
    page = <ProfessionalProfileRoute route={route} state={state} update={update} epoch={epoch} />;
  } else if (ownsInstitutionOperationsRoute(route)) {
    page = renderInstitutionRoute({
      route,
      state,
      update,
      path,
      epoch,
      authority,
      activeRole,
      accountValues,
      saveAccountValues,
    });
  } else if (ownsLearnerSupportRoute(route)) {
    page = (
      <LearnerSupportRoute route={route} state={state} update={update} path={path} epoch={epoch} workspace={dataKey} />
    );
  } else if (route.kind === "settings") {
    page = renderInstitutionRoute({
      route,
      state,
      update,
      path,
      epoch,
      authority,
      activeRole,
      accountValues,
      saveAccountValues,
    });
  } else if (ownsClassroomRoute(route)) {
    page = (
      <ClassroomRoute
        route={route}
        state={state}
        update={update}
        epoch={epoch}
        updateClassroomProjection={updateClassroomProjection}
      />
    );
  } else if (ownsCommercePageRoute(route)) {
    page = renderCommercePageRoute({ route, state, update, epoch, actorName: identity.name });
  } else if (ownsCommandPageRoute(route)) {
    page = renderCommandPageRoute({ route, epoch });
  } else if (ownsBusinessOperationsRoute(route)) {
    page = (
      <BusinessOperationsRoute
        route={route}
        state={state}
        update={update}
        path={path}
        epoch={epoch}
        dataKey={dataKey}
        paneSize={paneSize(accountValues.editorPaneSize)}
        onPaneSizeChange={(size) => saveAccountValues({ ...accountValues, editorPaneSize: size })}
        manages={authority.manages}
      />
    );
  } else if (ownsReportingOperationsRoute(route)) {
    page = (
      <ReportingOperationsRoute
        route={route}
        state={state}
        update={update}
        epoch={epoch}
        activeRole={activeRole}
        storageFailed={storageFailed}
        notificationClock={notificationClock}
      />
    );
  } else if (route.kind === "enrollmentPolicy") {
    page = renderInstitutionRoute({
      route,
      state,
      update,
      path,
      epoch,
      authority,
      activeRole,
      accountValues,
      saveAccountValues,
    });
  } else {
    page = renderLaunchRoute({ route, state, update, path, epoch, launchSite }) ?? (
      <NotFoundPage
        message="This destination is not included in the current reference scenario."
        onReturn={() => navigate(homeFor(activeRole))}
      />
    );
  }

  if (route.kind === "display") return <ClassroomDisplayRoute projection={state.classroom} />;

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
                        icon: <ProductIcon name="back" />,
                        href:
                          "#" +
                          (launchSite ? sitePath(launchSite.siteId, launchSite.organizationId) : routes.siteHome.path),
                      },
                      ...launchSections.map((section) => ({
                        id: section.id,
                        label: section.label,
                        icon: <ProductIcon name={section.icon} />,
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
            value={contextSwitcherValue({
              actingRecord,
              learnerRecordId: learnerRecord?.id ?? null,
              activeRole,
            })}
            // The label names the workspace. The person and their role are in the account menu beside it.
            options={[
              {
                id: "dashboard",
                label: "Student learning",
                detail: (activeRole === "dashboard" ? identity.name : "Alex Morgan") + " · Learner",
              },
              { id: "adult", label: "Adult learning", detail: "Danielle Mitchell · Learner" },
              { id: "olderAdult", label: "Older adult learning", detail: "Evelyn Brooks · Learner" },
              {
                id: "family",
                label: "Family",
                detail: (activeRole === "family" ? identity.name : "Family of Alex Morgan") + " · Guardian",
              },
              {
                id: "teaching",
                label: "Teaching",
                // The example instructor's own name, even while a created staff member is acting.
                detail:
                  (activeRole === "teaching" && !actingInstructor
                    ? identity.name
                    : accountIdentity("teaching", state, accountPreferences.teaching ?? {}).name) + " · Instructor",
              },
              {
                id: "practice",
                label: "Independent teaching",
                detail:
                  (activeRole === "practice" ? identity.name : state.educatorPublicProfile.displayName) +
                  " · Independent educator",
              },
              { id: "facilitation", label: "Room support", detail: "Facilitator" },
              { id: "registrar", label: "Enrollment desk", detail: "Registrar" },
              { id: "siteHome", label: "Site administration", detail: "Site leader" },
              { id: "shcuExecutive", label: "SHCU partnership", detail: "Bishop Macklin · Executive sponsor" },
              { id: "intelligence", label: "National reporting", detail: "National executive" },
              { id: "platform", label: "Platform administration", detail: "Platform administrator" },
              ...workspaceStaff
                .filter((item) => !seededPilotStaffHiddenFromSwitcher.has(item.id))
                .map((item) => ({
                  id: "staff:" + item.id,
                  label: siteLabel(state, item.site),
                  detail: item.name + " · " + item.role,
                })),
              ...state.learnerAccounts.map((row) => ({
                id: "learner:" + row.id,
                label: "Personal learning",
                detail: row.name + " · Learner",
              })),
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
                      staffRecord.site === "center"
                        ? homeFor("siteHome")
                        : organizationPath(
                            findSite(state.institutions, staffRecord.site)?.organizationId ?? "community",
                          ),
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
                  setActingStaff(null);
                  setPersona(id);
                  try {
                    referenceSession.selectPersona(id);
                  } catch {
                    // Persona continuity remains in memory.
                  }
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
              { id: "learning", label: "My Learning", icon: <ProductIcon name="learning" /> },
              {
                id: "reset-simulation",
                label: "Reset simulation data",
                icon: <ProductIcon name="reset" />,
                separatorBefore: true,
              },
              { id: "signout", label: "Sign out", icon: <ProductIcon name="signOut" /> },
            ]}
            onSelect={(id) =>
              guardAccountAction(() => {
                if (id === "reset-simulation") {
                  resetReferenceSimulation();
                  onSignOut();
                  return;
                }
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

createRoot(document.getElementById("root")!).render(
  <BrentwoodProvider timeZone="America/Los_Angeles">
    <ReferenceGate App={ReferenceApp} />
  </BrentwoodProvider>,
);
