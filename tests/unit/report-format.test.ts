// Analytics formatting contracts: explicit source currency and locale-aware presentation.
import { describe, expect, test } from "vitest";
import {
  formatReportAxis,
  formatReportChange,
  formatReportRelativeChange,
  formatReportValue,
  isReportValue,
  reportTargetAttainment,
  reportValueComparison,
} from "../../src/components/workspace/report-value-format";

describe("formatReportValue", () => {
  test("formats each unit without converting it", () => {
    expect(formatReportValue(1234, "count")).toBe("1,234");
    expect(formatReportValue(12.345, "decimal")).toBe("12.35");
    expect(formatReportValue(45, "percent")).toBe("45%");
    expect(formatReportValue(1500, "usd")).toBe("$1,500.00");
    expect(formatReportValue(-20, "signed-usd")).toBe("−$20.00");
    expect(formatReportValue(3, "hours")).toBe("3 h");
    expect(formatReportValue(2.5, "ratio")).toBe("2.5:1");
  });
  test("reports invalid values as unavailable, never as zero", () => {
    for (const [value, format] of [
      [null, "count"],
      [undefined, "count"],
      [-1, "count"],
      [1.5, "count"],
      [101, "percent"],
      [Number.NaN, "decimal"],
    ] as const)
      expect(formatReportValue(value, format)).toBe("Unavailable");
  });
});

describe("comparisons", () => {
  test("relative change only against a positive prior", () => {
    expect(reportValueComparison(120, 100)).toEqual({ current: 120, prior: 100, change: 20, relativePercent: 20 });
    expect(reportValueComparison(5, 0)?.relativePercent).toBeNull();
    expect(reportValueComparison(null, 10)).toBeNull();
  });
  test("change text uses percentage points for percentages", () => {
    expect(formatReportChange(5, "percent")).toBe("+5 pp");
    expect(formatReportChange(-3, "count")).toBe("−3");
    expect(formatReportRelativeChange(12.345)).toBe("+12.3%");
    expect(formatReportRelativeChange(0.04)).toBe("0%");
  });
  test("target attainment", () => {
    expect(reportTargetAttainment(50, 200)).toEqual({ percent: 25, visualValue: 50 });
    expect(reportTargetAttainment(50, 0)).toBeNull();
    expect(reportTargetAttainment(5, 10, "signed-count")).toBeNull();
  });
  test("axis labels compact large values", () => {
    expect(formatReportAxis(12500)).toBe("12.5K");
    expect(formatReportAxis(-1, "count")).toBe("");
    expect(isReportValue(3, "count")).toBe(true);
  });
});

describe("localized report measures", () => {
  test("uses locale without changing the source currency", () => {
    const options = { locale: "de-DE", currency: "EUR" };
    expect(formatReportValue(1234.5, "currency", options)).toBe(
      new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(1234.5),
    );
    expect(formatReportValue(1234.5, "decimal", { locale: "fr-FR" })).toBe(
      new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(1234.5),
    );
    expect(formatReportValue(1500, "usd", { locale: "de-DE" })).toBe(
      new Intl.NumberFormat("de-DE", { style: "currency", currency: "USD" }).format(1500),
    );
    expect(formatReportValue(-20, "signed-currency", options)).toBe(
      "−" + new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(20),
    );
    expect(formatReportAxis(12500, "currency", options)).toBe(
      new Intl.NumberFormat("de-DE", {
        style: "currency",
        currency: "EUR",
        notation: "compact",
        maximumFractionDigits: 1,
        minimumFractionDigits: 0,
      }).format(12500),
    );
  });
  test("refuses missing, invalid, or contradictory source currency", () => {
    expect(formatReportValue(10, "currency")).toBe("Unavailable");
    expect(formatReportValue(10, "currency", { currency: "ZZZ" })).toBe("Unavailable");
    expect(formatReportValue(10, "usd", { currency: "EUR" })).toBe("Unavailable");
    expect(formatReportAxis(10, "currency")).toBe("");
    expect(formatReportValue(null, "currency", { unavailable: "Nicht verfügbar" })).toBe("Nicht verfügbar");
  });
});
