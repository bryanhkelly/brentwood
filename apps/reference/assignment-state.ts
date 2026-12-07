import { activities, learners } from "../../src/reference/fixtures/pilot-teaching.ts";

export type GradeRevision = { revision: number; points: string; feedback: string; released: boolean; reason?: string };
export type AssignmentSubmission = { response?: string; grades: GradeRevision[] };
export type AssignmentRecord = {
  otherSubmissions?: Record<string, AssignmentSubmission>;
  id: string;
  title: string;
  instructions: string;
  dueDate?: string;
  revision: number;
  state: "draft" | "published";
  max: number;
  response?: string;
  grades: GradeRevision[];
};

export function initialAssignments(): AssignmentRecord[] {
  return activities.map((item) => ({
    id: item.id,
    title: item.label,
    instructions: "Explain your approach and supporting evidence for " + item.label.toLowerCase() + ".",
    ...(item.dueDate ? { dueDate: item.dueDate } : {}),
    revision: 1,
    state: "published",
    max: item.max,
    ...(item.id !== "a3" ? { response: "I compared independent sources and checked their evidence." } : {}),
    ...(item.id === "a3"
      ? {}
      : {
          otherSubmissions: Object.fromEntries(
            learners.slice(1).map((learner, index) => [
              learner.id,
              {
                response: "I reviewed the publisher and compared the evidence with another source.",
                grades: [
                  {
                    revision: 1,
                    points: item.id === "a1" ? String(17 - index) : index === 1 ? "0" : String(8 - index),
                    feedback: "Reviewed the evidence and reasoning.",
                    released: item.id === "a1",
                  },
                ],
              },
            ]),
          ),
        }),
    grades:
      item.id === "a3"
        ? []
        : [
            {
              revision: 1,
              points: item.id === "a1" ? "18" : "9",
              feedback: "Good evidence review.",
              released: item.id === "a1",
            },
          ],
  }));
}

export function assignmentSubmission(record: AssignmentRecord, learnerId = "alex"): AssignmentSubmission {
  return learnerId === "alex" ? record : (record.otherSubmissions?.[learnerId] ?? { grades: [] });
}

export function releasedGrade(record: AssignmentRecord, learnerId = "alex") {
  return assignmentSubmission(record, learnerId).grades.filter((grade) => grade.released).at(-1);
}

export function assignmentStatus(record: AssignmentRecord, staff = false, learnerId = "alex") {
  if (record.state === "draft") return "Draft";
  const submission = assignmentSubmission(record, learnerId);
  if (staff && submission.grades.at(-1) && !submission.grades.at(-1)?.released) return "Finalized · not released";
  if (releasedGrade(record, learnerId)) return "Released";
  return submission.response ? "Submitted" : "Assigned";
}

export function validPoints(value: string, max: number) {
  return /^(?:0|[1-9]\d{0,11})(?:\.\d{1,6})?$/.test(value) && Number(value) <= max;
}

function validDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value));
}

export function saveAssignmentDraft(
  records: AssignmentRecord[],
  details: { title: string; instructions: string; dueDate?: string; max: number },
  id?: string,
  expectedRevision?: number,
): AssignmentRecord[] {
  if (
    !details.title.trim() ||
    !details.instructions.trim() ||
    !Number.isFinite(details.max) ||
    details.max < 0 ||
    details.max > 10000 ||
    (details.dueDate && !validDate(details.dueDate))
  )
    return records;
  const prior = records.find((record) => record.id === id);
  if (id && (!prior || prior.state !== "draft" || prior.revision !== expectedRevision)) return records;
  const record: AssignmentRecord = {
    id: id ?? "a" + (Math.max(0, ...records.map((item) => Number(item.id.slice(1)))) + 1),
    title: details.title.trim().slice(0, 200),
    instructions: details.instructions.trim().slice(0, 12000),
    ...(details.dueDate ? { dueDate: details.dueDate } : {}),
    max: details.max,
    revision: (prior?.revision ?? 0) + 1,
    state: "draft",
    grades: [],
  };
  return prior ? records.map((item) => (item.id === id ? record : item)) : [...records, record];
}

export function publishAssignment(records: AssignmentRecord[], id: string, expectedRevision: number) {
  return changeAssignment(records, id, (record) =>
    record.state === "draft" && record.revision === expectedRevision ? { ...record, state: "published" } : record,
  );
}

// The owning reference workflow supplies the current enrolled learner IDs.
function changeSubmission(
  records: AssignmentRecord[],
  id: string,
  learnerId: string,
  allowedLearners: readonly string[],
  change: (submission: AssignmentSubmission, record: AssignmentRecord) => AssignmentSubmission,
) {
  if (!allowedLearners.includes(learnerId)) return records;
  return changeAssignment(records, id, (record) => {
    if (record.state !== "published") return record;
    const prior = assignmentSubmission(record, learnerId);
    const next = change(prior, record);
    if (next === prior) return record;
    return learnerId === "alex"
      ? { ...record, response: next.response, grades: next.grades }
      : { ...record, otherSubmissions: { ...record.otherSubmissions, [learnerId]: next } };
  });
}

