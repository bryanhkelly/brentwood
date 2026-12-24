import { executeObservedCommand } from "./observed-command";
import { useState } from "react";
import { CatalogPage } from "@becomuna/brentwood";
import { isCurriculumWithdrawn } from "../../src/reference/fixtures/curriculum-state";
import {
  enrolledPeople,
  instructorFor,
  organizationCourses,
  restoreLocalDeploymentPlan,
  saveLocalDeploymentPlan,
  siteProjection,
  type PilotState,
} from "./state";
import { curriculumPath, routes } from "./routes";
import { programClassOperations } from "./program-class-operations";

export function CatalogExperience({
  state,
  update,
  go,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [delivery, setDelivery] = useState<string>(
    state.deploymentPlan?.delivery ?? state.launch.planning.site.delivery,
  );
  const [capacity, setCapacity] = useState(String(state.deploymentPlan?.capacity ?? 24));
  const [notes, setNotes] = useState(state.deploymentPlan?.notes ?? "");
  const minimumCapacity = enrolledPeople(state).length + siteProjection(state).held;
  const candidate = restoreLocalDeploymentPlan(
    { delivery, capacity: capacity.trim() ? Number(capacity) : NaN, facultyId: "teacher", notes },
    minimumCapacity,
  );
  const saved = !!candidate && JSON.stringify(candidate) === JSON.stringify(state.deploymentPlan);
  const preferredDelivery = state.launch.planning.site.delivery;
  const compatible = !preferredDelivery || preferredDelivery === "both" || preferredDelivery === delivery;
  // The community catalog offers the community's own curriculum.
  const courses = organizationCourses(state, "community");
  const rows = courses
    .filter((course) => (course.title + " " + course.subject).toLowerCase().includes(query.toLowerCase()))
    .map((course) => ({
      id: course.id,
      name: course.title,
      href: "#" + curriculumPath(course.id),
      subject: course.subject,
      version: course.curriculum.published,
      contentCount:
        course.curriculum.versions.find((version) => version.id === course.curriculum.published)?.items.length ?? 0,
      adoption:
        course.id === "digital" && state.deploymentCurriculumVersion !== null
          ? "Version " + state.deploymentCurriculumVersion
          : "Not adopted",
    }));
  return (
    <CatalogPage
      rows={rows}
      query={query}
      onQueryChange={setQuery}
      onOpenCourse={(id) => go(curriculumPath(id))}
      onOpenLibrary={() => go(routes.curriculum.path)}
      onOpenProgram={() => go(routes.program.path)}
      onOpenDeployment={() => go(routes.deployment.path)}
      adoptedVersion={state.deploymentCurriculumVersion}
      adoptionWithdrawn={
        state.deploymentCurriculumVersion !== null &&
        isCurriculumWithdrawn(state.curriculum, state.deploymentCurriculumVersion)
      }
      classVersion={state.classCurriculumVersion}
      availableVersion={state.curriculum.published}
      onAdopt={() => {
        const result = executeObservedCommand(programClassOperations.adoptForDeployment, state, undefined, undefined);
        if (result.status === "applied") update(result.state);
      }}
      onPinClass={() => {
        const result = executeObservedCommand(programClassOperations.pinPilotClass, state, undefined, undefined);
        if (result.status === "applied") update(result.state);
      }}
      onOpenSetup={state.deploymentPlan ? undefined : () => go("/catalog/setup")}
      onOpenLicensing={() => go(routes.siteLicensing.path)}
      onReturnToLaunch={state.launch.opened ? undefined : () => go(routes.launch.path)}
      localConfiguration={{
        delivery,
        capacity,
        notes,
        faculty: instructorFor(state).name,
        facultyHref: "#/people/teacher",
        minimumCapacity,
        saved,
        canSave:
          !!candidate &&
          compatible &&
          !saved &&
          state.deploymentCurriculumVersion !== null &&
          state.classCurriculumVersion !== null,
        onDeliveryChange: setDelivery,
        onCapacityChange: setCapacity,
        onNotesChange: setNotes,
        onSave: () => {
          if (candidate && compatible) update(saveLocalDeploymentPlan(state, candidate));
        },
      }}
    />
  );
}
