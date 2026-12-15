import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { AssessmentExperience } from "./assessment-workflow";
import { ConferenceExperience } from "./conferences";
import { CurrentIntelligence } from "./current-intelligence";
import { DailyAttendanceExperience } from "./daily-attendance";
import { extendedPages } from "./extended";
import type { Persona } from "./persona";
import { navigate } from "./reference-navigation";
import { classPath, type resolveRoute } from "./routes";
import type { PilotState } from "./state";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";

type Route = ReturnType<typeof resolveRoute>;

const kinds = new Set([
  "conferences",
  "scoring",
  "assessmentAttempt",
  "staffAttendance",
  "intelligence",
  "geography",
  "funding",
  "impact",
  "reports",
  "analysis",
]);

export function ownsReportingOperationsRoute(route: Route) {
  return kinds.has(route.kind) || Object.hasOwn(extendedPages, route.kind);
}

export function ReportingOperationsRoute({
  route,
  state,
  update,
  epoch,
  activeRole,
  storageFailed,
  notificationClock,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  epoch: number;
  activeRole: Persona;
  storageFailed: boolean;
  notificationClock: string;
}) {
  if (route.kind === "conferences") {
    return (
      <ConferenceExperience
        key={epoch + activeRole}
        state={state.conferences}
        persona={activeRole}
        update={(conferences) => update({ ...state, conferences })}
      />
    );
  } else if (route.kind === "scoring" || route.kind === "assessmentAttempt") {
    return (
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
    return (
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
    return (
      <CurrentIntelligence
        key={"intelligence:" + activeRole + ":" + epoch}
        kind={route.kind}
        state={state}
        asOf={notificationClock}
        go={navigate}
      />
    );
  } else if (Object.hasOwn(extendedPages, route.kind)) {
    const Experience = extendedPages[route.kind as keyof typeof extendedPages];
    return (
      <Experience
        key={route.kind + epoch + ":" + state.groupPermission}
        awaitingGuardianPermission={activeRole === "dashboard" && !state.groupPermission}
      />
    );
  }
  return null;
}