export function submitAssignment(
  records: AssignmentRecord[],
  id: string,
  response: string,
  learnerId = "alex",
  allowedLearners: readonly string[] = ["alex"],
) {
  return changeSubmission(records, id, learnerId, allowedLearners, (submission) =>
    !submission.response && response.trim()
      ? { ...submission, response: response.trim().slice(0, 12000) }
      : submission,
  );
}

export function finalizeAssignmentGrade(
  records: AssignmentRecord[],
  id: string,
  expectedHead: number,
  points: string,
  feedback: string,
  reason = "",
  learnerId = "alex",
  allowedLearners: readonly string[] = ["alex"],
) {
  return changeSubmission(records, id, learnerId, allowedLearners, (submission, record) => {
    if (
      !submission.response ||
      submission.grades.length !== expectedHead ||
      !validPoints(points, record.max) ||
      (expectedHead > 0 && !reason.trim())
    )
      return submission;
    return {
      ...submission,
      grades: [
        ...submission.grades,
        {
          revision: expectedHead + 1,
          points,
          feedback: feedback.trim().slice(0, 4000),
          released: false,
          ...(reason.trim() ? { reason: reason.trim().slice(0, 1000) } : {}),
        },
      ],
    };
  });
}

export function releaseAssignmentGrade(
  records: AssignmentRecord[],
  id: string,
  revision: number,
  learnerId = "alex",
  allowedLearners: readonly string[] = ["alex"],
) {
  return changeSubmission(records, id, learnerId, allowedLearners, (submission) => {
    const head = submission.grades.at(-1);
    if (!head || head.revision !== revision || head.released) return submission;
    return {
      ...submission,
      grades: submission.grades.map((grade) => (grade === head ? { ...grade, released: true } : grade)),
    };
  });
}

function changeAssignment(
  records: AssignmentRecord[],
  id: string,
  change: (record: AssignmentRecord) => AssignmentRecord,
) {
  const record = records.find((item) => item.id === id);
  if (!record) return records;
  const next = change(record);
  return next === record ? records : records.map((item) => (item.id === id ? next : item));
}

function restoreSubmission(raw: unknown, max: number): AssignmentSubmission {
  if (!raw || typeof raw !== "object") return { grades: [] };
  const value = raw as Partial<AssignmentSubmission>;
  const response = typeof value.response === "string" ? value.response.trim().slice(0, 12000) : "";
  const grades: GradeRevision[] = [];
  if (response && Array.isArray(value.grades)) {
    for (const grade of value.grades) {
      if (
        !grade ||
        grade.revision !== grades.length + 1 ||
        typeof grade.points !== "string" ||
        !validPoints(grade.points, max) ||
        typeof grade.feedback !== "string"
      )
        break;
      grades.push({
        revision: grade.revision,
        points: grade.points,
        feedback: grade.feedback.slice(0, 4000),
        released: grade.released === true,
        ...(typeof grade.reason === "string" && grade.reason.trim() ? { reason: grade.reason.slice(0, 1000) } : {}),
      });
    }
  }
  return { ...(response ? { response } : {}), grades };
}

export function restoreAssignments(
  raw: unknown,
  allowedLearners: readonly string[] = learners.map((learner) => learner.id),
): AssignmentRecord[] {
  if (!Array.isArray(raw)) return initialAssignments();
  const rows: AssignmentRecord[] = [];
  const originalFixtures = initialAssignments();
  for (const item of raw) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !/^a[1-9]\d*$/.test(item.id) ||
      rows.some((record) => record.id === item.id) ||
      typeof item.title !== "string" ||
      !item.title.trim() ||
      typeof item.instructions !== "string" ||
      !item.instructions.trim() ||
      !Number.isSafeInteger(item.revision) ||
      item.revision < 1 ||
      !Number.isFinite(item.max) ||
      item.max < 0 ||
      item.max > 10000 ||
      !["draft", "published"].includes(item.state)
    )
      continue;
    const submission = item.state === "published" ? restoreSubmission(item, item.max) : { grades: [] };
    const otherSubmissions: Record<string, AssignmentSubmission> = {};
    if (item.state === "published") {
      // Legacy demo saves contained only Alex's submission. Recover the other original synthetic fixture
      // submissions, not arbitrary scores or new assignments, when upgrading that snapshot.
      const fixture = originalFixtures.find((record) => record.id === item.id && record.max === item.max);
      const source =
        item.otherSubmissions && typeof item.otherSubmissions === "object"
          ? item.otherSubmissions
          : fixture?.otherSubmissions;
      for (const learnerId of allowedLearners.filter((id) => id !== "alex")) {
        const restored = restoreSubmission(source?.[learnerId], item.max);
        if (restored.response) otherSubmissions[learnerId] = restored;
      }
    }
    rows.push({
      id: item.id,
      title: item.title.trim().slice(0, 200),
      instructions: item.instructions.trim().slice(0, 12000),
      ...(validDate(item.dueDate) ? { dueDate: item.dueDate } : {}),
      revision: item.revision,
      state: item.state,
      max: item.max,
      ...submission,
      ...(Object.keys(otherSubmissions).length ? { otherSubmissions } : {}),
    });
  }
  return rows.length ? rows : initialAssignments();
}
