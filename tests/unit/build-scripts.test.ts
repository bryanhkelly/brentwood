import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { buildTokens, toToken } from "../../scripts/tokens.mjs";
import { layerOf, stabilityOf } from "../../scripts/catalog-classification.mjs";
import { rewriteSpecifiers } from "../../scripts/fix-declaration-extensions.mjs";
import { routeBudgetFindings } from "../../scripts/route-budgets.mjs";

describe("DTCG token export", () => {
  const tokens = buildTokens(readFileSync(new URL("../../src/styles.css", import.meta.url), "utf8"));
  test("translates value kinds", () => {
    expect(toToken("#135fdb")).toMatchObject({ $type: "color", $value: { hex: "#135fdb", colorSpace: "srgb" } });
    expect(toToken("1.5rem")).toEqual({ $type: "dimension", $value: { value: 1.5, unit: "rem" } });
    expect(toToken("150ms")).toEqual({ $type: "duration", $value: { value: 150, unit: "ms" } });
    expect(toToken("clamp(1rem,2vw,2rem)")).toBeNull();
  });
  test("carries dark values and aliases", () => {
    const primary = tokens.color.primary!;
    expect(primary.$value).toMatchObject({ hex: "#135fdb" });
    expect(primary.$extensions["com.becomuna.brentwood"]?.modes?.dark).toMatchObject({ hex: "#6ea3ff" });
    expect(tokens.color["eyebrow-color"]!.$value).toBe("{color.workspace-accent-ink}");
    expect(tokens.fontFamily.sans!.$value[0]).toBe("DM Sans Variable");
  });
  test("every literal color token has a dark value (aliases follow their target)", () => {
    type Token = { $value: unknown; $extensions: Record<string, { modes?: unknown }> };
    const missing = Object.entries(tokens.color as Record<string, Token>)
      .filter(([, token]) => typeof token.$value !== "string" && !token.$extensions["com.becomuna.brentwood"]!.modes)
      .map(([name]) => name);
    expect(missing).toEqual([]);
  });
});

describe("catalog classification", () => {
  test("layers", () => {
    expect(layerOf("ui/button", "Button")).toBe("core");
    expect(layerOf("ui/structured-fields", "AddressFields")).toBe("pattern");
    expect(layerOf("workspace/record-layout", "RecordHeader")).toBe("pattern");
    expect(layerOf("workspace/education-records", "ClassScoreMatrix")).toBe("domain");
    expect(layerOf("workspace/report-chart", "ReportChart")).toBe("analytics");
  });
  test("maturity", () => {
    expect(stabilityOf("ui/button", "Button")).toBe("foundation-candidate");
    expect(stabilityOf("ui/popover", "Popover")).toBe("candidate");
    expect(stabilityOf("workspace/workspace-shell", "WorkspaceShell")).toBe("experimental");
  });
});

describe("declaration specifier rewriting", () => {
  const target = (path: string) => (path.endsWith("/ui") ? path + "/index.js" : path + ".js");
  test("adds explicit extensions to relative specifiers", () => {
    expect(rewriteSpecifiers('export * from "./components/ui/button";', target)).toBe(
      'export * from "./components/ui/button.js";',
    );
    expect(rewriteSpecifiers("import { a } from '../ui';", target)).toBe("import { a } from '../ui/index.js';");
    expect(rewriteSpecifiers('type T = import("./x").T;', target)).toBe('type T = import("./x.js").T;');
  });
  test("leaves packages and explicit extensions alone", () => {
    const source = 'import React from "react";\nexport * from "./a.js";\nimport "./styles.css";';
    expect(rewriteSpecifiers(source, target)).toBe(source);
  });
});

describe("consumer page budgets", () => {
  // Measured December 6, 2026 on Becomuna 07360f69: approved package versus candidate.
  const measured = {
    initial: { before: 138243, after: 135201 },
    routes: [
      { module: "src/pages/intelligence-page.tsx", before: 151436, after: 161162 },
      { module: "src/pages/class-detail.tsx", before: 144487, after: 146520 },
      { module: "src/pages/new-page.tsx", before: null, after: 90000 },
    ],
  };
  test("pass the first measured comparison", () => {
    expect(routeBudgetFindings(measured)).toEqual([]);
  });
  test("flag initial and page growth past the limits", () => {
    const grown = {
      initial: { before: 100000, after: 106000 },
      routes: [{ module: "src/pages/a.tsx", before: 100000, after: 111000 }],
    };
    expect(routeBudgetFindings(grown)).toEqual([
      "initial JavaScript grew 6.0% (limit 5%)",
      "src/pages/a.tsx grew 11.0% (limit 10%)",
    ]);
  });
});
