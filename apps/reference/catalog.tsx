import { useState } from "react";
import { CatalogPage } from "@becomuna/brentwood";
import { adoptCurriculum, pinClassCurriculum, type PilotState } from "./state";
import { curriculumPath, routes } from "./routes";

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
  const courses = [
    { id: "digital", title: "AI & Digital Skills", subject: "Digital literacy", curriculum: state.curriculum },
    ...state.authoredCourses,
  ];
  const rows = courses
    .filter((course) => (course.title + " " + course.subject).toLowerCase().includes(query.toLowerCase()))
    .map((course) => ({
      id: course.id,
      name: course.title,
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
      classVersion={state.classCurriculumVersion}
      availableVersion={state.curriculum.published}
      onAdopt={() => update(adoptCurriculum(state))}
      onPinClass={() => update(pinClassCurriculum(state))}
    />
  );
}
