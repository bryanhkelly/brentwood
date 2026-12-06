import { useEffect, useId, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  BrentwoodProvider,
  Button,
  Field,
  GuardianDashboardPage,
  LearnerClassPage,
  LearnerDashboardPage,
  MyLearningPage,
  Notice,
  PageFrame,
  PageHeader,
  PersonProfilePage,
  Panel,
  ProductContextSwitcher,
  ProductIcon,
  ProductShell,
  Stack,
  Textarea,
  Typography,
} from "@becomuna/brentwood";
import "../../src/library.css";
import "../../src/fonts.css";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { classPath, resolveRoute, routes, staffClassPath } from "./routes";
import { StaffClass, StaffHome } from "./staff";
import { extendedPages } from "./extended";
import { InstitutionalSettings } from "./settings";
import { Participation } from "./participation";
import { StudentCare } from "./student-care";
import { LearningOperations } from "./learning-operations";
import { SiteOperations } from "./site-operations";
import { ProfessionalExample } from "../../src/reference/fixtures/professional-profile-page-example";
import { AdminExperience, type AdminKind } from "./admin";
import { SharedExperience, type SharedKind } from "./shared";
import { WebsiteBrandExample, PublishedWebsiteExample } from "../../src/reference/fixtures/website-brand-example";
import { LaunchExample } from "../../src/reference/fixtures/launch-example";
import { exampleClassArtwork, examplePortrait } from "../../src/reference/fixtures/example-record-images";
import {
  attendanceFor,
  completeActivity,
  initialState,
  instructorFor,
  publishProfile,
  saveProfile,
  progress,
  restoreState,
  saveNote,
  storageKey,
  type PilotState,
} from "./state";

function readState() {
  try {
    return restoreState(localStorage.getItem(storageKey));
  } catch {
    return initialState();
  }
}

function currentPath() {
  return window.location.hash.slice(1) || "/";
}

function navigate(path: string) {
  window.location.hash = path;
}

function ClassExperience({ state, update }: { state: PilotState; update: (next: PilotState) => void }) {
  const [selected, setSelected] = useState(
    pilotLessons.find((item) => !state.completed.includes(item.id))?.id ?? "intro",
  );
  const [tab, setTab] = useState("overview");
  const lesson = pilotLessons.find((item) => item.id === selected) ?? pilotLessons[0]!;
  const [draft, setDraft] = useState(state.notes[lesson.id] ?? "");
  const done = state.completed.includes(lesson.id);
  return (
    <LearnerClassPage
      state={{
        kind: "ready",
        title: pilotClass.title,
        description: pilotClass.description,
        imageSrc: exampleClassArtwork,
        instructors: [{ ...instructorFor(state), photoSrc: examplePortrait, profileAllowed: true }],
        headerMetadata: [{ label: "Sessions", value: String(pilotLessons.length) }],
        session: { title: lesson.title, detail: lesson.detail },
        delivery: {
          kind: "independent",
          title: "Independent practice",
          detail: "Review the session materials and record your demonstration progress.",
          actions: (
            <Button disabled={done} onClick={() => update(completeActivity(state, lesson.id))}>
              {done ? "Activity completed" : "Mark activity complete"}
            </Button>
          ),
        },
        activities: pilotLessons.map((item) => ({
          ...item,
          state: state.completed.includes(item.id) ? "complete" : "available",
          openAllowed: true,
        })),
        selectedActivityId: selected,
        progress: { label: "Class progress", ...progress(state) },
        sessionTabId: "overview",
        selectedTab: tab,
        tabs: [
          {
            id: "overview",
            label: "Overview",
            content: <Typography as="p">Explore practical ways to use AI responsibly.</Typography>,
          },
          {
            id: "resources",
            label: "Resources",
            content: <Typography as="p">Session worksheet and practice guide.</Typography>,
          },
          {
            id: "notes",
            label: "My notes",
            content: (
              <Stack>
                <Field label="Session notes">
                  <Textarea value={draft} onChange={(event) => setDraft(event.target.value)} />
                </Field>
                <Button
                  disabled={draft === (state.notes[lesson.id] ?? "")}
                  onClick={() => update(saveNote(state, lesson.id, draft))}
                >
                  Save notes
                </Button>
                {state.notes[lesson.id] !== undefined && draft === state.notes[lesson.id] && (
                  <p role="status">Notes saved.</p>
                )}
              </Stack>
            ),
          },
        ],
      }}
      onSelectActivity={(id) => {
        setSelected(id);
        setDraft(state.notes[id] ?? "");
        setTab("overview");
      }}
      onTabChange={setTab}
      onOpenInstructor={() => navigate("/people/teacher")}
    />
  );
}

