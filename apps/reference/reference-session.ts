import type { Persona } from "./persona.ts";
import { referenceStorage } from "./reference-storage.ts";

const keys = {
  active: "brentwood-reference:active-session",
  id: "brentwood-reference:session-id",
  authenticatedAt: "brentwood-reference:session-authenticated-at",
  lastActivityAt: "brentwood-reference:session-last-activity-at",
  persona: "brentwood-reference:persona",
  staff: "brentwood-reference:acting-staff",
  learner: "brentwood-reference:acting-learner",
} as const;

export const referenceSessionDuration = 8 * 60 * 60 * 1000;

/** Synthetic session persistence only. The caller owns fallback and navigation behavior.
 * The only observable sign-in is this tab; no remote devices are simulated. */
export function createReferenceSession(storage: Pick<Storage, "getItem" | "setItem" | "removeItem">) {
  function setActor(key: string, id: string | null) {
    if (id) storage.setItem(key, id);
    else storage.removeItem(key);
  }
  function current(now = Date.now()) {
    if (storage.getItem(keys.active) !== "active") return null;
    const stored = storage.getItem(keys.authenticatedAt);
    // Upgrade legacy tab sessions without inventing a historical authentication time.
    const at = stored === null ? now : Date.parse(stored);
    if (!Number.isFinite(at) || at > now || now >= at + referenceSessionDuration) return null;
    const authenticatedAt = new Date(at).toISOString();
    const id = storage.getItem(keys.id) ?? "session-" + crypto.randomUUID();
    const activity = Date.parse(storage.getItem(keys.lastActivityAt) ?? "");
    const lastRecordedActivityAt = new Date(
      Number.isFinite(activity) && activity >= at && activity <= now ? activity : at,
    ).toISOString();
    if (stored === null) storage.setItem(keys.authenticatedAt, authenticatedAt);
    if (storage.getItem(keys.id) === null) storage.setItem(keys.id, id);
    return {
      id,
      authenticationMethod: "Reference access code",
      authenticatedAt,
      lastRecordedActivityAt,
      expiresAt: new Date(at + referenceSessionDuration).toISOString(),
      current: true,
      managedDevice: false,
      sharedDevice: false,
    };
  }
  return {
    current,
    id: () => current()?.id ?? null,
    isActive: () => current() !== null,
    touch: (now = Date.now()) => {
      const session = current(now);
      if (session) storage.setItem(keys.lastActivityAt, new Date(now).toISOString());
    },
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
    start: (persona: Persona, now = Date.now()) => {
      storage.setItem(keys.active, "active");
      storage.setItem(keys.id, "session-" + crypto.randomUUID());
      storage.setItem(keys.authenticatedAt, new Date(now).toISOString());
      storage.setItem(keys.lastActivityAt, new Date(now).toISOString());
      storage.setItem(keys.persona, persona);
    },
    end: () => {
      storage.removeItem(keys.active);
      storage.removeItem(keys.id);
      storage.removeItem(keys.authenticatedAt);
      storage.removeItem(keys.lastActivityAt);
      storage.removeItem(keys.persona);
    },
  };
}

export const referenceSession = createReferenceSession(referenceStorage.session);
