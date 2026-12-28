import { useMemo, type ReactNode } from "react";
import { BrentwoodContext } from "./core-context";
import type { BrentwoodStringOverrides } from "./string-types";

/**
 * Application-wide locale, time zone and interface text. Optional: without it, components
 * use en-US, UTC and English text, exactly as before. Place it once near the app root.
 * Theme and density are attributes on <html> (data-theme, data-density), not props, so
 * they apply to every layer, including native top-layer popovers and dialogs.
 */
export function BrentwoodProvider({
  locale = "en-US",
  timeZone = "UTC",
  strings,
  onDeferredFeatureRecovery,
  children,
}: {
  locale?: string;
  timeZone?: string;
  strings?: BrentwoodStringOverrides;
  /** Host policy for persistent deferred asset failures; the library never reloads the app. */
  onDeferredFeatureRecovery?: (error: Error) => void;
  children: ReactNode;
}) {
  const value = useMemo(
    () => ({
      locale,
      timeZone,
      overrides: strings,
      ...(onDeferredFeatureRecovery ? { onDeferredFeatureRecovery } : {}),
    }),
    [locale, timeZone, strings, onDeferredFeatureRecovery],
  );
  return <BrentwoodContext.Provider value={value}>{children}</BrentwoodContext.Provider>;
}

export type { BrentwoodStrings, BrentwoodStringOverrides, BrentwoodSettings } from "./string-types";
