import { executeObservedCommand } from "./observed-command";
import { useState } from "react";
import { Button, CurriculumLibraryPage, Notice, PageFrame, PageHeader } from "@becomuna/brentwood";
import { useReferenceCollectionView } from "./collection-view";
import { CurriculumEditorRoute } from "./administration-pages";
import {
  createAuthoredCourse,
  type CurriculumEditorAction,
  type CurriculumSnapshot,
} from "../../src/reference/fixtures/curriculum-state";
import { curriculumOperations as operations } from "./curriculum-operations";
import { curriculumLibraryPath, curriculumPath, educatorCoursePath, routes } from "./routes";
import { courseOrganization, organizationCourses, type PilotState } from "./state";
import { findOrganization } from "./institution-state";

export const primaryEducatorCourse = "ai-business-curriculum";

export function educatorCourses(state: PilotState) {
  return [
    {
      id: primaryEducatorCourse,
      code: "AI-BUSINESS",
      title: "AI for Small Business",
      subject: "Technology",
      curriculum: state.educatorCurriculum,
    },
    ...state.educatorAuthoredCourses,
  ];
}

export function CurriculumExperience({
  state,
  update,
  go,
  id,
  educator = false,
  organizationId = "community",
  manages,
  paneSize,
  onPaneSizeChange,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  id?: string;
  educator?: boolean;
  /** The organization whose institutional library is open; a course record uses its own organization. */
  organizationId?: string;
  /** Whether the acting identity administers an organization's curriculum (institutional libraries only). */
  manages?: (organizationId: string) => boolean;
  paneSize?: "compact" | "standard" | "wide";
  onPaneSizeChange?: (size: "compact" | "standard" | "wide") => void;
}) {
  const [query, setQuery] = useState("");
  const [view, setView] = useReferenceCollectionView("curriculum");
  // A course record belongs to its own organization; a library to the organization of its route.
  const owner = educator ? undefined : ((id ? courseOrganization(state.authoredCourses, id) : organizationId) ?? "");
  const libraryPath = educator ? routes.educatorCurriculum.path : curriculumLibraryPath(owner ?? "community");
  const detailPath = educator ? educatorCoursePath : curriculumPath;
  const owned = educator ? state.educatorAuthoredCourses : state.authoredCourses;
  const courses = educator ? educatorCourses(state) : organizationCourses(state, owner ?? "");
  if (!educator && (!findOrganization(state.institutions, owner ?? "") || !manages?.(owner ?? "")))
    return (
      <PageFrame>
        <PageHeader title="Curriculum unavailable" />
        <Notice tone="attention">
          This curriculum belongs to an organization your active role grants do not administer.
        </Notice>
      </PageFrame>
    );
  function save(curriculum: CurriculumSnapshot) {
    if (educator && id === primaryEducatorCourse) update({ ...state, educatorCurriculum: curriculum });
    else if (!educator && id === "digital") update({ ...state, curriculum });
    else {
      const next = owned.map((item) => (item.id === id ? { ...item, curriculum } : item));
      update(educator ? { ...state, educatorAuthoredCourses: next } : { ...state, authoredCourses: next });
    }
  }
  if (id) {
    const course = courses.find((item) => item.id === id);
    if (!course)
      return (
        <PageFrame>
          <PageHeader
            title="Course unavailable"
            actions={<Button onClick={() => go(libraryPath)}>Curriculum library</Button>}
          />
          <Notice>That course does not exist.</Notice>
        </PageFrame>
      );
    return (
      <CurriculumEditorRoute
        key={course.id}
        snapshot={course.curriculum}
        courseTitle={course.title}
        paneSize={paneSize}
        onPaneSizeChange={onPaneSizeChange}
        onBack={() => go(libraryPath)}
        onCommand={(action: CurriculumEditorAction) => {
          const result =
            action.kind === "save"
              ? executeObservedCommand(operations.saveDraft, course.curriculum, { items: action.items }, undefined)
              : action.kind === "review"
                ? executeObservedCommand(operations.review, course.curriculum, { decision: action.decision }, undefined)
                : action.kind === "publish"
                  ? executeObservedCommand(operations.publish, course.curriculum, undefined, undefined)
                  : executeObservedCommand(
                      operations.withdraw,
                      course.curriculum,
                      { reason: action.reason },
                      undefined,
                    );
          if (result.status === "rejected") return result.error.message;
          if (result.status === "applied") save(result.state);
        }}
      />
    );
  }
  return (
    <CurriculumLibraryPage
      view={view}
      onViewChange={setView}
      rows={courses
        .filter((item) =>
          (item.title + " " + item.code + " " + item.subject).toLowerCase().includes(query.toLowerCase()),
        )
        .map((item) => ({
          id: item.id,
          code: item.code,
          title: item.title,
          href: "#" + detailPath(item.id),
          subject: item.subject,
          published: item.curriculum.published,
          items: item.curriculum.draft.length,
        }))}
      existingCodes={[
        ...(educator ? courses : [...organizationCourses(state, "community"), ...owned]).map((item) => item.code),
      ]}
      query={query}
      onQueryChange={setQuery}
      onOpen={(id) => go(detailPath(id))}
      onCreate={(details) => {
        if (courses.some((item) => item.code.toLowerCase() === details.code.trim().toLowerCase())) return;
        const course = createAuthoredCourse(owned, educator ? details : { ...details, organizationId: owner });
        if (!course) return;
        update(
          educator
            ? { ...state, educatorAuthoredCourses: [...owned, course] }
            : { ...state, authoredCourses: [...owned, course] },
        );
        go(detailPath(course.id));
      }}
    />
  );
}
