import { currentDailyRecords } from "./daily-attendance-state.ts";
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
        attendance: attendanceFor(state, id),
        progress: id === "alex" ? progress(state) : undefined,
        daily: currentDailyRecords(state.dailyAttendance).filter((record) => record.person === id),
      },
    ];
  });
}
