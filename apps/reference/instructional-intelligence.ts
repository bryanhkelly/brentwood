import { attendanceCells } from "./class-instruction-state.ts";
import { assignmentSubmission, releasedGrade } from "./assignment-state.ts";
import { practiceCurriculumVersion, practiceMeetings } from "./educator-state.ts";
import { aggregateParticipantEvidence } from "./participant-intelligence.ts";
import { enrolledPeople, pilotCompletionConfirmed, type PilotState } from "./state.ts";
import { teachingPortfolio, teachingWork, type TeachingRole } from "./teaching-state.ts";
import { meetings } from "../../src/reference/fixtures/pilot-teaching.ts";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning.ts";
import { demoOfferings } from "./ecosystem-state.ts";

export type InstructionalMeasure = { id: string; label: string; value: number | null; definition: string };
export function instructionalEvidence(state: PilotState, role: TeachingRole, classId: string) {
  const entry = teachingPortfolio(state, role).find((item) => item.id === classId);
  if (!entry) return undefined;
  const work = teachingWork(state, role).filter((item) => item.classId === classId);
  const roster = enrolledPeople(state);
  const pilot = role === "teaching" && classId === pilotClass.id;
  const secondary = role === "teaching" && classId === "demo-secondary";
  const practice = role === "practice" ? state.practice.offerings.find((item) => item.id === classId) : undefined;
  const attendance = pilot
    ? meetings.map((meeting) => ({
        id: meeting.id,
        label: meeting.label,
        values: roster.map((person) => attendanceCells(state)[person.id + ":" + meeting.id]),
      }))
    : practice?.registered && practice.status === "published"
      ? practiceMeetings(practice.start).map((meeting) => ({
          id: meeting.id,
          label: meeting.label,
          values: [practice.attendance[meeting.id]],
        }))
      : [];
  const sessions = attendance.map((row) => ({
    id: row.id,
    label: row.label,
    present: row.values.filter((value) => value === "present" || value === "late").length,
    absent: row.values.filter((value) => value === "absent").length,
    excused: row.values.filter((value) => value === "excused").length,
    unrecorded: row.values.filter((value) => !value).length,
  }));
  const recorded = sessions.reduce((sum, row) => sum + row.present + row.absent + row.excused, 0);
  const attended = sessions.reduce((sum, row) => sum + row.present, 0);
  const assigned = pilot
    ? state.assignments
        .filter((row) => row.state === "published")
        .flatMap((row) =>
          roster.map((person) => ({
            submission: assignmentSubmission(row, person.id),
            grade: releasedGrade(row, person.id),
          })),
        )
    : [];
  const submitted = assigned.filter((row) => !!row.submission.response || !!row.submission.priorAttempts?.length);
  const grades = assigned.filter((row) => !!row.grade);
  const feedback = grades.filter((row) => !!row.grade?.feedback.trim());
  const secondaryLessons = demoOfferings.find((row) => row.id === classId)?.lessons ?? [];
  const practiceItems =
    practice && practiceCurriculumVersion(practice, state.educatorCurriculum, state.educatorAuthoredCourses)?.items;
  const complete = pilot
    ? Number(pilotLessons.every((lesson) => state.completed.includes(lesson.id)))
    : secondary
      ? Number(
          !!state.ecosystem[classId] &&
            secondaryLessons.length > 0 &&
            secondaryLessons.every((lesson) => state.ecosystem[classId]!.includes(lesson)),
        )
      : practice?.registered && practiceItems?.length
        ? Number(practiceItems.every((item) => practice.completedActivityIds?.includes(item.id)))
        : null;
  const participant = aggregateParticipantEvidence(state.participantIntelligence, state.personalLearning, [classId]);
  const metric = (id: string, label: string, value: number | null, definition: string): InstructionalMeasure => ({
    id,
    label,
    value,
    definition,
  });
  const measures = [
    metric("registrations", "Registrations", entry.learners, "Registration records for this assigned class."),
    metric("work", "Open teaching work", work.length, "Outstanding instructional work linked to this class."),
    metric(
      "attendance",
      "Attended session records",
      attendance.length ? attended : null,
      "Present or late outcomes; unrecorded sessions are not absences.",
    ),
    metric(
      "recorded",
      "Recorded attendance outcomes",
      attendance.length ? recorded : null,
      "Present, late, absent or excused records for this class.",
    ),
    metric(
      "submitted",
      "Submitted learner assignments",
      pilot ? submitted.length : null,
      "Learner-assignment pairs with recorded current or prior submission.",
    ),
    metric(
      "released",
      "Released assignment results",
      pilot ? grades.length : secondary && entry.learners ? Number(!!state.academicRecord.releasedGrade) : null,
      "Latest released result per learner-assignment pair; secondary academic results counted separately.",
    ),
    metric(
      "teacher-feedback",
      "Released teacher feedback",
      pilot ? feedback.length : null,
      "Learner-assignment pairs with nonempty feedback on their latest released result.",
    ),
    metric(
      "activity-completion",
      "Represented learners completing all activities",
      complete,
      pilot
        ? "Only the represented pilot learner has connected activity-completion evidence; not a class-wide completion count."
        : "Completed required activities for the represented learner; not a reviewed outcome.",
    ),
    metric(
      "reviewed",
      "Recorded reviewed outcomes",
      pilot
        ? Number(pilotCompletionConfirmed(state))
        : secondary && entry.learners
          ? Number(!!state.academicRecord.officialGrade)
          : null,
      "Recorded pilot completion or official secondary grade; absent outcome evidence is not inferred.",
    ),
    metric(
      "learner-feedback",
      "Consenting learners providing class feedback",
      participant.feedback,
      "Optional class reflections are withheld below five consenting enrolled contributors. No individual reflection is disclosed.",
    ),
  ];
  return { entry, measures, sessions, work };
}
