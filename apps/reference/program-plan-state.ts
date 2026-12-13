import { isCurriculumWithdrawn, type CurriculumSnapshot } from "../../src/reference/fixtures/curriculum-state.ts";
import { restoreLocalDeploymentPlan, type LocalDeploymentPlan } from "./deployment-state.ts";

export type ProgramCourseSource = { id: string; curriculum: CurriculumSnapshot };
export type ProgramClassRecord = {
  courseId: string;
  curriculumVersion: number;
  classCurriculumVersion: number;
  deployment: LocalDeploymentPlan;
};

function restoreProgramClassRecord(
  raw: unknown,
  sources?: readonly ProgramCourseSource[],
): ProgramClassRecord | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const value = raw as Partial<ProgramClassRecord>;
  const deployment = restoreLocalDeploymentPlan(value.deployment, 0);
  if (
    typeof value.courseId !== "string" ||
    !/^(digital|course-[1-9]\d*)$/.test(value.courseId) ||
    !Number.isSafeInteger(value.curriculumVersion) ||
    value.curriculumVersion! < 1 ||
    !Number.isSafeInteger(value.classCurriculumVersion) ||
    value.classCurriculumVersion! < 1 ||
    !deployment
  )
    return undefined;
  const course = sources?.find((item) => item.id === value.courseId);
  if (
    sources &&
    (!course ||
      !course.curriculum.versions.some((item) => item.id === value.curriculumVersion) ||
      !course.curriculum.versions.some((item) => item.id === value.classCurriculumVersion) ||
      isCurriculumWithdrawn(course.curriculum, value.classCurriculumVersion!))
  )
    return undefined;
  return {
    courseId: value.courseId,
    curriculumVersion: value.curriculumVersion!,
    classCurriculumVersion: value.classCurriculumVersion!,
    deployment,
  };
}

export const programProfiles = {
  workshop: {
    label: "Community workshop",
    admission: "Direct registration",
    detail: "Lightweight, noncredit learning",
  },
  structured: {
    label: "Structured learning",
    admission: "Direct registration",
    detail: "Multi-session noncredit learning",
  },
  certificate: {
    label: "Certificate program",
    admission: "Application review",
    detail: "Completion and credential requirements",
  },
  youth: {
    label: "Youth enrichment",
    admission: "Guardian consent",
    detail: "Safeguarding and guardian participation",
  },
  academic: {
    label: "Academic program",
    admission: "Application review",
    detail: "Formal instructional and academic records",
  },
} as const;
export type ProgramProfile = keyof typeof programProfiles;
export type ProgramPlan = {
  id: string;
  title: string;
  description: string;
  profile: ProgramProfile;
  admission: string;
  audience: string;
  delivery: "In person" | "Online" | "Hybrid";
  notes: string;
  classRecord?: ProgramClassRecord;
};
export function restoreProgramPlan(raw: unknown, sources?: readonly ProgramCourseSource[]): ProgramPlan | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const p = raw as Partial<ProgramPlan>;
  if (
    typeof p.id !== "string" ||
    !/^program-[1-9]\d*$/.test(p.id) ||
    typeof p.title !== "string" ||
    !p.title.trim() ||
    p.title.trim().length > 120 ||
    typeof p.description !== "string" ||
    !p.description.trim() ||
    p.description.trim().length > 2000 ||
    !p.profile ||
    !Object.hasOwn(programProfiles, p.profile) ||
    typeof p.audience !== "string" ||
    !p.audience.trim() ||
    p.audience.trim().length > 200 ||
    (p.delivery !== "In person" && p.delivery !== "Online" && p.delivery !== "Hybrid") ||
    typeof p.notes !== "string" ||
    p.notes.length > 2000
  )
    return undefined;
  const classRecord = restoreProgramClassRecord(p.classRecord, sources);
  return {
    id: p.id,
    title: p.title.trim(),
    description: p.description.trim(),
    profile: p.profile,
    admission: programProfiles[p.profile].admission,
    audience: p.audience.trim(),
    delivery: p.delivery,
    notes: p.notes.trim(),
    ...(classRecord ? { classRecord } : {}),
  };
}
export function restoreProgramPlans(raw: unknown, sources?: readonly ProgramCourseSource[]): ProgramPlan[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  return raw.flatMap((item) => {
    const p = restoreProgramPlan(item, sources);
    if (!p || seen.has(p.id)) return [];
    seen.add(p.id);
    return [p];
  });
}
export function nextProgramId(plans: readonly ProgramPlan[]) {
  return "program-" + (Math.max(0, ...plans.map((p) => Number(p.id.slice(8)))) + 1);
}
