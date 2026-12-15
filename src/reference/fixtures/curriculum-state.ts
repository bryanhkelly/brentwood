import type { CurriculumContent } from "../../components/workspace/curriculum-page";

export const initialCurriculum: CurriculumContent[] = [
  {
    id: "intro",
    kind: "content",
    title: "Introduction",
    body: "Review the source before sharing a claim.",
    points: "",
  },
  {
    id: "activity",
    kind: "assessment",
    title: "Practice activity",
    body: "Explain how to check supporting evidence.",
    points: "10",
  },
];

export type CurriculumEditorAction =
  | { kind: "save"; items: CurriculumContent[] }
  | { kind: "review"; decision: "approved" | "rejected" }
  | { kind: "publish" }
  | { kind: "withdraw"; reason: string };

export type CurriculumVersion = { id: number; items: CurriculumContent[] };
export type CurriculumSnapshot = {
  draft: CurriculumContent[];
  versions: CurriculumVersion[];
  published: number | null;
  review?: { decision: "approved" | "rejected"; items: CurriculumContent[] };
  withdrawals?: { version: number; reason: string }[];
};

export const initialCurriculumSnapshot: CurriculumSnapshot = {
  draft: initialCurriculum,
  versions: [],
  published: null,
};

export function invalidCurriculumPoints(item: CurriculumContent) {
  return (
    item.kind === "assessment" &&
    item.points !== "" &&
    (!Number.isSafeInteger(Number(item.points)) || Number(item.points) <= 0)
  );
}

export function validCurriculum(items: readonly CurriculumContent[]) {
  return (
    items.length > 0 &&
    items.every(
      (item) => item.title.trim() && (item.kind !== "assessment" || item.body.trim()) && !invalidCurriculumPoints(item),
    )
  );
}

/** Saved drafts may be incomplete; approval requires learner-facing content in every section. */
export function curriculumApprovalBlocker(items: readonly CurriculumContent[]): string | undefined {
  if (!validCurriculum(items)) return "Complete every section title and assessment before review.";
  const empty = items.find((item) => !item.body.trim());
  return empty ? "Add learning content to “" + empty.title.trim() + "” before approving this draft." : undefined;
}

/** Saving an edited draft invalidates approval; published versions remain immutable. */
export function saveCurriculumDraft(state: CurriculumSnapshot, items: CurriculumContent[]): CurriculumSnapshot {
  if (!validCurriculum(items)) return state;
  const next = { ...state, draft: items.map((item) => ({ ...item })) };
  delete next.review;
  return next;
}

export function reviewCurriculum(state: CurriculumSnapshot, decision: "approved" | "rejected"): CurriculumSnapshot {
  if (!validCurriculum(state.draft)) return state;
  if (decision === "approved" && curriculumApprovalBlocker(state.draft)) return state;
  return { ...state, review: { decision, items: state.draft.map((item) => ({ ...item })) } };
}

export function curriculumReviewDecision(state: CurriculumSnapshot) {
  return JSON.stringify(state.review?.items) === JSON.stringify(state.draft) ? state.review?.decision : undefined;
}

export function isCurriculumWithdrawn(state: CurriculumSnapshot, version: number) {
  return state.withdrawals?.some((item) => item.version === version) ?? false;
}

export function withdrawCurriculum(state: CurriculumSnapshot, reason: string): CurriculumSnapshot {
  const version = state.published;
  if (version === null || !reason.trim() || isCurriculumWithdrawn(state, version)) return state;
  return {
    ...state,
    published: null,
    withdrawals: [...(state.withdrawals ?? []), { version, reason: reason.trim().slice(0, 1000) }],
  };
}

/** Fixture helper for already reviewed seeded records. Interactive publication uses publishReviewedCurriculum. */
export function publishCurriculum(state: CurriculumSnapshot): CurriculumSnapshot {
  if (!validCurriculum(state.draft)) return state;
  const latest = state.versions.at(-1);
  if (latest && JSON.stringify(latest.items) === JSON.stringify(state.draft)) return state;
  const id = (latest?.id ?? 0) + 1;
  return {
    ...state,
    versions: [...state.versions, { id, items: state.draft.map((item) => ({ ...item })) }],
    published: id,
  };
}

export function publishReviewedCurriculum(state: CurriculumSnapshot): CurriculumSnapshot {
  if (curriculumReviewDecision(state) !== "approved" || curriculumApprovalBlocker(state.draft)) return state;
  return publishCurriculum(state);
}

