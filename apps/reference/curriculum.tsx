import { useState } from "react";
import { Button, CurriculumLibraryPage, Notice, PageFrame, PageHeader } from "@becomuna/brentwood";
import { Editor } from "../../src/reference/fixtures/editor-studio-example";
import { createAuthoredCourse } from "../../src/reference/fixtures/curriculum-state";
import { curriculumPath, routes } from "./routes";
import type { PilotState } from "./state";

export function CurriculumExperience({
  state,
  update,
  go,
  id,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  id?: string;
}) {
  const [query, setQuery] = useState("");
  const courses = [
    {
      id: "digital",
      code: "DIGITAL",
      title: "AI & Digital Skills",
      subject: "Digital literacy",
      curriculum: state.curriculum,
    },
    ...state.authoredCourses,
  ];
  if (id) {
    const course = courses.find((item) => item.id === id);
    if (!course)
      return (
        <PageFrame>
          <PageHeader
            title="Course unavailable"
            actions={<Button onClick={() => go(routes.curriculum.path)}>Curriculum library</Button>}
          />
          <Notice>That fictional course does not exist.</Notice>
        </PageFrame>
      );
    return (
      <Editor
        key={course.id}
        snapshot={course.curriculum}
        courseTitle={course.title}
        onBack={() => go(routes.curriculum.path)}
        onSnapshotChange={(curriculum) =>
          update(
            id === "digital"
              ? { ...state, curriculum }
              : {
                  ...state,
                  authoredCourses: state.authoredCourses.map((item) =>
                    item.id === id ? { ...item, curriculum } : item,
                  ),
                },
          )
        }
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
          subject: item.subject,
          published: item.curriculum.published,
          items: item.curriculum.draft.length,
        }))}
      existingCodes={courses.map((item) => item.code)}
      query={query}
      onQueryChange={setQuery}
      onOpen={(id) => go(curriculumPath(id))}
      onCreate={(details) => {
        const course = createAuthoredCourse(state.authoredCourses, details);
        if (!course) return;
        update({ ...state, authoredCourses: [...state.authoredCourses, course] });
        go(curriculumPath(course.id));
      }}
    />
  );
}
