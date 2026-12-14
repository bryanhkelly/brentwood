import { useState } from "react";
import { Button, CurriculumLibraryPage, Notice, PageFrame, PageHeader } from "@becomuna/brentwood";
import { Editor } from "../../src/reference/fixtures/editor-studio-example";
import { createAuthoredCourse, type CurriculumSnapshot } from "../../src/reference/fixtures/curriculum-state";
import { curriculumPath, educatorCoursePath, routes } from "./routes";
import type { PilotState } from "./state";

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
  paneSize,
  onPaneSizeChange,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  id?: string;
  educator?: boolean;
  organizationId?: string;
  paneSize?: "compact" | "standard" | "wide";
  onPaneSizeChange?: (size: "compact" | "standard" | "wide") => void;
}) {
  const [query, setQuery] = useState("");
  const organizationQuery = !educator && organizationId !== "community" ? "?organization=" + organizationId : "";
  const libraryPath = educator ? routes.educatorCurriculum.path : routes.curriculum.path + organizationQuery;
  const detailPath = educator ? educatorCoursePath : (id: string) => curriculumPath(id) + organizationQuery;
  const owned = educator
    ? state.educatorAuthoredCourses
    : state.authoredCourses.filter((item) => item.organizationId === organizationId);
  const courses = educator
    ? educatorCourses(state)
    : [
        ...(organizationId === "community"
          ? [
              {
                id: "digital",
                organizationId: "community",
                code: "DIGITAL",
                title: "AI & Digital Skills",
                subject: "Digital literacy",
                curriculum: state.curriculum,
              },
            ]
          : []),
        ...owned,
      ];
  function save(curriculum: CurriculumSnapshot) {
    if (educator && id === primaryEducatorCourse) update({ ...state, educatorCurriculum: curriculum });
    else if (!educator && id === "digital") update({ ...state, curriculum });
    else {
      const next = (educator ? state.educatorAuthoredCourses : state.authoredCourses).map((item) =>
        item.id === id ? { ...item, curriculum } : item,
      );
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
      <Editor
        key={course.id}
        snapshot={course.curriculum}
        courseTitle={course.title}
        paneSize={paneSize}
        onPaneSizeChange={onPaneSizeChange}
        onBack={() => go(libraryPath)}
        onSnapshotChange={save}
      />
    );
  }
  return (
    <CurriculumLibraryPage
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
      existingCodes={courses.map((item) => item.code)}
      query={query}
      onQueryChange={setQuery}
      onOpen={(id) => go(detailPath(id))}
      onCreate={(details) => {
        if (courses.some((item) => item.code.toLowerCase() === details.code.trim().toLowerCase())) return;
        const course = createAuthoredCourse(educator ? owned : state.authoredCourses, {
          ...details,
          organizationId,
        });
        if (!course) return;
        update(
          educator
            ? { ...state, educatorAuthoredCourses: [...owned, course] }
            : { ...state, authoredCourses: [...state.authoredCourses, course] },
        );
        go(detailPath(course.id));
      }}
    />
  );
}
