export type LocalDeploymentPlan = {
  delivery: "physical" | "digital" | "both";
  capacity: number;
  facultyId: "teacher";
  notes: string;
  /** Host site for a Program Class. Absent means the Community Learning Center. */
  site?: "east-bay";
};

export function restoreLocalDeploymentPlan(raw: unknown, enrolled: number): LocalDeploymentPlan | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Partial<LocalDeploymentPlan>;
  if (
    (value.delivery !== "physical" && value.delivery !== "digital" && value.delivery !== "both") ||
    !Number.isSafeInteger(value.capacity) ||
    value.capacity! < Math.max(1, enrolled) ||
    value.capacity! > 24 ||
    value.facultyId !== "teacher" ||
    typeof value.notes !== "string" ||
    value.notes.length > 1000
  ) {
    return null;
  }
  return {
    delivery: value.delivery,
    capacity: value.capacity!,
    facultyId: "teacher",
    notes: value.notes.trim(),
    ...(value.site === "east-bay" ? { site: "east-bay" as const } : {}),
  };
}
