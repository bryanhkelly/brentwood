import { useEffect } from "react";
import type { AccountPreferences } from "./personal-account";
import type { Workspace } from "./persona";

/** Record an eligible destination after the render; superseded writes are cancelled. */
export function useRecentDestinations({
  path,
  dataKey,
  recentEligible,
  accountPreferences,
  persistAccountPreferences,
}: {
  path: string;
  dataKey: Workspace;
  recentEligible: boolean;
  accountPreferences: AccountPreferences;
  persistAccountPreferences: (next: AccountPreferences) => void;
}) {
  useEffect(() => {
    if (!recentEligible) return;
    const values = accountPreferences[dataKey] ?? {};
    let previous: string[] = [];
    try {
      const parsed: unknown = JSON.parse(values.recentDestinations ?? "[]");
      if (Array.isArray(parsed)) previous = parsed.filter((id): id is string => typeof id === "string");
    } catch {
      // Ignore invalid local preferences.
    }
    if (previous[0] === path) return;
    const next = {
      ...accountPreferences,
      [dataKey]: {
        ...values,
        recentDestinations: JSON.stringify([path, ...previous.filter((id) => id !== path)].slice(0, 12)),
      },
    };
    // Persist after the current render; cancel superseded navigation or preference updates.
    const timer = window.setTimeout(() => {
      persistAccountPreferences(next);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [path, dataKey, recentEligible, accountPreferences, persistAccountPreferences]);
}
