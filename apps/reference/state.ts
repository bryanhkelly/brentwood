import { pilotLessons } from "../../src/reference/fixtures/pilot-learning.ts";

export const storageKey = "brentwood-reference:pilot:v1";

export type PilotState = {
  completed: string[];
  notes: Record<string, string>;
};

export function initialState(): PilotState {
  return { completed: ["intro"], notes: {} };
}

export function restoreState(raw: string | null): PilotState {
  try {
    const value = JSON.parse(raw ?? "null");
    if (!value || !Array.isArray(value.completed) || !value.notes || typeof value.notes !== "object") {
      return initialState();
    }
    const ids = new Set(pilotLessons.map((item) => item.id));
    const completed = [
      ...new Set<string>(value.completed.filter((id: unknown) => typeof id === "string" && ids.has(id))),
    ];
    const notes = Object.fromEntries(
      Object.entries(value.notes).filter(([id, note]) => ids.has(id) && typeof note === "string"),
    ) as Record<string, string>;
    return { completed, notes };
  } catch {
    return initialState();
  }
}

export function completeActivity(state: PilotState, id: string): PilotState {
  if (!pilotLessons.some((item) => item.id === id) || state.completed.includes(id)) return state;
  return { ...state, completed: [...state.completed, id] };
}

export function saveNote(state: PilotState, id: string, note: string): PilotState {
  if (!pilotLessons.some((item) => item.id === id)) return state;
  return { ...state, notes: { ...state.notes, [id]: note } };
}

export function progress(state: PilotState) {
  return { value: state.completed.length, max: pilotLessons.length };
}
