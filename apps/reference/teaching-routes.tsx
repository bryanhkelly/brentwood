import { Notice, PageFrame, PageHeader } from "@becomuna/brentwood";
import { pilotClass } from "../../src/reference/fixtures/pilot-learning";
import { AcademicRecordExperience } from "./academic-records";
import { ProgramClassTeaching, StaffTeachingHome } from "./program-class-teaching";
import { StaffClass, StaffHome } from "./staff";
import { SecondaryTeachingClass, TeachingWorkspace } from "./teaching";
import { navigate } from "./reference-navigation";
import { staffClassPath, type resolveRoute } from "./routes";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

const kinds = new Set<string>([
  "academicScoring",
  "academicIssuance",
  "teachingWorkspace",
  "programClassTeaching",
  "staffTeaching",
  "teaching",
  "facilitation",
]);

export function ownsTeachingRoute(route: Route) {
  return (
    kinds.has(route.kind) ||
    (route.kind === "staffClass" &&
      (route.classId === pilotClass.id || (route.classId === "demo-secondary" && route.mode === "instructor")))
  );
}

/** The shell checks workspace grants before delegating to this feature. */
export function renderTeachingRoute({
  route,
  state,
  update,
  path,
  epoch,
  actingInstructor,
  storageFailed,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  path: string;
  epoch: number;
  actingInstructor: string | null;
  storageFailed: boolean;
}) {
  if (route.kind === "academicScoring" || route.kind === "academicIssuance") {
    return (
      <AcademicRecordExperience
        key={route.kind + epoch}
        mode={route.kind === "academicScoring" ? "teacher" : "registrar"}
        state={state}
        update={update}
        go={navigate}
      />
    );
  } else if (route.kind === "teachingWorkspace") {
    return <TeachingWorkspace key={path + epoch} state={state} teachingRole={route.role} queue={route.queue} />;
  } else if (route.kind === "programClassTeaching") {
    return (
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
    return actingInstructor === route.staffId ? (
      <StaffTeachingHome key={epoch} state={state} staffId={route.staffId} />
    ) : (
      <PageFrame width="dashboard">
        <PageHeader title="Teaching" />
        <Notice tone="attention">Switch to this staff member's workspace to view their teaching.</Notice>
      </PageFrame>
    );
  } else if (route.kind === "staffClass" && route.classId === "demo-secondary" && route.mode === "instructor") {
    return <SecondaryTeachingClass key={epoch} state={state} go={navigate} />;
  } else if (route.kind === "teaching" || route.kind === "facilitation") {
    const mode = route.kind === "teaching" ? "instructor" : "facilitator";
    return (
      <StaffHome state={state} mode={mode} open={() => navigate(staffClassPath(pilotClass.id, mode))} go={navigate} />
    );
  } else if (route.kind === "staffClass" && route.classId === pilotClass.id) {
    return (
      <StaffClass
        key={path + epoch}
        mode={route.mode}
        initialTab={route.tab}
        state={state}
        update={update}
        go={navigate}
      />
    );
  }
  return undefined;
}
