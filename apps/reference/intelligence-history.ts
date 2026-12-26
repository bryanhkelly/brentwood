import { displayDate } from "./dates.ts";
/** Immutable fictional closed-cohort evidence. This archive is deliberately
 * separate from the mutable current pilot and is never a production data source.
 * Every event belongs to one archived registration, delivery and fictional person. */
export const historyPrograms = [
  { id: "pilot", label: "Digital skills initiative", capacity: 24, activities: 4 },
  { id: "demo-leadership", label: "National Leadership Initiative", capacity: 100, activities: 3 },
] as const;
export const historyMonths = [
  "2025-12",
  "2026-01",
  "2026-02",
  "2026-03",
  "2026-04",
  "2026-05",
  "2026-06",
  "2026-07",
  "2026-08",
  "2026-09",
  "2026-10",
  "2026-11",
] as const;
type ProgramId = (typeof historyPrograms)[number]["id"];
export type HistoryRegistration = {
  id: string;
  personId: string;
  programId: ProgramId;
  deliveryId: string;
  registeredAt: string;
  activities: readonly { id: string; at: string }[];
  reviewedAt: string | null;
};
export const historyDeliveries = historyMonths.flatMap((month, index) =>
  historyPrograms.map((program) => ({
    id: "archive-" + program.id + "-" + month,
    programId: program.id,
    month,
    capacity: program.capacity,
    count: program.id === "pilot" ? 9 + (index % 4) + Math.floor(index / 2) : 22 + index * 3 + (index % 3) * 4,
  })),
);
export const historyRegistrations: readonly HistoryRegistration[] = historyDeliveries.flatMap((delivery, index) => {
  const program = historyPrograms.find((item) => item.id === delivery.programId)!;
  return Array.from({ length: delivery.count }, (_, person) => {
    const id = delivery.id + "-registration-" + (person + 1);
    const completed = (person + index) % 7 === 0 ? 0 : (person + index) % 5 === 0 ? 1 : program.activities;
    const reviewed = completed === program.activities && (person + index) % 6 !== 0;
    return {
      id,
      // A recurring fictional identity may enroll in more than one cohort. Distinct counts use this ID.
      personId: "archive-person-" + (1 + ((person + Math.floor(index / 2) * 11 + (index % 2) * 7) % 180)),
      programId: delivery.programId,
      deliveryId: delivery.id,
      registeredAt: delivery.month + "-02",
      activities: Array.from({ length: completed }, (_, activity) => ({
        id: id + "-activity-" + (activity + 1),
        at: delivery.month + "-" + String(5 + activity * 3).padStart(2, "0"),
      })),
      reviewedAt: reviewed ? delivery.month + "-25" : null,
    };
  });
});
export type HistoryTotals = {
  registrations: number;
  participants: number;
  started: number;
  reviewed: number;
  rate: number | null;
};
export function historyTotals(records: readonly HistoryRegistration[]): HistoryTotals {
  const participants = new Set(records.map((row) => row.personId)).size;
  const reviewed = records.filter((row) => row.reviewedAt !== null).length;
  return {
    registrations: records.length,
    participants,
    started: records.filter((row) => row.activities.length > 0).length,
    reviewed,
    // Do not expose rates for small cohorts. Numerator and denominator refer to the same registrations.
    rate: participants >= 5 && records.length > 0 ? (100 * reviewed) / records.length : null,
  };
}
export function historicalReport(monthCount: 3 | 6 | 12, programIds: readonly string[]) {
  const validIds = historyPrograms.filter((program) => programIds.includes(program.id)).map((program) => program.id);
  const included = validIds.length ? validIds : historyPrograms.map((program) => program.id);
  const months = historyMonths.slice(-monthCount);
  const previous = historyMonths.slice(-monthCount * 2, -monthCount);
  const records = scopedHistoryRecords(programIds);
  const inMonths = (keys: readonly string[]) => records.filter((row) => keys.includes(row.registeredAt.slice(0, 7)));
  const current = historyTotals(inMonths(months));
  const prior = previous.length === monthCount ? historyTotals(inMonths(previous)) : null;
  return {
    months,
    previous: prior ? previous : [],
    current,
    prior,
    monthly: months.map((month) => ({
      id: month,
      label: displayDate(month, "shortMonth"),
      ...historyTotals(inMonths([month])),
    })),
    programs: historyPrograms
      .filter((program) => included.includes(program.id))
      .map((program) => ({
        id: program.id,
        label: program.label,
        monthly: months.map((month) => ({
          id: month,
          label: displayDate(month, "shortMonth"),
          ...historyTotals(inMonths([month]).filter((row) => row.programId === program.id)),
        })),
        current: historyTotals(inMonths(months).filter((row) => row.programId === program.id)),
        prior: prior ? historyTotals(inMonths(previous).filter((row) => row.programId === program.id)) : null,
      })),
  };
}

/** Shared archive scope. Empty selection means all program families. */
export function scopedHistoryRecords(programIds: readonly string[]) {
  const valid = historyPrograms.filter((program) => programIds.includes(program.id)).map((program) => program.id);
  return historyRegistrations.filter((record) => valid.length === 0 || valid.includes(record.programId));
}
export function historyMonthEvidence(month: string, programIds: readonly string[]) {
  if (!historyMonths.some((key) => key === month)) return [];
  return scopedHistoryRecords(programIds).filter((record) => record.registeredAt.startsWith(month + "-"));
}
/** First observed registration cohort, not lifetime acquisition or continuous retention.
 * A return is at least one registration in the exact elapsed archive month. */
export function historyCohorts(monthCount: 3 | 6 | 12, programIds: readonly string[]) {
  const records = scopedHistoryRecords(programIds);
  const monthsByPerson = new Map<string, Set<string>>();
  for (const row of records) {
    const months = monthsByPerson.get(row.personId) ?? new Set<string>();
    months.add(row.registeredAt.slice(0, 7));
    monthsByPerson.set(row.personId, months);
  }
  return historyMonths.slice(-monthCount).map((month) => {
    const cohort = [...monthsByPerson.values()].filter((months) => [...months].sort()[0] === month);
    const index = historyMonths.indexOf(month);
    return {
      id: month,
      label: displayDate(month, "shortMonth"),
      size: cohort.length >= 5 ? cohort.length : null,
      cells: Array.from({ length: monthCount }, (_, offset) => {
        const observedMonth = historyMonths[index + offset];
        if (!observedMonth || cohort.length < 5) return { rate: null, returning: null, observedMonth };
        const returning = cohort.filter((months) => months.has(observedMonth)).length;
        return { rate: (100 * returning) / cohort.length, returning, observedMonth };
      }),
    };
  });
}