function restoreContent(raw: unknown): CurriculumContent[] {
  if (!Array.isArray(raw)) return [];
  const items: CurriculumContent[] = [];
  for (const item of raw) {
    if (!item || typeof item.id !== "string" || !item.id || items.some((entry) => entry.id === item.id)) continue;
    if (item.kind !== "content" && item.kind !== "assessment") continue;
    if (typeof item.title !== "string" || typeof item.body !== "string" || typeof item.points !== "string") continue;
    items.push({ id: item.id, kind: item.kind, title: item.title, body: item.body, points: item.points });
  }
  return validCurriculum(items) ? items : [];
}

export function restoreCurriculum(raw: unknown): CurriculumSnapshot {
  if (!raw || typeof raw !== "object") return initialCurriculumSnapshot;
  const value = raw as Partial<CurriculumSnapshot>;
  const draft = restoreContent(value.draft);
  const versions: CurriculumVersion[] = [];
  if (Array.isArray(value.versions)) {
    for (const version of value.versions) {
      if (!version || !Number.isSafeInteger(version.id) || version.id <= (versions.at(-1)?.id ?? 0)) continue;
      const items = restoreContent(version.items);
      if (items.length) versions.push({ id: version.id, items });
    }
  }
  const reviewItems = restoreContent(value.review?.items);
  const review =
    reviewItems.length && (value.review?.decision === "approved" || value.review?.decision === "rejected")
      ? { decision: value.review.decision, items: reviewItems }
      : undefined;
  const withdrawals: NonNullable<CurriculumSnapshot["withdrawals"]> = [];
  if (Array.isArray(value.withdrawals)) {
    for (const item of value.withdrawals) {
      if (
        item &&
        versions.some((version) => version.id === item.version) &&
        !withdrawals.some((entry) => entry.version === item.version) &&
        typeof item.reason === "string" &&
        item.reason.trim()
      ) {
        withdrawals.push({ version: item.version, reason: item.reason.trim().slice(0, 1000) });
      }
    }
  }
  return {
    draft: draft.length ? draft : initialCurriculum,
    versions,
    published:
      versions.some((version) => version.id === value.published) &&
      !withdrawals.some((item) => item.version === value.published)
        ? value.published!
        : null,
    ...(review ? { review } : {}),
    ...(withdrawals.length ? { withdrawals } : {}),
  };
}

export type AuthoredCourse = {
  id: string;
  code: string;
  title: string;
  subject: string;
  curriculum: CurriculumSnapshot;
  /** The owning organization of an institutional course; an independent educator's courses have none. */
  organizationId?: string;
};

const organizationIdPattern = /^[a-z][a-z0-9-]*$/;

export function createAuthoredCourse(
  courses: readonly AuthoredCourse[],
  details: { code: string; title: string; subject: string; organizationId?: string },
): AuthoredCourse | undefined {
  const code = details.code.trim().slice(0, 32);
  const title = details.title.trim().slice(0, 160);
  const subject = details.subject.trim().slice(0, 80);
  if (
    !code ||
    !title ||
    !subject ||
    code.toLowerCase() === "digital" ||
    courses.some((course) => course.code.toLowerCase() === code.toLowerCase()) ||
    (details.organizationId !== undefined && !organizationIdPattern.test(details.organizationId))
  )
    return undefined;
  const id = "course-" + (Math.max(0, ...courses.map((course) => Number(course.id.slice(7)))) + 1);
  return {
    id,
    code,
    title,
    subject,
    ...(details.organizationId !== undefined ? { organizationId: details.organizationId } : {}),
    curriculum: {
      draft: [{ id: "intro", kind: "content", title: "Introduction", body: "", points: "" }],
      versions: [],
      published: null,
    },
  };
}

export function restoreAuthoredCourses(raw: unknown): AuthoredCourse[] {
  if (!Array.isArray(raw)) return [];
  const result: AuthoredCourse[] = [];
  for (const course of raw) {
    if (!course || typeof course.id !== "string" || !/^course-[1-9]\d*$/.test(course.id)) continue;
    if (result.some((item) => item.id === course.id)) continue;
    if (typeof course.code !== "string" || typeof course.title !== "string" || typeof course.subject !== "string")
      continue;
    const created = createAuthoredCourse(result, {
      code: course.code,
      title: course.title,
      subject: course.subject,
      ...(typeof course.organizationId === "string" ? { organizationId: course.organizationId } : {}),
    });
    if (created) result.push({ ...created, id: course.id, curriculum: restoreCurriculum(course.curriculum) });
  }
  return result.sort((a, b) => Number(a.id.slice(7)) - Number(b.id.slice(7)));
}