function ReferenceApp() {
  const missingTitleId = useId();
  const [path, setPath] = useState(currentPath);
  const [state, setState] = useState(readState);
  const [epoch, setEpoch] = useState(0);
  const [storageFailed, setStorageFailed] = useState(false);

  useEffect(() => {
    const sync = () => setPath(currentPath());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function update(next: PilotState) {
    setState(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }

  const route = resolveRoute(path);
  const result = progress(state);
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
  const executive = ["intelligence", "geography", "funding", "impact", "reports", "analysis"].includes(route.kind);
  const platform = route.kind === "platform";
  const activeRole = executive
    ? "intelligence"
    : platform
      ? "platform"
      : route.kind === "registrar" || route.kind === "enrollment"
        ? "registrar"
        : isAdmin ||
            [
              "launch",
              "relationships",
              "classification",
              "settings",
              "surveys",
              "studentServices",
              "catalog",
              "completion",
              "fieldTrips",
              "schoolYears",
              "goLinks",
              "enrichment",
              "workflows",
              "safeguarding",
              "websiteBrand",
              "websitePreview",
              "campaigns",
              "services",
              "procurement",
              "billing",
              "curriculum",
              "course",
              "events",
            ].includes(route.kind)
          ? "siteHome"
          : route.kind === "family" || route.kind === "familyRecords" || route.kind === "guardianGroups"
            ? "family"
            : route.kind === "teaching" ||
                route.kind === "professional" ||
                route.kind === "scoring" ||
                route.kind === "staffAttendance" ||
                (route.kind === "staffClass" && route.mode === "instructor")
              ? "teaching"
              : route.kind === "facilitation" ||
                  route.kind === "session" ||
                  route.kind === "display" ||
                  (route.kind === "staffClass" && route.mode === "facilitator")
                ? "facilitation"
                : "dashboard";
  const navEntries =
    activeRole === "dashboard"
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
          routes.notifications,
          routes.connect,
          routes.groups,
          routes.conferences,
          routes.assistant,
          routes.account,
          routes.purchase,
          routes.surveyResponse,
          routes.studentCare,
          routes.activity,
          routes.discovery,
        ]
      : activeRole === "family"
        ? [routes.family, routes.familyRecords, routes.guardianGroups, routes.conferences]
        : activeRole === "registrar"
          ? [routes.registrar, routes.enrollment]
          : activeRole === "siteHome"
            ? [
                routes.siteHome,
                routes.organizations,
                routes.people,
                routes.site,
                routes.programs,
                routes.deployments,
                routes.classes,
                routes.enrollment,
                routes.launch,
                routes.websiteBrand,
                routes.curriculum,
                routes.course,
                routes.campaigns,
                routes.surveys,
                routes.studentServices,
                routes.catalog,
                routes.completion,
                routes.fieldTrips,
                routes.schoolYears,
                routes.goLinks,
                routes.enrichment,
                routes.workflows,
                routes.safeguarding,
                routes.events,
                routes.services,
                routes.procurement,
                routes.billing,
              ]
            : activeRole === "intelligence"
              ? [routes.intelligence, routes.geography, routes.funding, routes.impact, routes.reports, routes.analysis]
              : activeRole === "teaching"
                ? [
                    routes.teaching,
                    routes.staffAttendance,
                    routes.scoring,
                    routes.professional,
                    routes.calendar,
                    routes.messages,
                  ]
                : activeRole === "facilitation"
                  ? [routes.facilitation, routes.session, routes.display]
                  : [routes[activeRole]];
  const attendance = attendanceFor(state, "alex");
  const item = {
    id: pilotClass.id,
    title: pilotClass.title,
    description: pilotClass.description,
    next: pilotLessons.find((lesson) => !state.completed.includes(lesson.id))?.title,
    openAllowed: true,
    progress: { ...result, description: result.value + " of " + result.max + " sessions completed" },
  };
  const open = (id: string) => navigate(classPath(id));
  let page: ReactNode;
  if (route.kind === "dashboard") {
    page = (
      <LearnerDashboardPage
        classes={[item]}
        resume={item.next ? item : undefined}
        overallProgress={item.progress}
        upcoming={[]}
        onOpen={open}
      />
    );
  } else if (route.kind === "learning") {
    page = (
      <MyLearningPage
        classes={[
          {
            ...item,
            dates: pilotClass.dates,
            delivery: pilotClass.delivery,
            status:
              result.value === result.max
                ? { label: "Completed", tone: "success" }
                : { label: "In progress", tone: "info" },
          },
        ]}
        onOpen={open}
      />
    );
  } else if (route.kind === "class" && route.classId === pilotClass.id) {
    page = <ClassExperience key={epoch} state={state} update={update} />;
  } else if (route.kind === "family") {
    page = (
      <GuardianDashboardPage
        state={{
          kind: "ready",
          learner: {
            name: "Alex Morgan",
            classes: 1,
            progress: item.progress,
            currentLearning: pilotClass.title,
            attendance: attendance.attended + " of " + attendance.recorded,
            upcoming: [{ id: "m3", time: "Dec 7", title: pilotClass.title }],
          },
        }}
      />
    );
  } else if (route.kind === "teaching" || route.kind === "facilitation") {
    const mode = route.kind === "teaching" ? "instructor" : "facilitator";
    page = <StaffHome state={state} mode={mode} open={() => navigate(staffClassPath(pilotClass.id, mode))} />;
  } else if (route.kind === "staffClass" && route.classId === pilotClass.id) {
    page = <StaffClass key={route.mode + epoch} mode={route.mode} state={state} update={update} />;
  } else if (route.kind === "teacher") {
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
            facts: [{ label: "Current class", value: pilotClass.title }],
            portfolio: [{ id: pilotClass.id, title: pilotClass.title, openAllowed: true }],
          },
        }}
        onOpenPortfolioItem={open}
      />
    );
  } else if (isAdmin) {
    page = (
      <AdminExperience
        key={route.kind + epoch}
        kind={route.kind as AdminKind}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (isShared) {
    page = (
      <SharedExperience
        key={route.kind + epoch}
        kind={route.kind as SharedKind}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "professional") {
    page = (
      <ProfessionalExample
        key={epoch}
        version={{ profile: state.privateProfile, revision: state.profileRevision }}
        onSaveVersion={(profile) => update(saveProfile(state, profile))}
        publication={
          <Panel
            title="Profile publication"
            description="Publish the saved private version to the fictional reference ecosystem."
          >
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
  } else if (route.kind === "fieldTrips" || route.kind === "schoolYears" || route.kind === "goLinks" || route.kind === "enrichment" || route.kind === "workflows") {
    page = <SiteOperations key={route.kind + epoch} kind={route.kind} state={state} update={update} go={navigate} />;
  } else if (route.kind === "catalog" || route.kind === "completion" || route.kind === "activity" || route.kind === "discovery") {
    page = <LearningOperations key={route.kind + epoch} kind={route.kind} state={state} update={update} go={navigate} />;
  } else if (route.kind === "studentServices" || route.kind === "safeguarding" || route.kind === "studentCare") {
    page = <StudentCare key={route.kind + epoch} kind={route.kind} state={state} update={update} />;
  } else if (route.kind === "guardianGroups" || route.kind === "surveys" || route.kind === "surveyResponse") {
    page = <Participation key={route.kind + epoch} kind={route.kind} state={state} update={update} go={navigate} />;
  } else if (route.kind === "settings") {
    page = <InstitutionalSettings key={epoch} state={state} update={update} />;
  } else if (isExtended) {
    const Experience = extendedPages[route.kind as keyof typeof extendedPages];
    page = <Experience key={route.kind + epoch} />;
  } else if (route.kind === "launch") {
    page = (
      <LaunchExample
        key={epoch}
        snapshot={state.launch}
        onSnapshotChange={(launch) => update({ ...state, launch })}
        websitePublished={state.website.published !== null}
        onOpenWebsite={() => navigate(routes.websiteBrand.path)}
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
        siteName={state.launch.savedName || "Community Learning Center"}
        faculty={state.publicProfile.displayName}
        onReturn={() => navigate(routes.launch.path)}
        onPublicPreview={() => navigate(routes.websitePreview.path)}
      />
    );
  } else if (route.kind === "websitePreview") {
    page = (
      <PublishedWebsiteExample
        state={state.website}
        enrollmentOpen={state.launch.enrollment}
        onReturn={() => navigate(routes.websiteBrand.path)}
        onRegistration={() => navigate(routes.registration.path)}
      />
    );
  } else {
    page = (
      <PageFrame aria-labelledby={missingTitleId}>
        <PageHeader titleId={missingTitleId} title="Experience unavailable" />
        <Notice tone="attention">This destination is not included in the current reference scenario.</Notice>
        <Button onClick={() => navigate(routes.learning.path)}>My classes</Button>
      </PageFrame>
    );
  }

  return (
    <ProductShell
      groups={[
        {
          id: "learning",
          label: activeRole === "dashboard" ? "Learning" : "Workspace",
          items: navEntries.map((entry) => ({
            id: entry.path,
            label: entry.label,
            icon: <ProductIcon name={entry.icon} />,
            href: "#" + entry.path,
            current:
              entry.path === path ||
              (entry === routes.learning && (route.kind === "class" || route.kind === "teacher")) ||
              (route.kind === "staffClass" && entry === routes[activeRole]),
          })),
        },
      ]}
      context={
        <ProductContextSwitcher
          label="Switch reference persona"
          value={activeRole}
          options={[
            { id: "dashboard", label: "Alex Morgan", detail: "Learner" },
            { id: "family", label: "Family of Alex Morgan", detail: "Guardian" },
            { id: "teaching", label: instructorFor(state).name, detail: "Instructor" },
            { id: "facilitation", label: "Room facilitator", detail: "Facilitator" },
            { id: "registrar", label: "Registrar", detail: "Enrollment operations" },
            { id: "siteHome", label: "Site leader", detail: "Site administration" },
            { id: "intelligence", label: "National executive", detail: "Intelligence and reporting" },
            { id: "platform", label: "Platform administrator", detail: "Platform operations" },
          ]}
          onChange={(id) => {
            if (
              id === "dashboard" ||
              id === "family" ||
              id === "teaching" ||
              id === "facilitation" ||
              id === "registrar" ||
              id === "siteHome" ||
              id === "intelligence" ||
              id === "platform"
            ) {
              navigate(routes[id].path);
            }
          }}
        />
      }
      actions={
        <Button
          variant="outline"
          onClick={() => {
            update(initialState());
            setEpoch((value) => value + 1);
            navigate(routes.dashboard.path);
          }}
        >
          Reset scenario
        </Button>
      }
    >
      {storageFailed && <Notice tone="attention">Browser storage unavailable. Changes last only until reload.</Notice>}
      {page}
    </ProductShell>
  );
}

createRoot(document.getElementById("root")!).render(
  <BrentwoodProvider timeZone="America/Los_Angeles">
    <ReferenceApp />
  </BrentwoodProvider>,
);
