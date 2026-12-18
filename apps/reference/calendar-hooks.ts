import { useState } from "react";
import { referenceStorage } from "./reference-storage";

/** A time zone's name with its identifier, as calendar forms show it. */
export function timeZoneLabel(timezone: string) {
  const names: Record<string, string> = {
    "America/Los_Angeles": "Pacific Time",
    "America/Denver": "Mountain Time",
    "America/Chicago": "Central Time",
    "America/New_York": "Eastern Time",
  };
  return names[timezone] ? names[timezone] + " (" + timezone + ")" : timezone;
}

/** Browser-local state for one page, under a reset-cleared key. */
export function useStored<T>(key: string, restore: (raw: unknown) => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      return restore(JSON.parse(referenceStorage.local.getItem(key) ?? "null"));
    } catch {
      return restore(null);
    }
  });
  const [failed, setFailed] = useState(false);
  function save(next: T) {
    setValue(next);
    try {
      referenceStorage.local.setItem(key, JSON.stringify(next));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return [value, save, failed] as const;
}
