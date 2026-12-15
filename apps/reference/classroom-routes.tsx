import { FacilitatorSessionExample } from "../../src/reference/fixtures/facilitated-learning-example";
import { ClassroomConnectExperience } from "./classroom-connect";
import { ClassroomEvidencePanel } from "./classroom-evidence-panel";
import { LearnerRoomHelp, LiveRoom } from "./live-room";
import { navigate } from "./reference-navigation";
import { routes, type resolveRoute } from "./routes";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

export function ownsClassroomRoute(route: Route) {
  return route.kind === "connect" || route.kind === "roomHelp" || route.kind === "liveRoom" || route.kind === "session";
}

export function ClassroomRoute({
  route,
  state,
  update,
  epoch,
  updateClassroomProjection,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  epoch: number;
  updateClassroomProjection: (classroom: PilotState["classroom"]) => void;
}) {
  if (route.kind === "connect") {
    return <ClassroomConnectExperience key={epoch} state={state} update={update} go={navigate} />;
  } else if (route.kind === "roomHelp") {
    return <LearnerRoomHelp state={state} update={update} />;
  } else if (route.kind === "liveRoom") {
    return <LiveRoom id={route.id} mode={route.mode} state={state} update={update} />;
  } else if (route.kind === "session") {
    return (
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
  }
  return null;
}
