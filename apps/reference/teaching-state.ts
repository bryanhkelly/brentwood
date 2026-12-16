import { academicAssessments, academicReady, validAcademicScore } from "./academic-state.ts";
import { assessmentTitle } from "./assessment-state.ts";
import { assignmentSubmission } from "./assignment-state.ts";
import { demoOfferings, publicLearningPath } from "./ecosystem-state.ts";
import { programRegistrationCount, referenceOfferings } from "./reference-offerings.ts";

import {
  educatorClassPath,
  messageThreadPath,
  personRecordPath,
  routes,
  staffClassPath,
  teacherAssignmentPath,
} from "./routes.ts";
import { conversationRecords } from "./workspace-record-index.ts";
import { visibleConversations } from "./class-instruction-state.ts";
import { unreadPosts } from "./message-state.ts";
import { enrolledPeople, pilotSessionCoverage, siteLabel, siteProjection, type PilotState } from "./state.ts";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning.ts";

export type TeachingRole = "teaching" | "practice";
export type TeachingEntry = {
  id: string;
  title: string;
  description: string;
  path: string;
  learners: number;
  status: string;
};

export function teachingPortfolio(state: PilotState, role: TeachingRole): TeachingEntry[] {
  if (role === "practice") {
    return state.practice.offerings.map((item) => ({
      id: item.id,
      title: item.title,
      description: siteLabel(state, item.site) + " · Curriculum version " + item.version,
      path: item.status === "published" ? educatorClassPath(item.id, "delivery") : routes.offerings.path,
      learners: Number(item.registered),
      status: item.status,
    }));
  }
  const secondary = demoOfferings.find((item) => item.id === "demo-secondary")!;
  return [
    {
      id: pilotClass.id,
      title: pilotClass.title,
      description: siteProjection(state).site + " · " + pilotClass.delivery + " · Noncredit",
      path: staffClassPath(pilotClass.id, "instructor"),
      learners: enrolledPeople(state).length,
      status: "In progress",
    },
    {
      id: secondary.id,
      title: secondary.title,
      description: secondary.organization + " · " + secondary.delivery + " · Credit",
      path: staffClassPath(secondary.id, "instructor"),
      learners: Number(Object.hasOwn(state.ecosystem, secondary.id)),
      status: state.academicRecord.released ? "Results released" : "Assigned",
    },
    ...referenceOfferings(state)
      .filter((offering) => offering.id.startsWith("program-"))
      .map((offering) => ({
        id: offering.id,
        title: offering.title,
        description:
          offering.site + " · " + offering.delivery + " · Curriculum version " + String(offering.curriculumVersion),
        path: publicLearningPath(offering.id),
        learners: programRegistrationCount(state, offering.id),
        status:
          offering.registrationOpen === false ? "Published · registration closed" : "Published · registration open",
      })),
  ];
}

export type TeachingWork = {
  id: string;
  title: string;
  detail: string;
  category: "Grading" | "Assessment" | "Attendance" | "Communication" | "Preparation" | "Conferences";
  classId?: string;
  path: string;
};

