import type { AuthoredCourse, CurriculumSnapshot } from "../../src/reference/fixtures/curriculum-state.ts";

export const practiceSites = ["center", "east-bay"] as const;
export type PracticeSite = (typeof practiceSites)[number];
type Affiliation = "none" | "invited" | "active";
export type PracticeOffering = {
  id: string;
  site: PracticeSite;
  course: string;
  title: string;
  version: number;
  status: "submitted" | "approved" | "published";
  start: string;
  capacity: number;
  tuition: number;
  registered: boolean;
  attendance: Record<string, string>;
};
export type PracticeState = { affiliations: Record<PracticeSite, Affiliation>; offerings: PracticeOffering[] };
export type OfferingDraft = Pick<PracticeOffering, "site" | "course" | "title" | "start" | "capacity" | "tuition">;

export function practiceSiteName(site: PracticeSite, center: string) {
  return site === "center" ? center : "East Bay Learning Center";
}

export function initialPractice(): PracticeState {
  return { affiliations: { center: "none", "east-bay": "none" }, offerings: [] };
}

function affiliation(value: unknown): Affiliation {
  return value === "active" || value === "invited" ? value : "none";
}

export function validOffering(draft: OfferingDraft) {
  const date = new Date(draft.start + "T12:00:00Z");
  return !!draft.title.trim() && /^20\d\d-\d\d-\d\d$/.test(draft.start) &&
    Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === draft.start &&
    Number.isSafeInteger(draft.capacity) && draft.capacity >= 1 && draft.capacity <= 24 &&
    Number.isSafeInteger(draft.tuition) && draft.tuition >= 0 && draft.tuition <= 10000;
}

export function restorePractice(raw: unknown, curriculum: CurriculumSnapshot, authored: readonly AuthoredCourse[] = []): PracticeState {
  if (!raw || typeof raw !== "object") return initialPractice();
  const value = raw as Partial<PracticeState> & {
    affiliation?: unknown;
    proposal?: Pick<PracticeOffering, "title" | "version" | "status">;
    registered?: boolean;
    attendance?: Record<string, string>;
  };
  const affiliations = {
    center: affiliation(value.affiliations?.center ?? value.affiliation),
    "east-bay": affiliation(value.affiliations?.["east-bay"]),
  };
  const legacy: PracticeOffering[] = value.proposal ? [{
    ...value.proposal, id: "ai-business", site: "center", course: "ai-business-curriculum",
    start: "2027-01-09", capacity: 20, tuition: 0,
    registered: value.registered === true, attendance: value.attendance ?? {},
  }] : [];
  const offerings: PracticeOffering[] = [];
  for (const item of Array.isArray(value.offerings) ? value.offerings : legacy) {
    if (!item || typeof item.id !== "string" || !/^(ai-business|offering-[1-9]\d*)$/.test(item.id) ||
        offerings.some((existing) => existing.id === item.id) ||
        (item.site !== "center" && item.site !== "east-bay") || affiliations[item.site] !== "active" ||
        typeof item.title !== "string" || !validOffering(item) ||
        !["submitted", "approved", "published"].includes(item.status)) continue;
    const snapshot = item.course === "ai-business-curriculum" ? curriculum : authored.find((course) => course.id === item.course)?.curriculum;
    if (!snapshot?.versions.some((version) => version.id === item.version)) continue;
    const registered = item.status === "published" && item.tuition === 0 && item.registered === true;
    offerings.push({
      id: item.id, site: item.site, course: item.course, title: item.title.slice(0, 120),
      version: item.version, status: item.status, start: item.start, capacity: item.capacity, tuition: item.tuition,
      registered,
      attendance: registered && item.attendance ? Object.fromEntries(Object.entries(item.attendance).filter(
        ([id, status]) => ["s1", "s2", "s3", "s4"].includes(id) && ["present", "late", "absent"].includes(status),
      )) : {},
    });
  }
  return { affiliations, offerings };
}

export function inviteFaculty(state: PracticeState, site: PracticeSite = "center"): PracticeState {
  return state.affiliations[site] === "none" ? { ...state, affiliations: { ...state.affiliations, [site]: "invited" } } : state;
}

export function acceptFaculty(state: PracticeState, site: PracticeSite = "center"): PracticeState {
  return state.affiliations[site] === "invited" ? { ...state, affiliations: { ...state.affiliations, [site]: "active" } } : state;
}

export function submitOffering(state: PracticeState, curriculum: CurriculumSnapshot, draft: OfferingDraft): PracticeState {
  const version = curriculum.published;
  if (state.affiliations[draft.site] !== "active" || !validOffering(draft) || version === null ||
      !curriculum.versions.some((item) => item.id === version)) return state;
  const id = state.offerings.length === 0 ? "ai-business" : "offering-" + (Math.max(0, ...state.offerings.map((item) => Number(item.id.slice(9)) || 0)) + 1);
  return { ...state, offerings: [...state.offerings, {
    ...draft, title: draft.title.trim().slice(0, 120), id, version, status: "submitted", registered: false, attendance: {},
  }] };
}

function transition(state: PracticeState, id: string, from: PracticeOffering["status"], to: PracticeOffering["status"]) {
  const item = state.offerings.find((offering) => offering.id === id);
  if (!item || item.status !== from || state.affiliations[item.site] !== "active") return state;
  return { ...state, offerings: state.offerings.map((offering) => offering.id === id ? { ...offering, status: to } : offering) };
}

export function approveOffering(state: PracticeState, id: string): PracticeState {
  return transition(state, id, "submitted", "approved");
}

export function publishOffering(state: PracticeState, id: string): PracticeState {
  return transition(state, id, "approved", "published");
}

export function registerPracticeLearner(state: PracticeState, id: string): PracticeState {
  const item = state.offerings.find((offering) => offering.id === id);
  if (!item || item.status !== "published" || item.registered || item.tuition !== 0) return state;
  return { ...state, offerings: state.offerings.map((offering) => offering.id === id ? { ...offering, registered: true } : offering) };
}

export function savePracticeAttendance(state: PracticeState, id: string, attendance: Record<string, string>): PracticeState {
  return { ...state, offerings: state.offerings.map((item) => item.id === id && item.registered ? { ...item, attendance } : item) };
}

export function practiceMeetings(start: string) {
  return ["Foundations and responsible use", "Applied techniques", "Practical workflows", "Demonstration and reflection"].map((detail, index) => {
    const date = new Date(start + "T12:00:00Z");
    date.setUTCDate(date.getUTCDate() + index * 7);
    return { id: "s" + (index + 1), label: date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }), detail };
  });
}

export function tuitionLabel(tuition: number) {
  return tuition === 0 ? "Free" : tuition.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}
