import { primaryNavigation, currentPrimaryPath } from "./primary-navigation";
import type { Persona } from "./persona";
import {
  classAnnouncementsPath,
  curriculumLibraryPath,
  educatorClassPath,
  enrollmentPath,
  organizationPath,
  routes,
  staffTeachingPath,
} from "./routes";
import type { PilotState } from "./state";

/** The pilot class (AI & Digital Skills) whose announcements its teacher, learner and family follow. */
const pilotClassId = "digital";

/** Navigation projection for the existing workspace and acting staff role. */
export function projectWorkspaceNavigation({
  state,
  activeRole,
  actingInstructor,
  actingLeader,
  actingRegistrar,
  actingOrganization,
  path,
}: {
  state: PilotState;
  activeRole: Persona;
  actingInstructor: string | null;
  actingLeader: boolean;
  actingRegistrar: boolean;
  actingOrganization: string;
  path: string;
}) {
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
            { ...routes.classAnnouncements, path: classAnnouncementsPath(pilotClassId) },
            routes.communityEvents,
            routes.surveyResponse,
            routes.studentCare,
            routes.discovery,
            routes.serviceDiscovery,
            routes.myPurchases,
            ...state.practice.offerings
              .filter((item) => item.status === "published")
              .map((item) => ({
                ...routes.educatorRegistration,
                path: educatorClassPath(item.id, "registration"),
                label: item.title,
              })),
          ]
        : activeRole === "adult" || activeRole === "olderAdult"
          ? [routes[activeRole], routes.learning, routes.calendar, routes.myPurchases]
          : activeRole === "family"
            ? [
                routes.family,
                routes.familyMembers,
                routes.familyContext,
                routes.familyRecords,
                { ...routes.reportCards, path: "/family/report-cards" },
                routes.familyCredentials,
                { ...routes.records, path: "/family/transcripts" },
                routes.guardianGroups,
                routes.guardianFieldTrips,
                routes.conferences,
                { ...routes.classAnnouncements, path: classAnnouncementsPath(pilotClassId) },
                routes.calendar,
                routes.communityEvents,
                routes.myPurchases,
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
                    routes.programsOverview,
                    routes.deployments,
                    routes.classes,
                    routes.classCredentials,
                    routes.siteSettings,
                    routes.websiteTemplates,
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
                    routes.schoolCalendar,
                    routes.calendar,
                    routes.services,
                    routes.procurement,
                    routes.billing,
                    routes.organizationInvoice,
                    routes.onlineSales,
                    routes.offeringPrices,
                    routes.urgentAlerts,
                  ]
                : activeRole === "intelligence"
                  ? [
                      routes.intelligence,
                      routes.executiveDashboard,
                      routes.geography,
                      routes.funding,
                      routes.organizationFunding,
                      routes.networkOpportunities,
                      routes.impact,
                      routes.reportCenter,
                      routes.reports,
                      routes.analysis,
                      routes.executiveScorecard,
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
                        routes.instructorReview,
                        routes.session,
                        routes.calendar,
                        routes.messages,
                        routes.conferences,
                        { ...routes.classAnnouncements, path: classAnnouncementsPath(pilotClassId) },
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
                        ? [
                            routes.facilitation,
                            routes.liveRoom,
                            routes.display,
                            routes.facilitatorPeriod,
                            routes.calendar,
                            routes.messages,
                          ]
                        : [routes[activeRole], routes.calendar];
  // An acting staff member works only in their own teaching home and Classes.
  // Site leaders always work in the siteHome workspace; the org-admin primary strip applies only off siteHome.
  const primary = actingInstructor
    ? [{ ...routes.staffTeaching, path: staffTeachingPath(actingInstructor) }, routes.communityEvents]
    : actingLeader && activeRole !== "siteHome"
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
    // Becomuna's generic workspace home and the viewer's own calendar report are available in every workspace.
    routes.workspaceHome,
    routes.personalPeriod,
    // My Calendar and My Events are the viewer's own, across organizations, in every workspace.
    routes.personalCalendar,
    routes.personalEvents,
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
        routes.personalCalendar.path,
        routes.personalEvents.path,
        routes.schoolCalendar.path,
        classAnnouncementsPath(pilotClassId),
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
        routes.familyCredentials.path,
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
        routes.organizationInvoice.path,
        routes.onlineSales.path,
        routes.offeringPrices.path,
        routes.myPurchases.path,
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
  // The report center lists its reports beside the page while a report-center route is open.
  const reportGroup = (path.split("?")[0] + "/").startsWith(routes.reportCenter.path + "/")
    ? [
        {
          id: "reports",
          label: "Reports",
          items: [
            routes.reportCenter,
            routes.reports,
            routes.analysis,
            routes.instructorReview,
            routes.facilitatorPeriod,
            routes.personalPeriod,
            routes.executiveScorecard,
          ],
        },
      ]
    : [];
  const navigationGroups = [{ id: "primary", label: "", items: primary }, ...reportGroup];
  const selectedPrimary = currentPrimaryPath(activeRole, path);
  return { primary, destinations, searchNavigationGroups, navigationGroups, selectedPrimary };
}