export function teachingWork(state: PilotState, role: TeachingRole): TeachingWork[] {
  const work: TeachingWork[] = [];
  if (role === "practice") {
    for (const item of state.practice.offerings) {
      if (item.status === "approved") {
        work.push({
          id: item.id + "-publish",
          title: "Publish " + item.title,
          detail: "The host site approved this Class proposal.",
          category: "Preparation",
          classId: item.id,
          path: routes.offerings.path,
        });
      }
    }
    return work;
  }
  for (const record of state.assignments) {
    if (record.state === "draft") {
      work.push({
        id: record.id,
        title: "Prepare " + record.title,
        detail: pilotClass.title + " · Assignment draft",
        category: "Preparation",
        classId: pilotClass.id,
        path: teacherAssignmentPath(record.id),
      });
      continue;
    }
    for (const learner of enrolledPeople(state)) {
      const submission = assignmentSubmission(record, learner.id);
      const grade = submission.grades.at(-1);
      const pending = submission.response && !grade;
      const unreleased = grade && !grade.released;
      if (!pending && !unreleased) continue;
      work.push({
        id: learner.id === "alex" ? record.id : record.id + ":" + learner.id,
        title: (pending ? "Grade " : "Release grade: ") + record.title,
        detail: pilotClass.title + " · " + learner.label,
        category: "Grading",
        classId: pilotClass.id,
        path: teacherAssignmentPath(record.id, learner.id),
      });
    }
  }
  const assessment = state.assessment;
  if (assessment.attempt === "submitted" && !assessment.released && assessment.review !== "rejected") {
    const action = !assessment.finalized
      ? "Score and finalize"
      : assessment.review !== "accepted"
        ? "Review result"
        : !assessment.adopted
          ? "Adopt result"
          : "Release result";
    work.push({
      id: "pilot-assessment",
      title: action + ": " + assessmentTitle,
      detail: pilotClass.title + " · Alex Morgan",
      category: "Assessment",
      classId: pilotClass.id,
      path: routes.scoring.path,
    });
  }
  const secondaryProgress = state.ecosystem["demo-secondary"];
  const missingAcademicScores = academicAssessments.filter(
    (item) => secondaryProgress?.includes(item.lesson) && !validAcademicScore(state.academicRecord.scores[item.id]),
  );
  if (!state.academicRecord.released && missingAcademicScores.length) {
    work.push({
      id: "secondary-grade",
      title: "Evaluate Secondary Academy learning evidence",
      detail: missingAcademicScores.length + " completed activities without scores.",
      category: "Grading",
      classId: "demo-secondary",
      path: "/assessment-scoring/demo-secondary",
    });
  }
  if (!state.academicRecord.released && academicReady(state.academicRecord, secondaryProgress)) {
    work.push({
      id: "secondary-release",
      title: "Release Secondary Academy results",
      detail: "Required academic evidence and scores are recorded.",
      category: "Grading",
      classId: "demo-secondary",
      path: "/assessment-scoring/demo-secondary",
    });
  }
  const unrecorded = pilotSessionCoverage(state, "m3")?.unrecorded ?? 0;
  if (unrecorded) {
    work.push({
      id: "pilot-attendance",
      title: "Record session attendance",
      detail: pilotClass.title + " · " + unrecorded + " learners without a recorded outcome",
      category: "Attendance",
      classId: pilotClass.id,
      path: staffClassPath(pilotClass.id, "instructor", "attendance"),
    });
  }
  for (const booking of state.conferences.bookings.filter((item) => item.state === "booked")) {
    if (booking.preparation) continue;
    work.push({
      id: booking.id,
      title: "Prepare booked conference",
      detail: "Review and prepare the confirmed conference.",
      category: "Conferences",
      path: routes.conferences.path,
    });
  }
  // Unread learner messages in the Classes this workspace leads.
  for (const { thread, actor } of visibleConversations(state, role)) {
    if (actor.role !== "instructor") continue;
    const unread = unreadPosts(thread, actor);
    if (!unread) continue;
    work.push({
      id: thread.id,
      title: thread.subject,
      detail: unread + " unread learner messages",
      category: "Communication",
      classId: thread.classId,
      path: messageThreadPath(thread.id),
    });
  }
  return work;
}

export function teachingSearch(state: PilotState, role: TeachingRole) {
  const portfolio = teachingPortfolio(state, role);
  return [
    {
      id: "teaching-class-records",
      label: "Teaching classes",
      items: portfolio
        .filter((item, index) => portfolio.findIndex((other) => other.path === item.path) === index)
        .map((item) => ({ path: item.path, label: item.title, detail: item.description })),
    },
    ...(role === "teaching"
      ? [
          {
            id: "teaching-assignment-records",
            label: "Assignments",
            items: state.assignments.map((item) => ({
              path: teacherAssignmentPath(item.id),
              label: item.title,
              detail: pilotClass.title + " · " + item.state,
              keywords: item.instructions,
            })),
          },
          {
            id: "teaching-people-records",
            label: "Assigned learners",
            items: enrolledPeople(state).map((item) => ({
              path: personRecordPath(item.id),
              label: item.label,
              detail: item.detail,
            })),
          },
          {
            id: "teaching-resource-records",
            label: "Instructional resources",
            items: [
              {
                path: staffClassPath(pilotClass.id, "instructor", "resources"),
                label: pilotClass.title + " resources",
                detail: "Class instructional materials",
                keywords: [
                  ...pilotLessons.map((lesson) => lesson.title),
                  ...state.resources.documents
                    .filter((item) => item.owner === "community")
                    .flatMap((item) => item.versions.map((version) => version.title)),
                ].join(" "),
              },
            ],
          },
          {
            id: "teaching-message-records",
            label: "Messages and discussions",
            items: conversationRecords(state, role),
          },
        ]
      : []),
  ];
}
