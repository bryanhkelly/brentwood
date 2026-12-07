import type { CurriculumSnapshot } from "../../src/reference/fixtures/curriculum-state.ts";

export type PracticeState = {
  affiliation: "none" | "invited" | "active";
  registered: boolean;
  attendance: Record<string, string>;
  proposal: { title: string; version: number; status: "submitted" | "approved" | "published" } | null;
};

export function initialPractice(): PracticeState {
  return { affiliation: "none", proposal: null, registered: false, attendance: {} };
}

export function restorePractice(raw: unknown, curriculum: CurriculumSnapshot): PracticeState {
  if (!raw || typeof raw !== "object") return initialPractice();
  const value = raw as Partial<PracticeState>;
  const affiliation = value.affiliation === "active" || value.affiliation === "invited" ? value.affiliation : "none";
  const proposal = value.proposal;
  if (
    affiliation !== "active" ||
    !proposal ||
    typeof proposal.title !== "string" ||
    !proposal.title.trim() ||
    !curriculum.versions.some((version) => version.id === proposal.version) ||
    !["submitted", "approved", "published"].includes(proposal.status)
  ) {
    return { affiliation, proposal: null, registered: false, attendance: {} };
  }
  return {
    affiliation,
    registered: proposal.status === "published" && value.registered === true,
    attendance:
      proposal.status === "published" && value.registered === true && value.attendance
        ? Object.fromEntries(
            Object.entries(value.attendance).filter(
              ([id, status]) => ["s1", "s2", "s3", "s4"].includes(id) && ["present", "late", "absent"].includes(status),
            ),
          )
        : {},
    proposal: { title: proposal.title.slice(0, 120), version: proposal.version, status: proposal.status },
  };
}

export function inviteFaculty(state: PracticeState): PracticeState {
  return state.affiliation === "none" ? { ...state, affiliation: "invited" } : state;
}

export function acceptFaculty(state: PracticeState): PracticeState {
  return state.affiliation === "invited" ? { ...state, affiliation: "active" } : state;
}

export function submitOffering(state: PracticeState, curriculum: CurriculumSnapshot, title: string): PracticeState {
  const version = curriculum.published;
  if (
    state.affiliation !== "active" ||
    state.proposal ||
    !title.trim() ||
    version === null ||
    !curriculum.versions.some((item) => item.id === version)
  ) {
    return state;
  }
  return { ...state, proposal: { title: title.trim().slice(0, 120), version, status: "submitted" } };
}

export function approveOffering(state: PracticeState): PracticeState {
  return state.proposal?.status === "submitted" && state.affiliation === "active"
    ? { ...state, proposal: { ...state.proposal, status: "approved" } }
    : state;
}

export function publishOffering(state: PracticeState): PracticeState {
  return state.proposal?.status === "approved" && state.affiliation === "active"
    ? { ...state, proposal: { ...state.proposal, status: "published" } }
    : state;
}

export function registerPracticeLearner(state: PracticeState): PracticeState {
  return state.proposal?.status === "published" && !state.registered ? { ...state, registered: true } : state;
}

export const practiceMeetings = [
  { id: "s1", label: "Jan 9, 2027", detail: "AI foundations and responsible use" },
  { id: "s2", label: "Jan 16, 2027", detail: "Marketing and customer communication" },
  { id: "s3", label: "Jan 23, 2027", detail: "Business operations and automation" },
  { id: "s4", label: "Jan 30, 2027", detail: "Practical workflow demonstration" },
] as const;
