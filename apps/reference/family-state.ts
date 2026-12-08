import { currentDailyRecords } from "./daily-attendance-state.ts";
import { releasedGrade } from "./assignment-state.ts";
import { attendanceFor, enrolledPeople, progress, type PilotState } from "./state.ts";

/** Explicit fictional guardian relationship. Never infer family membership from surnames or a class roster. */
const authorizedLearners = ["alex", "jordan"] as const;

export function familyStudentEvidence(state: PilotState) {
  const roster = enrolledPeople(state);
  return authorizedLearners.flatMap((id) => {
    const learner = roster.find((person) => person.id === id);
    if (!learner) return [];
    return [
      {
        id,
        name: learner.label,
        detail: learner.detail,
        attendance: attendanceFor(state, id),
        progress: id === "alex" ? progress(state) : undefined,
        daily: currentDailyRecords(state.dailyAttendance).filter((record) => record.person === id),
        results: state.assignments.flatMap((assignment) => {
          const grade = assignment.state === "published" ? releasedGrade(assignment, id) : undefined;
          return grade
            ? [
                {
                  id: assignment.id,
                  title: assignment.title,
                  points: grade.points,
                  max: assignment.max,
                  feedback: grade.feedback,
                },
              ]
            : [];
        }),
      },
    ];
  });
}
