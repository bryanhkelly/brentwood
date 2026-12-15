import { referenceStorage } from "./reference-storage";
import { initialState, restoreState, storageKey, type PilotState } from "./state";

export function readState() {
  try {
    return restoreState(referenceStorage.local.getItem(storageKey));
  } catch {
    return initialState();
  }
}

export function writeReferenceState(state: PilotState) {
  referenceStorage.local.setItem(storageKey, JSON.stringify(state));
}
