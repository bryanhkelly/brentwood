import { createContext, useContext, useMemo } from "react";
import type { BrentwoodStringOverrides } from "./string-types";

export type CoreStrings = {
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

export const defaultCoreStrings: CoreStrings = {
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

export const sharedCoreStrings = {
  forms: {
    required: "(required)",
    recommended: "(recommended)",
    selectOption: "Select an option.",
    choose: "Choose one",
    noChoices: "Nothing to choose from yet",
    selectAtLeastOne: "Select at least one option.",
    requirementMet: "(met)",
    requirementNotMet: "(not met)",
  },
  common: {
    unavailable: "Unavailable",
    collapse: "Collapse",
    retry: "Retry",
    lastUpdated: (time: string) => "Last updated: " + time,
    dismissNotice: "Dismiss notice",
  },
  status: {
    query: {
      loading: "Loading…",
      retrying: "Retrying…",
      notLoaded: "Nothing loaded yet",
      restricted: "Restricted",
      unavailable: "Temporarily unavailable",
      permanentlyUnavailable: "Unavailable",
      error: "Refresh failed",
      refreshing: "Refreshing",
      stale: "Previously loaded information",
      offline: "Offline",
      partial: "Some information unavailable",
    },
    empty: {
      records: "No records yet",
      matches: "No matching records",
      "first-use": "Nothing here yet",
      unconfigured: "Not set up yet",
    },
  },
  activity: {
    "class-session": "Class session",
    "online-class": "Live online class",
    assignment: "Assignment",
    assessment: "Quiz or examination",
    milestone: "Academic milestone",
    "office-hours": "Office hours",
    "community-event": "Community event",
    workshop: "Workshop",
    "study-group": "Study group",
    conference: "Conference",
    appointment: "Appointment",
    personal: "Personal event",
    observance: "Observance",
  },
};

const defaultControlStrings = { ...defaultCoreStrings, ...sharedCoreStrings };

type ControlStrings = typeof defaultControlStrings;
const mergedByOverrides = new WeakMap<BrentwoodStringOverrides, ControlStrings>();

/** Internal: merge partial namespaces at every supported depth. Functions
 * and scalar strings remain atomic; undefined does not erase a default. */
export function mergeStringOverrides<T extends object>(defaults: T, overrides: object): T {
  const isRecord = (value: unknown): value is Record<string, unknown> =>
    value !== null && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype;
  const merged: Record<string, unknown> = { ...(defaults as Record<string, unknown>) };
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined || key === "__proto__" || key === "constructor" || key === "prototype") continue;
    const base = merged[key];
    merged[key] = isRecord(value) && isRecord(base) ? mergeStringOverrides(base, value) : value;
  }
  return merged as T;
}

/** Merged once per overrides object, not once per component. */
export function mergeCoreStrings(overrides?: BrentwoodStringOverrides): ControlStrings {
  if (!overrides) return defaultControlStrings;
  let merged = mergedByOverrides.get(overrides);
  if (!merged) {
    merged = mergeStringOverrides(defaultControlStrings, overrides);
    mergedByOverrides.set(overrides, merged);
  }
  return merged;
}

type ContextSettings = {
  locale: string;
  timeZone: string;
  overrides?: BrentwoodStringOverrides;
  onDeferredFeatureRecovery?: (error: Error) => void;
};

export const BrentwoodContext = createContext<ContextSettings>({ locale: "en-US", timeZone: "UTC" });

/** Internal controls resolve only core copy, keeping the pattern dictionary tree-shakable. */
export function useCoreBrentwood() {
  const settings = useContext(BrentwoodContext);
  return useMemo(
    () => ({ locale: settings.locale, timeZone: settings.timeZone, strings: mergeCoreStrings(settings.overrides) }),
    [settings],
  );
}

type ScopeCache = {
  defaults: CoreStrings & object;
  overrides: WeakMap<BrentwoodStringOverrides, CoreStrings & object>;
};
const scopedCache = new WeakMap<object, ScopeCache>();

/** Internal pattern/domain consumers name their static namespaces. The public
 * complete dictionary remains available without forcing every component to
 * import all of it. Cache each scope once per provider overrides object. */
export function mergeScopedStrings<Scope extends object>(
  scope: Scope,
  overrides?: BrentwoodStringOverrides,
): CoreStrings & Scope {
  let cache = scopedCache.get(scope);
  if (!cache) {
    cache = { defaults: { ...defaultCoreStrings, ...scope }, overrides: new WeakMap() };
    scopedCache.set(scope, cache);
  }
  if (!overrides) return cache.defaults as CoreStrings & Scope;
  let merged = cache.overrides.get(overrides);
  if (!merged) {
    const relevant = Object.fromEntries(
      Object.entries(overrides).filter(([key]) => Object.hasOwn(cache.defaults, key)),
    );
    merged = mergeStringOverrides(cache.defaults, relevant);
    cache.overrides.set(overrides, merged);
  }
  return merged as CoreStrings & Scope;
}

export function useScopedBrentwood<Scope extends object>(scope: Scope) {
  const settings = useContext(BrentwoodContext);
  return useMemo(
    () => ({
      locale: settings.locale,
      timeZone: settings.timeZone,
      strings: mergeScopedStrings(scope, settings.overrides),
    }),
    [settings, scope],
  );
}
