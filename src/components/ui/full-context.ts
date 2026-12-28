import { useContext, useMemo, useSyncExternalStore } from "react";
import { BrentwoodContext, defaultCoreStrings, mergeStringOverrides } from "./core-context";
import { defaultPatternStrings } from "./pattern-strings";
import { layerStringRevision, registeredLayerStrings, subscribeLayerStrings } from "./string-registry";
import type { BrentwoodSettings, BrentwoodStringOverrides, CompleteStrings } from "./string-types";

export type { BrentwoodSettings, BrentwoodStringOverrides, BrentwoodStrings } from "./string-types";

/** Pattern defaults plus any domain or page namespaces registered by the modules that read them. */
export const defaultStrings: CompleteStrings = {
  ...defaultCoreStrings,
  ...defaultPatternStrings,
} as CompleteStrings;

let mergedByOverrides = new WeakMap<BrentwoodStringOverrides, CompleteStrings>();
let appliedRevision = -1;

function applyRegisteredStrings() {
  const revision = layerStringRevision();
  if (appliedRevision === revision) return;
  Object.assign(defaultStrings, registeredLayerStrings());
  mergedByOverrides = new WeakMap();
  appliedRevision = revision;
}

/** @internal Exported for tests; applications pass overrides to BrentwoodProvider.
 * Merged once per overrides object, not once per component. */
export function mergeStrings(overrides?: BrentwoodStringOverrides): CompleteStrings {
  applyRegisteredStrings();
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
  const revision = useSyncExternalStore(subscribeLayerStrings, layerStringRevision, layerStringRevision);
  return useMemo(() => {
    // The registry revision is observed before merging so consumers of a
    // newly loaded page receive its defaults even with stable overrides.
    if (revision !== appliedRevision) applyRegisteredStrings();
    return { locale: settings.locale, timeZone: settings.timeZone, strings: mergeStrings(settings.overrides) };
  }, [settings, revision]);
}
