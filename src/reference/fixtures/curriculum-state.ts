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

export type CurriculumVersion = { id: number; items: CurriculumContent[] };
export type CurriculumSnapshot = {
  draft: CurriculumContent[];
  versions: CurriculumVersion[];
  published: number | null;
};

export const initialCurriculumSnapshot: CurriculumSnapshot = {
  draft: initialCurriculum,
  versions: [],
  published: null,
};

export function invalidCurriculumPoints(item: CurriculumContent) {
  return item.kind === "assessment" && item.points !== "" &&
    (!Number.isSafeInteger(Number(item.points)) || Number(item.points) <= 0);
}

export function validCurriculum(items: readonly CurriculumContent[]) {
  return items.length > 0 && items.every((item) =>
    item.title.trim() && (item.kind !== "assessment" || item.body.trim()) && !invalidCurriculumPoints(item),
  );
}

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
  return {
    draft: draft.length ? draft : initialCurriculum,
    versions,
    published: versions.some((version) => version.id === value.published) ? value.published! : null,
  };
}
