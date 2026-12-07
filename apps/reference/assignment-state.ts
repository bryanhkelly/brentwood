import { activities } from "../../src/reference/fixtures/pilot-teaching.ts";

export type GradeRevision = { revision: number; points: string; feedback: string; released: boolean; reason?: string };
export type AssignmentRecord = {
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

export function releasedGrade(record: AssignmentRecord) {
  return record.grades.filter((grade) => grade.released).at(-1);
}

export function assignmentStatus(record: AssignmentRecord, staff = false) {
  if (record.state === "draft") return "Draft";
  if (staff && record.grades.at(-1) && !record.grades.at(-1)?.released) return "Finalized · not released";
  if (releasedGrade(record)) return "Released";
  return record.response ? "Submitted" : "Assigned";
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

export function submitAssignment(records: AssignmentRecord[], id: string, response: string) {
  return changeAssignment(records, id, (record) =>
    record.state === "published" && !record.response && response.trim()
      ? { ...record, response: response.trim().slice(0, 12000) }
      : record,
  );
}

export function finalizeAssignmentGrade(
  records: AssignmentRecord[],
  id: string,
  expectedHead: number,
  points: string,
  feedback: string,
  reason = "",
) {
  return changeAssignment(records, id, (record) => {
    if (
      !record.response ||
      record.state !== "published" ||
      record.grades.length !== expectedHead ||
      !validPoints(points, record.max) ||
      (expectedHead > 0 && !reason.trim())
    )
      return record;
    return {
      ...record,
      grades: [
        ...record.grades,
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

export function releaseAssignmentGrade(records: AssignmentRecord[], id: string, revision: number) {
  return changeAssignment(records, id, (record) => {
    const head = record.grades.at(-1);
    if (!head || head.revision !== revision || head.released) return record;
    return { ...record, grades: record.grades.map((grade) => (grade === head ? { ...grade, released: true } : grade)) };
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

export function restoreAssignments(raw: unknown): AssignmentRecord[] {
  if (!Array.isArray(raw)) return initialAssignments();
  const rows: AssignmentRecord[] = [];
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
    const response =
      item.state === "published" && typeof item.response === "string" && item.response.trim()
        ? item.response.trim().slice(0, 12000)
        : undefined;
    const grades: GradeRevision[] = [];
    if (response && Array.isArray(item.grades)) {
      for (const grade of item.grades) {
        if (
          !grade ||
          grade.revision !== grades.length + 1 ||
          typeof grade.points !== "string" ||
          !validPoints(grade.points, item.max) ||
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
    rows.push({
      id: item.id,
      title: item.title.trim().slice(0, 200),
      instructions: item.instructions.trim().slice(0, 12000),
      ...(validDate(item.dueDate) ? { dueDate: item.dueDate } : {}),
      revision: item.revision,
      state: item.state,
      max: item.max,
      ...(response ? { response } : {}),
      grades,
    });
  }
  return rows.length ? rows : initialAssignments();
}
