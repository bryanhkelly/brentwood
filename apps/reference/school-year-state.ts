export type SchoolYearPlan = { year: string; firstDay: string; lastDay: string };

export const defaultSchoolYear: SchoolYearPlan = {
  year: "2027–2028",
  firstDay: "2027-08-23",
  lastDay: "2028-06-02",
};

function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function restoreSchoolYear(raw: unknown): SchoolYearPlan | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const { year, firstDay, lastDay } = raw as Partial<SchoolYearPlan>;
  if (
    typeof year !== "string" ||
    !year.trim() ||
    year.trim().length > 60 ||
    !validDate(firstDay) ||
    !validDate(lastDay) ||
    lastDay <= firstDay
  )
    return undefined;
  return { year: year.trim(), firstDay, lastDay };
}

export function schoolDateLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date + "T00:00:00Z"));
}
