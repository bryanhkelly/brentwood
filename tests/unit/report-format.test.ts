// Characterization tests for analytics formatting. Read-only coverage of analytics-owned
// code (docs/ANALYTICS-CONTRACT.md); a failing case here means coordinate with that workstream.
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
