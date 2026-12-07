import { academicGradeRows, academicRecordRows } from "./academic-state.ts";
import { releasedGrade } from "./assignment-state.ts";
import { ecosystemOfferings } from "./ecosystem-state.ts";
import { credentialProjection, type PilotState } from "./state.ts";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning.ts";

/** Export only the current fictional learner's own learning evidence and released results. */
export function learnerDataExport(state: PilotState) {
  return {
    schemaVersion: 1,
    environment: "Fictional demonstration — not an official academic record",
    learnerId: "alex",
    classes: [
      {
        id: pilotClass.id,
        title: pilotClass.title,
        completed: state.completed,
      },
      ...ecosystemOfferings(state.networkDistribution, state.curriculum.versions)
        .filter((offering) => Object.hasOwn(state.ecosystem, offering.id))
        .map((offering) => ({
          id: offering.id,
          title: offering.title,
          completed: state.ecosystem[offering.id],
        })),
    ],
    notes: pilotLessons
      .filter((lesson) => Object.hasOwn(state.notes, lesson.id))
      .map((lesson) => ({ lessonId: lesson.id, title: lesson.title, body: state.notes[lesson.id] })),
    submissions: state.assignments
      .filter((record) => record.state === "published" && !!record.response)
      .map((record) => {
        const grade = releasedGrade(record);
        return {
          id: record.id,
          title: record.title,
          response: record.response,
          ...(grade ? { releasedResult: { points: grade.points, max: record.max, feedback: grade.feedback } } : {}),
        };
      }),
    assessments:
      state.assessment.attempt === "submitted"
        ? [
            {
              response: state.assessment.response,
              ...(state.assessment.released ? { releasedResult: state.assessment.score } : {}),
            },
          ]
        : [],
    academicGrades: academicGradeRows(state.academicRecord),
    reportCards: academicRecordRows(state.academicRecord, "reportCards"),
    transcripts: academicRecordRows(state.academicRecord, "records"),
    credentials: credentialProjection(state),
  };
}
