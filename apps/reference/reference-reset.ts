import { referenceStorage } from "./reference-storage";
import { referenceSession } from "./reference-session";
import { storageKey } from "./state";

const extraLocalPrefix = "brentwood-reference:";

/** Clears browser-local fictional state and the simulated session. */
export function resetReferenceSimulation(options?: { keepSession?: boolean }) {
  try {
    for (const key of referenceStorage.local.keys()) {
      if (key === storageKey || key.startsWith(extraLocalPrefix)) referenceStorage.local.removeItem(key);
    }
  } catch {
    // Storage may be unavailable in some environments.
  }
  if (!options?.keepSession) {
    try {
      referenceSession.end();
      referenceSession.writeStaff(null);
      referenceSession.writeLearner(null);
      for (const key of referenceStorage.session.keys()) {
        if (key.startsWith(extraLocalPrefix)) referenceStorage.session.removeItem(key);
      }
    } catch {
      // Session storage may be unavailable.
    }
  }
}
