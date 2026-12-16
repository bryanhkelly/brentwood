export type LocalDeploymentPlan = {
  delivery: "physical" | "digital" | "both";
  capacity: number;
  /** Lead instructor: `teacher` (the seeded community instructor) or an active Instructor staff record id. */
  facultyId: string;
  notes: string;
  /** Registry site hosting a Program Class. Absent means the Community Learning Center. */
  site?: string;
};

const facultyIdPattern = /^(teacher|staff-[1-9]\d*)$/;
const sitePattern = /^(east-bay|site-[1-9]\d*)$/;

export function restoreLocalDeploymentPlan(raw: unknown, enrolled: number): LocalDeploymentPlan | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Partial<LocalDeploymentPlan>;
  if (
    (value.delivery !== "physical" && value.delivery !== "digital" && value.delivery !== "both") ||
    !Number.isSafeInteger(value.capacity) ||
    value.capacity! < Math.max(1, enrolled) ||
    value.capacity! > 24 ||
    typeof value.facultyId !== "string" ||
    !facultyIdPattern.test(value.facultyId) ||
    (value.site !== undefined && (typeof value.site !== "string" || !sitePattern.test(value.site))) ||
    typeof value.notes !== "string" ||
    value.notes.length > 1000
  ) {
    return null;
  }
  return {
    delivery: value.delivery,
    capacity: value.capacity!,
    facultyId: value.facultyId!,
    notes: value.notes.trim(),
    ...(value.site ? { site: value.site } : {}),
  };
}
