// Fictional secondary academy records. No accreditation or real-world credit is represented.
export const academicAssessments = [
  { id: "orientation", title: "Orientation reflection", lesson: "Orientation", max: 100 },
  { id: "planning", title: "Academic planning portfolio", lesson: "Academic planning", max: 100 },
] as const;

type Scores = Record<string, string>;
type Grade = { id: string; scores: Scores; result: number };
type Credit = { gradeId: string; amount: number };
type Snapshot = { id: string; gradeId: string; result: number; credits: number; priorIssuanceId?: string };
type Action = "save" | "release" | "reopen" | "cancel" | "adopt" | "credit" | "report" | "transcript";
type Event = { action: Action; scores?: Scores; reason?: string };

export type AcademicRecord = {
  scores: Scores;
  released: boolean;
  reportCard: boolean;
  transcript: boolean;
  releasedGrade: Grade | null;
  officialGrade: Grade | null;
  credit: Credit | null;
  reports: Snapshot[];
  transcripts: Snapshot[];
  history: Event[];
};

export const initialAcademicRecord: AcademicRecord = {
  scores: {},
  released: false,
  reportCard: false,
  transcript: false,
  releasedGrade: null,
  officialGrade: null,
  credit: null,
  reports: [],
  transcripts: [],
  history: [],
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

export function currentAcademicCredit(record: AcademicRecord) {
  return record.officialGrade && record.credit?.gradeId === record.officialGrade.id ? record.credit.amount : 0;
}

export function changeAcademicRecord(
  record: AcademicRecord,
  completed: readonly string[] | undefined,
  action: Action,
  scores: Scores = {},
  reason = "",
): AcademicRecord {
  if (!completed) return record;
  const commit = (patch: Partial<AcademicRecord>, event: Event = { action }): AcademicRecord => ({
    ...record,
    ...patch,
    history: [...record.history, event],
  });
  if (action === "save" && !record.released) {
    if (!academicAssessments.every((item) => !scores[item.id] || validAcademicScore(scores[item.id]))) return record;
    const saved = Object.fromEntries(academicAssessments.map((item) => [item.id, scores[item.id] ?? ""]));
    return commit({ scores: saved }, { action, scores: saved });
  }
  if (action === "reopen" && record.released && reason.trim())
    return commit({ released: false }, { action, reason: reason.trim().slice(0, 2000) });
  if (action === "cancel" && !record.released && record.releasedGrade)
    return commit({ released: true, scores: { ...record.releasedGrade.scores } });
  if (action === "release" && !record.released && academicReady(record, completed)) {
    const result = academicResult(record);
    if (result === null) return record;
    return commit({
      released: true,
      releasedGrade: { id: "grade-" + (record.history.length + 1), scores: { ...record.scores }, result },
    });
  }
  if (
    action === "adopt" &&
    record.released &&
    record.releasedGrade &&
    record.officialGrade?.id !== record.releasedGrade.id
  )
    return commit({ officialGrade: record.releasedGrade });
  const grade = record.officialGrade;
  if (!grade) return record;
  if (action === "credit" && grade.result >= 60 && record.credit?.gradeId !== grade.id)
    return commit({ credit: { gradeId: grade.id, amount: 0.5 } });
  if (action === "report" || action === "transcript") {
    const entries = action === "report" ? record.reports : record.transcripts;
    const prior = entries.at(-1);
    const credits = currentAcademicCredit(record);
    if (prior?.gradeId === grade.id && prior.credits === credits) return record;
    const snapshot: Snapshot = {
      id: action + "-" + (record.history.length + 1),
      gradeId: grade.id,
      result: grade.result,
      credits,
      ...(prior ? { priorIssuanceId: prior.id } : {}),
    };
    return action === "report"
      ? commit({ reportCard: true, reports: [...entries, snapshot] })
      : commit({ transcript: true, transcripts: [...entries, snapshot] });
  }
  return record;
}

export function restoreAcademicRecord(raw: unknown, completed?: readonly string[]): AcademicRecord {
  if (!completed || !raw || typeof raw !== "object") return initialAcademicRecord;
  const value = raw as Partial<AcademicRecord>;
  if (Array.isArray(value.history)) {
    return value.history.reduce((record, event) => {
      if (!event || typeof event !== "object") return record;
      if (event.action === "save" && (!event.scores || typeof event.scores !== "object")) return record;
      // Preserve corrections recorded before a rationale was required, with an explicit legacy marker.
      const reason =
        event.action === "reopen" && event.reason === undefined
          ? "Recorded before correction rationale was captured"
          : event.reason;
      return changeAcademicRecord(record, completed, event.action, event.scores, reason);
    }, initialAcademicRecord);
  }
  // Restore pre-alignment demo records, without inventing an independent credit award.
  const scores = Object.fromEntries(
    academicAssessments.flatMap((item) => {
      const score = value.scores?.[item.id];
      return validAcademicScore(score) || score === "" ? [[item.id, score]] : [];
    }),
  );
  let record = changeAcademicRecord(initialAcademicRecord, completed, "save", scores);
  if (value.released === true) record = changeAcademicRecord(record, completed, "release");
  if (record.released && (value.reportCard === true || value.transcript === true))
    record = changeAcademicRecord(record, completed, "adopt");
  if (value.reportCard === true) record = changeAcademicRecord(record, completed, "report");
  if (value.transcript === true) record = changeAcademicRecord(record, completed, "transcript");
  return record;
}

export function academicGradeRows(record: AcademicRecord) {
  if (!record.releasedGrade) return [];
  const grade = record.releasedGrade;
  return academicAssessments.map((item) => ({
    id: "secondary-" + item.id,
    title: item.title,
    className: "Secondary Academy",
    detail: "Academic assessment",
    releasedResult: grade.scores[item.id] + " / " + item.max,
  }));
}

export function academicRecordRows(record: AcademicRecord, kind: "records" | "reportCards") {
  const entries = kind === "records" ? record.transcripts : record.reports;
  return entries.map((snapshot, index) => {
    const current = index === entries.length - 1;
    return {
      id: snapshot.id,
      title: kind === "records" ? "Secondary Academy transcript" : "Secondary Academy report card",
      period: "December 2026",
      detail: "Academic planning · Revision " + (index + 1),
      result: snapshot.result + "% · " + snapshot.credits + " example credits earned",
      status: current
        ? { label: kind === "records" ? "Issued" : "Released", tone: "success" as const }
        : { label: "Superseded", tone: "neutral" as const },
    };
  });
}
