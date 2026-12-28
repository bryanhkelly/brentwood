import { describe, expect, test } from "vitest";
import { parseDecimal, stepNumber } from "../../src/components/ui/number-field";
import { progressPercent } from "../../src/components/ui/progress";
import { filterOptions } from "../../src/components/ui/combobox";
import { typeaheadMatch } from "../../src/components/ui/menu";
import { formatTimestamp } from "../../src/components/workflow/recorded-time";
import { defaultStrings, mergeStrings } from "../../src/components/ui/full-context";
import { isChunkLoadError } from "../../src/components/workspace/deferred-feature-boundary";
import { mergeCoreStrings, mergeScopedStrings } from "../../src/components/ui/core-context";
import { collectionStrings, statusStrings } from "../../src/components/ui/pattern-strings";
import { layerStringRevision, subscribeLayerStrings } from "../../src/components/ui/string-registry";

describe("parseDecimal", () => {
  test("reads plain and signed decimals", () => {
    expect(parseDecimal("12")).toBe(12);
    expect(parseDecimal(" -3.5 ")).toBe(-3.5);
    expect(parseDecimal(".25")).toBe(0.25);
    expect(parseDecimal("−2")).toBe(-2);
  });
  test("uses the locale's separators", () => {
    expect(parseDecimal("2,5", "de-DE")).toBe(2.5);
    expect(parseDecimal("1.234,5", "de-DE")).toBe(1234.5);
    expect(parseDecimal("1,234.5", "en-US")).toBe(1234.5);
    expect(parseDecimal("1 234,5", "fr-FR")).toBe(1234.5);
  });
  test("rejects anything that is not a number", () => {
    for (const text of ["", "abc", "1e3", "1.2.3", "--1", "Infinity"]) expect(parseDecimal(text)).toBeNull();
  });
});

describe("stepNumber", () => {
  test("steps and clamps", () => {
    expect(stepNumber(5, 1, {})).toBe(6);
    expect(stepNumber(5, -10, { min: 0 })).toBe(0);
    expect(stepNumber(29, 10, { max: 30 })).toBe(30);
  });
  test("keeps the step's precision", () => {
    expect(stepNumber(0.1, 1, { step: 0.2 })).toBe(0.3);
    expect(stepNumber(1.5, 1, { step: 0.5 })).toBe(2);
  });
  test("starts from min (or zero) when the draft is empty", () => {
    expect(stepNumber(null, 1, { min: 5 })).toBe(5);
    expect(stepNumber(null, 1, {})).toBe(0);
    expect(stepNumber(null, -1, { min: -10 })).toBe(0);
  });
});

describe("progressPercent", () => {
  test("computes within range", () => {
    expect(progressPercent(12, 30)).toBe(40);
    expect(progressPercent(0)).toBe(0);
    expect(progressPercent(100)).toBe(100);
  });
  test("refuses values it cannot show honestly", () => {
    for (const [value, max] of [
      [undefined, 100],
      [-1, 100],
      [101, 100],
      [Number.NaN, 100],
      [5, 0],
    ] as const)
      expect(progressPercent(value, max)).toBeNull();
  });
});

describe("filterOptions", () => {
  const options = [
    { value: "a", label: "North site", description: "Main building" },
    { value: "b", label: "Central learning center" },
  ];
  test("matches label or description case-insensitively", () => {
    expect(filterOptions(options, "NORTH").map((o) => o.value)).toEqual(["a"]);
    expect(filterOptions(options, "building").map((o) => o.value)).toEqual(["a"]);
    expect(filterOptions(options, "building", { descriptions: false })).toEqual([]);
    expect(filterOptions(options, "  ")).toHaveLength(2);
  });
});

describe("typeaheadMatch", () => {
  const items = [
    { id: "1", label: "Approve" },
    { id: "2", label: "Archive" },
    { id: "3", label: "Defer", disabled: true },
    { id: "4", label: "Duplicate" },
  ];
  test("finds the next enabled item and wraps", () => {
    expect(typeaheadMatch(items, 0, "a")).toBe(1);
    expect(typeaheadMatch(items, 1, "a")).toBe(0);
    expect(typeaheadMatch(items, 0, "d")).toBe(3);
    expect(typeaheadMatch(items, -1, "ar")).toBe(1);
    expect(typeaheadMatch(items, 0, "z")).toBe(-1);
  });
});

describe("formatRecordedTime", () => {
  test("requires an explicit offset", () => {
    expect(formatTimestamp("2026-11-20T15:30:00")).toBeNull();
    expect(formatTimestamp("not a date Z")).toBeNull();
  });
  test("formats in the requested zone and locale", () => {
    expect(formatTimestamp("2026-11-20T15:30:00Z")).toMatch(/Nov 20, 2026.*3:30.*UTC/);
    expect(formatTimestamp("2026-11-20T15:30:00Z", "Europe/Berlin", "de-DE")).toMatch(/20\..*16:30/);
    expect(formatTimestamp("2026-11-20T15:30:00Z", "Not/AZone")).toBeNull();
  });
});

describe("defaultStrings", () => {
  test("compose caller text", () => {
    expect(defaultStrings.selectedOptions("Roles")).toBe("Selected Roles");
    expect(defaultStrings.selectedOptions()).toBe("Selected options");
    expect(defaultStrings.pageOf(2, 5)).toBe("Page 2 of 5");
  });
});

