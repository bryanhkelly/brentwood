import { useContext, useMemo } from "react";
import { BrentwoodContext, defaultCoreStrings, type CoreStrings } from "./core-context";
import { defaultPatternStrings, type PatternStrings } from "./pattern-strings";

/**
 * Interface text supplied by the design system itself (labels it adds around caller content).
 * Caller-provided labels and props always win over these defaults. Functions receive the
 * caller's own text so translations control word order.
 */
export type BrentwoodStrings = CoreStrings & PatternStrings;

export const defaultStrings: BrentwoodStrings = { ...defaultCoreStrings, ...defaultPatternStrings };

/** Overrides for any string; pattern namespaces can be overridden one key at a time. */
export type BrentwoodStringOverrides = Partial<CoreStrings> & {
  [Namespace in keyof PatternStrings]?: Partial<PatternStrings[Namespace]>;
};

const mergedByOverrides = new WeakMap<BrentwoodStringOverrides, BrentwoodStrings>();

/** @internal Exported for tests; applications pass overrides to BrentwoodProvider.
 * Merged once per overrides object, not once per component. */
export function mergeStrings(overrides?: BrentwoodStringOverrides): BrentwoodStrings {
  if (!overrides) return defaultStrings;
  const cached = mergedByOverrides.get(overrides);
  if (cached) return cached;
  const merged: Record<string, unknown> = { ...defaultStrings };
  for (const [key, value] of Object.entries(overrides)) {
    const base = merged[key];
    merged[key] =
      value && typeof value === "object" && base && typeof base === "object" ? { ...base, ...value } : value;
  }
  mergedByOverrides.set(overrides, merged as BrentwoodStrings);
  return merged as BrentwoodStrings;
}

export type BrentwoodSettings = {
  /** BCP 47 locale for numbers and dates the design system formats. */
  locale: string;
  /** IANA time zone for displayed timestamps, normally the signed-in person's zone. */
  timeZone: string;
  strings: BrentwoodStrings;
};

/** Current locale, time zone and interface text. */
export function useBrentwood(): BrentwoodSettings {
  const settings = useContext(BrentwoodContext);
  return useMemo(
    () => ({ locale: settings.locale, timeZone: settings.timeZone, strings: mergeStrings(settings.overrides) }),
    [settings],
  );
}
