import { useMemo, type ReactNode } from "react";
import { BrentwoodContext } from "./core-context";
import type { BrentwoodStringOverrides } from "./full-context";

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
  children,
}: {
  locale?: string;
  timeZone?: string;
  strings?: BrentwoodStringOverrides;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ locale, timeZone, overrides: strings }), [locale, timeZone, strings]);
  return <BrentwoodContext.Provider value={value}>{children}</BrentwoodContext.Provider>;
}

export { useBrentwood, defaultStrings, mergeStrings } from "./full-context";
export type { BrentwoodStrings, BrentwoodStringOverrides, BrentwoodSettings } from "./full-context";
