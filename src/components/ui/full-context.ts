import { useContext, useMemo } from "react";
import { BrentwoodContext, defaultCoreStrings, mergeStringOverrides } from "./core-context";
import { defaultPatternStrings } from "./pattern-strings";
import type { BrentwoodSettings, BrentwoodStringOverrides, CompleteStrings } from "./string-types";

export type { BrentwoodSettings, BrentwoodStringOverrides, BrentwoodStrings } from "./string-types";

export const defaultStrings: CompleteStrings = { ...defaultCoreStrings, ...defaultPatternStrings };

const mergedByOverrides = new WeakMap<BrentwoodStringOverrides, CompleteStrings>();

/** @internal Exported for tests; applications pass overrides to BrentwoodProvider.
 * Merged once per overrides object, not once per component. */
export function mergeStrings(overrides?: BrentwoodStringOverrides): CompleteStrings {
  if (!overrides) return defaultStrings;
  const cached = mergedByOverrides.get(overrides);
  if (cached) return cached;
  const merged = mergeStringOverrides(defaultStrings, overrides);
  mergedByOverrides.set(overrides, merged);
  return merged;
}

/** Current locale, time zone and interface text. */
export function useBrentwood(): BrentwoodSettings & { strings: CompleteStrings } {
  const settings = useContext(BrentwoodContext);
  return useMemo(
    () => ({ locale: settings.locale, timeZone: settings.timeZone, strings: mergeStrings(settings.overrides) }),
    [settings],
  );
}
