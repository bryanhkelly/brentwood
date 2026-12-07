// Fictional secondary academy records. No accreditation or real-world credit is represented.
export const academicAssessments = [
  { id: "orientation", title: "Orientation reflection", lesson: "Orientation", max: 100 },
  { id: "planning", title: "Academic planning portfolio", lesson: "Academic planning", max: 100 },
] as const;

export type AcademicRecord = {
  scores: Record<string, string>;
  released: boolean;
  reportCard: boolean;
  transcript: boolean;
};

export const initialAcademicRecord: AcademicRecord = {
  scores: {},
  released: false,
  reportCard: false,
  transcript: false,
};

export function validAcademicScore(value: unknown): value is string {
  return typeof value === "string" && /^\d{1,3}$/.test(value) && Number(value) <= 100;
}

export function academicReady(record: AcademicRecord, completed?: readonly string[]) {
  return academicAssessments.every(
    (item) => completed?.includes(item.lesson) && validAcademicScore(record.scores[item.id]),
  );
}

export function academicResult(record: AcademicRecord) {
  if (!academicAssessments.every((item) => validAcademicScore(record.scores[item.id]))) return null;
  return (
    academicAssessments.reduce((sum, item) => sum + Number(record.scores[item.id]), 0) / academicAssessments.length
  );
}

export function changeAcademicRecord(
  record: AcademicRecord,
  completed: readonly string[] | undefined,
  action: "save" | "release" | "report" | "transcript",
  scores: Record<string, string> = {},
): AcademicRecord {
  if (!completed) return record;
  if (action === "save" && !record.released) {
    if (!academicAssessments.every((item) => !scores[item.id] || validAcademicScore(scores[item.id]))) return record;
    return {
      ...record,
      scores: Object.fromEntries(academicAssessments.map((item) => [item.id, scores[item.id] ?? ""])),
    };
  }
  if (!academicReady(record, completed)) return record;
  if (action === "release" && !record.released) return { ...record, released: true };
  if (action === "report" && record.released && !record.reportCard) return { ...record, reportCard: true };
  if (action === "transcript" && record.reportCard && !record.transcript) return { ...record, transcript: true };
  return record;
}

export function restoreAcademicRecord(raw: unknown, completed?: readonly string[]): AcademicRecord {
  if (!completed || !raw || typeof raw !== "object") return initialAcademicRecord;
  const value = raw as Partial<AcademicRecord>;
  const scores = Object.fromEntries(
    academicAssessments.flatMap((item) => {
      const score = value.scores?.[item.id];
      return validAcademicScore(score) || score === "" ? [[item.id, score]] : [];
    }),
  );
  const record = { ...initialAcademicRecord, scores };
  const released = value.released === true && academicReady(record, completed);
  const reportCard = released && value.reportCard === true;
  return { ...record, released, reportCard, transcript: reportCard && value.transcript === true };
}

export function academicGradeRows(record: AcademicRecord) {
  if (!record.released) return [];
  return academicAssessments.map((item) => ({
    id: "secondary-" + item.id,
    title: item.title,
    className: "Secondary Academy",
    detail: "Fictional academic assessment",
    releasedResult: record.scores[item.id] + " / " + item.max,
  }));
}

export function academicRecordRows(record: AcademicRecord, kind: "records" | "reportCards") {
  if (!(kind === "records" ? record.transcript : record.reportCard)) return [];
  const result = academicResult(record);
  if (result === null) return [];
  return [
    {
      id: kind === "records" ? "secondary-transcript" : "secondary-report-card",
      title: kind === "records" ? "Secondary Academy transcript" : "Secondary Academy report card",
      period: "December 2026",
      detail: "Academic planning · Fictional reference record",
      result: result + "% · " + (result >= 60 ? "0.5 example credits earned" : "0 example credits earned"),
      status: { label: kind === "records" ? "Issued" : "Released", tone: "success" as const },
    },
  ];
}
