import { useContext, useMemo } from "react";
import { BrentwoodContext, defaultCoreStrings, type CoreStrings } from "./core-context";
import { defaultPatternStrings, type PatternStrings } from "./pattern-strings";

/** Every string, with defaults applied. This is what components read. */
type CompleteStrings = CoreStrings & PatternStrings;

type WithOptional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * Interface text supplied by the design system itself (labels it adds around caller content).
 * Caller-provided labels and props always win over these defaults. Functions receive the
 * caller's own text so translations control word order.
 *
 * Strings added after the approved downstream package are optional here, so an application that
 * builds a full set keeps compiling. Make them required when the downstream baseline is promoted.
 */
export type BrentwoodStrings = Omit<
  CompleteStrings,
  "activity" | "collection" | "common" | "communication" | "content" | "media" | "profile" | "questionnaire" | "status"
> &
  Partial<Pick<CompleteStrings, "activity" | "profile" | "questionnaire">> & {
    communication: WithOptional<CompleteStrings["communication"], "messageFrom" | "replyingTo">;
    media: WithOptional<CompleteStrings["media"], "chapters" | "seekTo">;
    collection: WithOptional<
      CompleteStrings["collection"],
      "rowActions" | "scrollArea" | "sortByMultiple" | "sortAdditiveHint"
    >;
    common: WithOptional<CompleteStrings["common"], "collapse">;
    content: WithOptional<
      CompleteStrings["content"],
      | "emphasisUnderline"
      | "textFormatting"
      | "textStyle"
      | "linkAddress"
      | "addLink"
      | "mention"
      | "chooseMention"
      | "addMention"
      | "undo"
      | "redo"
    >;
    status: Omit<CompleteStrings["status"], "query" | "empty"> & {
      query?: Partial<CompleteStrings["status"]["query"]>;
      empty?: CompleteStrings["status"]["empty"];
    };
  };

export const defaultStrings: CompleteStrings = { ...defaultCoreStrings, ...defaultPatternStrings };

/** Overrides for any string; pattern namespaces can be overridden one key at a time. */
export type BrentwoodStringOverrides = Partial<CoreStrings> & {
  [Namespace in Exclude<keyof PatternStrings, "status">]?: Partial<PatternStrings[Namespace]>;
} & {
  status?: Partial<Omit<PatternStrings["status"], "query">> & {
    query?: Partial<PatternStrings["status"]["query"]>;
  };
};

const mergedByOverrides = new WeakMap<BrentwoodStringOverrides, CompleteStrings>();

/** @internal Exported for tests; applications pass overrides to BrentwoodProvider.
 * Merged once per overrides object, not once per component. */
export function mergeStrings(overrides?: BrentwoodStringOverrides): CompleteStrings {
  if (!overrides) return defaultStrings;
  const cached = mergedByOverrides.get(overrides);
  if (cached) return cached;
  const merged: Record<string, unknown> = { ...defaultStrings };
  for (const [key, value] of Object.entries(overrides)) {
    const base = merged[key];
    merged[key] =
      value && typeof value === "object" && base && typeof base === "object" ? { ...base, ...value } : value;
  }
  mergedByOverrides.set(overrides, merged as CompleteStrings);
  return merged as CompleteStrings;
}

export type BrentwoodSettings = {
  /** BCP 47 locale for numbers and dates the design system formats. */
  locale: string;
  /** IANA time zone for displayed timestamps, normally the signed-in person's zone. */
  timeZone: string;
  strings: BrentwoodStrings;
};

/** Current locale, time zone and interface text. */
export function useBrentwood(): BrentwoodSettings & { strings: CompleteStrings } {
  const settings = useContext(BrentwoodContext);
  return useMemo(
    () => ({ locale: settings.locale, timeZone: settings.timeZone, strings: mergeStrings(settings.overrides) }),
    [settings],
  );
}
