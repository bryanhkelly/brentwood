import { useCallback, useState } from "react";
import { referenceStorage } from "./reference-storage";
import { readState, writeReferenceState } from "./reference-snapshot";
import { accountStorageKey, readAccountPreferences, type AccountPreferences } from "./personal-account";
import { reconcileLaunchReadiness, type PilotState } from "./state";
import { reconcileNotificationEvents } from "./notification-state";

/** Reference snapshot and preference orchestration; Becomuna remains the production authority. */
export function useReferenceState() {
  const [state, setState] = useState(readState);
  const [accountPreferences, setAccountPreferences] = useState(readAccountPreferences);
  const [accountStorageFailed, setAccountStorageFailed] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);

  function update(candidate: PilotState, reset = false) {
    const reconciled = reconcileLaunchReadiness(candidate);
    const next = reset
      ? reconciled
      : reconcileNotificationEvents(state, reconciled, accountPreferences, new Date().toISOString());
    setState(next);
    try {
      writeReferenceState(next);
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }

  const persistAccountPreferences = useCallback((next: AccountPreferences) => {
    setAccountPreferences(next);
    try {
      referenceStorage.local.setItem(accountStorageKey, JSON.stringify(next));
      setAccountStorageFailed(false);
    } catch {
      setAccountStorageFailed(true);
    }
  }, []);

  return { state, accountPreferences, accountStorageFailed, storageFailed, update, persistAccountPreferences };
}
