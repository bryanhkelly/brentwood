import { isCurriculumWithdrawn, type CurriculumSnapshot } from "../../src/reference/fixtures/curriculum-state.ts";
import { restoreLocalDeploymentPlan, type LocalDeploymentPlan } from "./deployment-state.ts";
import { seededOrganizationId } from "./institution-state.ts";

export type ProgramCourseSource = { id: string; curriculum: CurriculumSnapshot; organizationId?: string };
export type ProgramClassSchedule = { date: string; start: string; end: string };
export type ProgramClassRecord = {
  id: string;
  title: string;
  courseId: string;
  curriculumVersion: number;
  classCurriculumVersion: number;
  deployment: LocalDeploymentPlan;
  schedules: ProgramClassSchedule[];
  published: boolean;
  registrationOpen: boolean;
};

export function restoreProgramClassSchedule(raw: unknown): ProgramClassSchedule | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const value = raw as Partial<ProgramClassSchedule>;
  if (
    typeof value.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value.date) ||
    !Number.isFinite(Date.parse(value.date + "T00:00:00Z")) ||
    new Date(Date.parse(value.date + "T00:00:00Z")).toISOString().slice(0, 10) !== value.date ||
    typeof value.start !== "string" ||
    typeof value.end !== "string" ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(value.start) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(value.end) ||
    value.start >= value.end
  )
    return undefined;
  return { date: value.date, start: value.start, end: value.end };
}

export function restoreProgramClassSchedules(raw: unknown, legacy?: unknown): ProgramClassSchedule[] {
  const values = Array.isArray(raw) ? raw : legacy === undefined ? [] : [legacy];
  const seen = new Set<string>();
  return values.slice(0, 100).flatMap((item) => {
    const schedule = restoreProgramClassSchedule(item);
    if (!schedule) return [];
    const key = JSON.stringify(schedule);
    if (seen.has(key)) return [];
    seen.add(key);
    return [schedule];
  });
}

function restoreProgramClassRecord(
  raw: unknown,
  sources: readonly ProgramCourseSource[] | undefined,
  fallbackId: string | undefined,
  fallbackTitle: string,
): ProgramClassRecord | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const value = raw as Partial<ProgramClassRecord> & { schedule?: unknown };
  const deployment = restoreLocalDeploymentPlan(value.deployment, 0);
  const schedules = restoreProgramClassSchedules(value.schedules, value.schedule);
  const published = value.published === true && schedules.length > 0;
  const id = typeof value.id === "string" && /^(class|program)-[1-9]\d*$/.test(value.id) ? value.id : fallbackId;
  if (typeof id !== "string") return undefined;
  const title =
    typeof value.title === "string" && value.title.trim() ? value.title.trim().slice(0, 160) : fallbackTitle;
  if (
    !/^(class|program)-[1-9]\d*$/.test(id) ||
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
    id,
    title,
    courseId: value.courseId,
    curriculumVersion: value.curriculumVersion!,
    classCurriculumVersion: value.classCurriculumVersion!,
    deployment,
    schedules,
    published,
    registrationOpen: published && value.registrationOpen === true,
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
  organizationId: string;
  title: string;
  description: string;
  profile: ProgramProfile;
  admission: string;
  audience: string;
  delivery: "In person" | "Online" | "Hybrid";
  notes: string;
  classRecords: ProgramClassRecord[];
};
export function restoreProgramPlan(raw: unknown, sources?: readonly ProgramCourseSource[]): ProgramPlan | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const p = raw as Partial<ProgramPlan> & { classRecord?: unknown; organizationId?: unknown };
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
  const organizationId =
    typeof p.organizationId === "string" && /^[a-z][a-z0-9-]*$/.test(p.organizationId)
      ? p.organizationId
      : seededOrganizationId;
  const scopedSources = sources?.filter((source) => (source.organizationId ?? seededOrganizationId) === organizationId);
  const legacy = p.classRecord === undefined ? [] : [p.classRecord];
  const values = Array.isArray(p.classRecords) ? p.classRecords : legacy;
  const seen = new Set<string>();
  const classRecords = values.slice(0, 100).flatMap((item, index) => {
    const record = restoreProgramClassRecord(
      item,
      scopedSources,
      index === 0 ? p.id! : undefined,
      p.title! + (index ? " · Cohort " + (index + 1) : ""),
    );
    if (!record || seen.has(record.id)) return [];
    seen.add(record.id);
    return [record];
  });
  return {
    id: p.id,
    organizationId,
    title: p.title.trim(),
    description: p.description.trim(),
    profile: p.profile,
    admission: programProfiles[p.profile].admission,
    audience: p.audience.trim(),
    delivery: p.delivery,
    notes: p.notes.trim(),
    classRecords,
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

export function nextProgramClassId(plans: readonly ProgramPlan[]) {
  const ids = plans.flatMap((plan) => plan.classRecords.map((record) => record.id));
  return "class-" + (Math.max(0, ...ids.map((id) => (/^class-[1-9]\d*$/.test(id) ? Number(id.slice(6)) : 0))) + 1);
}
