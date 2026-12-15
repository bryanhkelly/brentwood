import type { WorkspaceSearchResult } from "@becomuna/brentwood";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { demoLessonId, publicLearningOffering } from "./ecosystem-state";
import { practiceCurriculumVersion } from "./educator-state";
import { institutionAttribution, offeringProfileBrand, siteAttribution } from "./profile-brand";
import { publicCommunitySearch } from "./public-community";
import { homeFor, routePersona, type Persona, type Workspace } from "./persona";
import { navigate } from "./reference-navigation";
import type { referenceOfferings } from "./reference-offerings";
import { accountSectionPath, assignmentPath, classPath, resolveRoute, routes } from "./routes";
import { instructorFor, type PilotState } from "./state";
import { teachingSearch } from "./teaching-state";
import type { projectWorkspaceNavigation } from "./workspace-navigation";
import { additionalWorkspaceRecords, conversationRecords, learnerResourceRecords } from "./workspace-record-index";

type Navigation = ReturnType<typeof projectWorkspaceNavigation>;

export function projectEnrolledPracticeClasses(state: PilotState) {
  const enrolledPracticeClasses = state.practice.offerings.flatMap((offering) => {
    const pinned = practiceCurriculumVersion(offering, state.educatorCurriculum, state.educatorAuthoredCourses);
    return offering.status === "published" && offering.registered && pinned ? [{ offering, pinned }] : [];
  });
  return enrolledPracticeClasses;
}

/** Index only destinations allowed by the existing route/persona filter. */
export function projectWorkspaceSearchIndex({
  state,
  activeRole,
  dataKey,
  demoOfferings,
  enrolledPracticeClasses,
  destinations,
}: {
  state: PilotState;
  activeRole: Persona;
  dataKey: Workspace;
  demoOfferings: ReturnType<typeof referenceOfferings>;
  enrolledPracticeClasses: ReturnType<typeof projectEnrolledPracticeClasses>;
  destinations: Navigation["destinations"];
}) {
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
  return { recordGroups, searchable, destinationIds };
}

export function storedPaths(value: string | undefined): string[] {
  try {
    const parsed: unknown = JSON.parse(value ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

/** Project search results and commands without owning the dialog or workspace state. */
export function projectWorkspaceSearch({
  state,
  activeRole,
  route,
  demoOfferings,
  searchIndex,
  searchNavigationGroups,
  recentDestinations,
  path,
  searchQuery,
  inAccount,
  focusMode,
  setFocusMode,
}: {
  state: PilotState;
  activeRole: Persona;
  route: ReturnType<typeof resolveRoute>;
  demoOfferings: ReturnType<typeof referenceOfferings>;
  searchIndex: ReturnType<typeof projectWorkspaceSearchIndex>;
  searchNavigationGroups: Navigation["searchNavigationGroups"];
  recentDestinations?: string;
  path: string;
  searchQuery: string;
  inAccount: boolean;
  focusMode: boolean;
  setFocusMode: (value: boolean) => void;
}) {
  const { recordGroups, searchable, destinationIds } = searchIndex;
  const recent = storedPaths(recentDestinations).filter((id) => destinationIds.has(id));
  const currentDestination = searchable.find((entry) => entry.path === path);
  const recentEligible = destinationIds.has(path) && path !== homeFor(activeRole);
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
  return { searchGroups, workspaceCommands, currentDestination, recentEligible };
}