describe("mergeStrings", () => {
  test("returns the English defaults without overrides", () => {
    expect(mergeStrings()).toBe(defaultStrings);
  });
  test("overrides pattern namespaces one key at a time", () => {
    const merged = mergeStrings({ schedule: { selectedDate: "Ausgewähltes Datum" }, moreActions: "Weitere Aktionen" });
    expect(merged.schedule.selectedDate).toBe("Ausgewähltes Datum");
    expect(merged.schedule).not.toBe(defaultStrings.schedule);
    expect(merged.common).toBe(defaultStrings.common);
    expect(merged.moreActions).toBe("Weitere Aktionen");
    expect(merged.searchOptions).toBe(defaultStrings.searchOptions);
  });
  test("keeps interpolated strings as functions", () => {
    const merged = mergeStrings({ collection: { selectRow: (key) => `Zeile ${key} auswählen` } });
    expect(merged.collection.selectRow("7")).toBe("Zeile 7 auswählen");
    expect(merged.collection.rowActions("Jordan Lee")).toBe("Actions for Jordan Lee");
  });
});

describe("core-only localization", () => {
  test("uses the same shared defaults without including pattern namespaces", () => {
    const strings = mergeCoreStrings();
    expect(strings.forms.required).toBe(defaultStrings.forms.required);
    expect(strings.forms.selectOption).toBe(defaultStrings.forms.selectOption);
    expect(strings.common.unavailable).toBe(defaultStrings.common.unavailable);
    expect(strings.common.retry).toBe(defaultStrings.common.retry);
    expect(strings.common.dismissNotice).toBe(defaultStrings.common.dismissNotice);
    expect(strings.common.lastUpdated).toBe(defaultStrings.common.lastUpdated);
    expect(strings.forms.recommended).toBe(defaultStrings.forms.recommended);
    expect(strings.status.query).toBe(defaultStrings.status.query);
    expect(strings.status.empty).toBe(defaultStrings.status.empty);
    expect(strings).not.toHaveProperty("schedule");
    expect(strings.status).not.toHaveProperty("saveState");
  });
  test("preserves core and nested overrides", () => {
    const strings = mergeCoreStrings({ close: "Schließen", forms: { required: "(Pflichtfeld)" } });
    expect(strings.close).toBe("Schließen");
    expect(strings.forms.required).toBe("(Pflichtfeld)");
    expect(strings.forms.selectAtLeastOne).toBe(defaultStrings.forms.selectAtLeastOne);
  });
});

describe("isChunkLoadError", () => {
  test("recognizes failed module downloads across bundlers and engines", () => {
    expect(isChunkLoadError(new TypeError("Failed to fetch dynamically imported module: /a.js"))).toBe(true);
    expect(isChunkLoadError(new TypeError("Importing a module script failed."))).toBe(true);
    expect(isChunkLoadError(new TypeError("error loading dynamically imported module: /a.js"))).toBe(true);
    expect(isChunkLoadError(Object.assign(new Error("Loading chunk 42 failed."), { name: "ChunkLoadError" }))).toBe(
      true,
    );
  });
  test("leaves feature defects to the application's error boundary", () => {
    expect(isChunkLoadError(new TypeError("Cannot read properties of undefined (reading 'map')"))).toBe(false);
    expect(isChunkLoadError("Failed to fetch dynamically imported module")).toBe(false);
  });
});

describe("scoped localization", () => {
  test("uses the same selected defaults and nested overrides without unrelated namespaces", () => {
    const scope = { collection: collectionStrings, status: statusStrings };
    const overrides = { status: { query: { loading: "Laden…" } }, schedule: { selectedDate: "Datum" } };
    const scoped = mergeScopedStrings(scope, overrides);
    const all = mergeStrings(overrides);
    expect(scoped.collection).toBe(all.collection);
    expect(scoped.status).toEqual(all.status);
    expect(scoped.close).toBe(all.close);
    expect(scoped).not.toHaveProperty("schedule");
    expect(mergeScopedStrings(scope, overrides)).toBe(scoped);
  });
});

describe("nested localization and late layer registration", () => {
  test("one localized query state preserves every other default", () => {
    const overrides = { status: { query: { loading: "Laden…" } } };
    for (const merged of [mergeCoreStrings(overrides), mergeStrings(overrides)]) {
      expect(merged.status.query.loading).toBe("Laden…");
      expect(merged.status.query.error).toBe("Refresh failed");
      expect(merged.status.query.restricted).toBe("Restricted");
    }
  });

  test("a lazy layer refreshes a previously merged override object", async () => {
    const overrides = { schedule: { selectedDate: "Datum" } };
    const before = mergeStrings(overrides);
    const revision = layerStringRevision();
    let updates = 0;
    const unsubscribe = subscribeLayerStrings(() => updates++);
    // Simulate a layer loaded after a pattern consumer has rendered.
    const { registerPageStrings } = await import("../../src/components/ui/page-strings");
    registerPageStrings();
    unsubscribe();
    const after = mergeStrings(overrides);
    expect(layerStringRevision()).toBe(revision + 1);
    expect(updates).toBe(1);
    expect(after).not.toBe(before);
    expect(after.accountSessions.title).toBe("Devices and sessions");
    expect(after.schedule.selectedDate).toBe("Datum");
    expect(mergeStrings(overrides)).toBe(after);
  });
});

describe("string merge caching", () => {
  test("merges once per overrides object", () => {
    const overrides = { schedule: { selectedDate: "Datum" } };
    expect(mergeStrings(overrides)).toBe(mergeStrings(overrides));
    expect(mergeStrings({ ...overrides })).not.toBe(mergeStrings(overrides));
  });
});
