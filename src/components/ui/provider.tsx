import { createContext, useContext, useMemo, type ReactNode } from "react";
import { defaultPatternStrings, type PatternStrings } from "./pattern-strings";

/**
 * Interface text supplied by the design system itself (labels it adds around caller content).
 * Caller-provided labels and props always win over these defaults. Functions receive the
 * caller's own text so translations control word order.
 */
export type BrentwoodStrings = CoreStrings & PatternStrings;

type CoreStrings = {
  searchOptions: string;
  noMatchingOptions: string;
  selectedOptions: (fieldLabel?: string) => string;
  remove: (itemLabel: string) => string;
  dismiss: (itemLabel: string) => string;
  moreActions: string;
  notifications: string;
  help: (topic: string) => string;
  closeHelp: string;
  close: string;
  loading: string;
  pagination: string;
  previous: string;
  next: string;
  pageOf: (page: number, pageCount: number) => string;
  recordWindow: string;
  startDate: string;
  endDate: string;
  dateRange: string;
  endBeforeStart: string;
  datesUseTimeZone: (timeZone: string) => string;
  correctErrors: string;
  unsavedChanges: string;
  discardChangesTitle: string;
  discardChangesDescription: string;
  stayOnPage: string;
  discardChanges: string;
  recordedTimeUnavailable: string;
  progressComplete: (percent: string) => string;
  decrease: (fieldLabel: string) => string;
  increase: (fieldLabel: string) => string;
};

const defaultCoreStrings: CoreStrings = {
  searchOptions: "Search options",
  noMatchingOptions: "No matching options",
  selectedOptions: (fieldLabel) => (fieldLabel ? "Selected " + fieldLabel : "Selected options"),
  remove: (itemLabel) => "Remove " + itemLabel,
  dismiss: (itemLabel) => "Dismiss " + itemLabel,
  moreActions: "More actions",
  notifications: "Notifications",
  help: (topic) => "Help: " + topic,
  closeHelp: "Close help",
  close: "Close",
  loading: "Loading",
  pagination: "Pagination",
  previous: "Previous",
  next: "Next",
  pageOf: (page, pageCount) => "Page " + page + " of " + pageCount,
  recordWindow: "Record window",
  startDate: "Start date",
  endDate: "End date",
  dateRange: "Date range",
  endBeforeStart: "End date must be on or after the start date.",
  datesUseTimeZone: (timeZone) => "Dates use " + timeZone + ". This control does not convert timezones.",
  correctErrors: "Correct the following before continuing",
  unsavedChanges: "You have unsaved changes.",
  discardChangesTitle: "Discard unsaved changes?",
  discardChangesDescription: "Your unsaved changes will be lost.",
  stayOnPage: "Stay on this page",
  discardChanges: "Discard changes",
  recordedTimeUnavailable: "Recorded time unavailable",
  progressComplete: (percent) => percent + " complete",
  decrease: (fieldLabel) => "Decrease " + fieldLabel,
  increase: (fieldLabel) => "Increase " + fieldLabel,
};

export const defaultStrings: BrentwoodStrings = { ...defaultCoreStrings, ...defaultPatternStrings };

/** Overrides for any string; pattern namespaces can be overridden one key at a time. */
export type BrentwoodStringOverrides = Partial<CoreStrings> & {
  [Namespace in keyof PatternStrings]?: Partial<PatternStrings[Namespace]>;
};

/** @internal Exported for tests; applications pass overrides to BrentwoodProvider. */
export function mergeStrings(overrides?: BrentwoodStringOverrides): BrentwoodStrings {
  if (!overrides) return defaultStrings;
  const merged: Record<string, unknown> = { ...defaultStrings };
  for (const [key, value] of Object.entries(overrides)) {
    const base = merged[key];
    merged[key] =
      value && typeof value === "object" && base && typeof base === "object" ? { ...base, ...value } : value;
  }
  return merged as BrentwoodStrings;
}

export type BrentwoodSettings = {
  /** BCP 47 locale for numbers and dates the design system formats. */
  locale: string;
  /** IANA time zone for displayed timestamps, normally the signed-in person's zone. */
  timeZone: string;
  strings: BrentwoodStrings;
};

const BrentwoodContext = createContext<BrentwoodSettings>({
  locale: "en-US",
  timeZone: "UTC",
  strings: defaultStrings,
});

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
  const value = useMemo(() => ({ locale, timeZone, strings: mergeStrings(strings) }), [locale, timeZone, strings]);
  return <BrentwoodContext.Provider value={value}>{children}</BrentwoodContext.Provider>;
}

/** Current locale, time zone and interface text. */
export function useBrentwood(): BrentwoodSettings {
  return useContext(BrentwoodContext);
}
