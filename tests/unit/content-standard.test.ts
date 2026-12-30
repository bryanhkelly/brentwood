import { describe, expect, it } from "vitest";
import { copyProblems, visibleText } from "../../scripts/check-copy.mjs";
import { formatDate, type DateStyle } from "../../src/components/ui/format-date";
import { statusText, statusTone } from "../../src/components/ui/status-vocabulary";

describe("formatDate", () => {
  it.each<[DateStyle, string]>([
    ["date", "Dec 7, 2026"],
    ["day", "Dec 7"],
    ["weekday", "Mon, Dec 7"],
    ["full", "Monday, December 7, 2026"],
    ["month", "December 2026"],
    ["shortMonth", "Dec 2026"],
    ["time", "9:00 AM"],
    ["dateTime", "Dec 7, 2026 · 9:00 AM"],
  ])("writes %s", (style, expected) => {
    expect(formatDate("2026-12-07T09:00", { style })?.replace(/\u202f/g, " ")).toBe(expected);
  });
  it("never moves a calendar date between time zones", () => {
    expect(formatDate("2026-12-07", { timeZone: "Pacific/Honolulu" })).toBe("Dec 7, 2026");
    expect(formatDate("2026-12-07T02:00:00Z", { timeZone: "America/Los_Angeles" })).toBe("Dec 6, 2026");
  });
  it("follows the locale", () => {
    expect(formatDate("2026-12-07", { style: "day", locale: "en-GB" })).toBe("7 Dec");
  });
  it.each(["2026-02-30", "25:00", "Dec 7", ""])("returns null for %j", (value) => {
    expect(formatDate(value)).toBeNull();
  });
});

describe("status vocabulary", () => {
  it("gives a word one tone however it is written", () => {
    expect(statusTone("pending")).toBe("attention");
    expect(statusTone("Pending")).toBe(statusTone("pending"));
    expect(statusTone("in_progress")).toBe(statusTone("In progress"));
  });
  it("writes statuses in sentence case", () => {
    expect(statusText("in_progress")).toBe("In progress");
  });
});

describe("copy check", () => {
  it("reports system words and machine dates", () => {
    expect(copyProblems("The canonical record")).toHaveLength(1);
    expect(copyProblems("Due 2026-12-07")).toHaveLength(1);
    expect(copyProblems("Due Dec 7, 2026")).toEqual([]);
  });
  it("reads visible text, not code", () => {
    const source = 'const canonical = read("canonical-key"); export const A = () => <p title="Class list">Hello</p>;';
    expect(visibleText("a.tsx", source).map((item) => item.text)).toEqual(["Class list", "Hello"]);
  });
});
