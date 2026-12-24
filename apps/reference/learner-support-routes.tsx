import { GuardianFieldTrips } from "./guardian-field-trips";
import { LearningOperations } from "./learning-operations";
import { Participation } from "./participation";
import { navigate } from "./reference-navigation";
import type { resolveRoute } from "./routes";
import type { Workspace } from "./persona";
import type { PilotState } from "./state";
import { StudentCare } from "./student-care";

type Route = ReturnType<typeof resolveRoute>;

const kinds = new Set([
  "completion",
  "activity",
  "discovery",
  "studentServices",
  "safeguarding",
  "studentCare",
  "guardianFieldTrips",
  "guardianGroups",
  "surveys",
  "surveyResponse",
]);

export function ownsLearnerSupportRoute(route: Route) {
  return kinds.has(route.kind);
}

/** Learner support and guardian operations; workspace authorization stays with the shell. */
export function LearnerSupportRoute({
  route,
  state,
  update,
  path,
  epoch,
  workspace,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  path: string;
  epoch: number;
  workspace: Workspace;
}) {
  if (route.kind === "completion" || route.kind === "activity" || route.kind === "discovery") {
    return (
      <LearningOperations
        key={path + epoch}
        kind={route.kind}
        currentSessionOnly={route.kind === "activity" && route.currentSessionOnly}
        workspace={workspace}
        leadership={"leadership" in route && route.leadership}
        offeringId={"offeringId" in route ? route.offeringId : undefined}
        learnerId={"learnerId" in route ? route.learnerId : undefined}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "studentServices" || route.kind === "safeguarding" || route.kind === "studentCare") {
    return <StudentCare key={route.kind + epoch} kind={route.kind} state={state} update={update} />;
  } else if (route.kind === "guardianFieldTrips") {
    return <GuardianFieldTrips key={epoch} state={state} update={update} />;
  } else if (route.kind === "guardianGroups" || route.kind === "surveys" || route.kind === "surveyResponse") {
    return <Participation key={route.kind + epoch} kind={route.kind} state={state} update={update} go={navigate} />;
  }
  return null;
}
