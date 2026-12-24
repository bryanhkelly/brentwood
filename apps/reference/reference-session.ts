import type { Persona } from "./persona.ts";
import { referenceStorage } from "./reference-storage.ts";

const keys = {
  active: "brentwood-reference:active-session",
  id: "brentwood-reference:session-id",
  persona: "brentwood-reference:persona",
  staff: "brentwood-reference:acting-staff",
  learner: "brentwood-reference:acting-learner",
} as const;

/** Synthetic session persistence only. The caller owns fallback and navigation behavior. */
export function createReferenceSession(storage: Pick<Storage, "getItem" | "setItem" | "removeItem">) {
  function setActor(key: string, id: string | null) {
    if (id) storage.setItem(key, id);
    else storage.removeItem(key);
  }
  return {
    id: () => {
      if (storage.getItem(keys.active) !== "active") return null;
      const id = storage.getItem(keys.id) ?? "session-" + crypto.randomUUID();
      storage.setItem(keys.id, id);
      return id;
    },
    isActive: () => storage.getItem(keys.active) === "active",
    readPersona: () => storage.getItem(keys.persona),
    readStaff: () => storage.getItem(keys.staff),
    readLearner: () => storage.getItem(keys.learner),
    writePersona: (persona: Persona) => storage.setItem(keys.persona, persona),
    writeStaff: (id: string | null) => setActor(keys.staff, id),
    writeLearner: (id: string | null) => setActor(keys.learner, id),
    /** Select a persona row without binding an explicit acting staff grant in session storage. */
    selectPersona: (persona: Persona) => {
      setActor(keys.staff, null);
      setActor(keys.learner, null);
      storage.setItem(keys.persona, persona);
    },
    start: (persona: Persona) => {
      storage.setItem(keys.active, "active");
      storage.setItem(keys.id, "session-" + crypto.randomUUID());
      storage.setItem(keys.persona, persona);
    },
    end: () => {
      storage.removeItem(keys.active);
      storage.removeItem(keys.id);
      storage.removeItem(keys.persona);
    },
  };
}

export const referenceSession = createReferenceSession(referenceStorage.session);
