import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
import { auditFoundationSource, auditFoundationStylesheet } from "../scripts/audit-foundation-consumers.mjs";
const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
// Verify only explicit semantic color contracts; this is not a source styling scanner.
const hexTokens = (block) =>
  Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((m) => [m[1], m[2]]));
function ruleBody(selector) {
  const start = css.indexOf(selector + " {");
  assert.ok(start >= 0, "Missing theme rule: " + selector);
  const open = css.indexOf("{", start);
  return css.slice(open + 1, css.indexOf("}", open));
}
const light = hexTokens(ruleBody(":root"));
const darkBody = ruleBody('[data-theme="dark"]');
const themes = { light, dark: { ...light, ...hexTokens(darkBody) } };
test("all PageFrame widths share one responsive outer gutter", () => {
  assert.deepEqual(
    [...css.matchAll(/--page-gutter:\s*([^;]+);/g)].map((match) => match[1].trim()),
    ["1rem", "0.75rem"],
  );
  assert.match(ruleBody(":root"), /--page-pad-top: var\(--page-gutter\);/);
  assert.ok(!css.includes(".can-page[data-dashboard-page] {"));
});
test("selection follows the blue action family in both themes", () => {
  for (const palette of Object.values(themes)) {
    assert.equal(palette.selection, palette.primary);
  }
});
test("compact and wide dock sizing applies only to docked workspaces", () => {
  for (const size of ["compact", "wide"]) {
    assert.ok(css.includes(`[data-support-panel-size="${size}"]:not([data-support-panel-expanded])`));
  }
});
test("system theme mirrors the dark theme exactly", () => {
  assert.equal(ruleBody('[data-theme="system"]'), darkBody);
});
test("light region restores exactly the tokens dark changes, with :root values", () => {
  const restore = Object.fromEntries(
    [...ruleBody('[data-theme="light"]').matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
  );
  const rootAll = Object.fromEntries(
    [...ruleBody(":root").matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
  );
  const darkNames = [...darkBody.matchAll(/--([\w-]+):/g)].map((m) => m[1]);
  assert.deepEqual(Object.keys(restore).sort(), [...darkNames].sort());
  for (const [name, value] of Object.entries(restore)) assert.equal(value, rootAll[name], name);
});
test("standard density restores :root sizing", () => {
  const restore = Object.fromEntries(
    [...ruleBody('[data-density="standard"]:not(.v7-table)').matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [
      m[1],
      m[2].trim(),
    ]),
  );
  const rootAll = Object.fromEntries(
    [...ruleBody(":root").matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
  );
  const compact = [...ruleBody('[data-density="compact"]:not(.v7-table)').matchAll(/--([\w-]+):/g)].map((m) => m[1]);
  assert.deepEqual(Object.keys(restore).sort(), [...compact].sort());
  for (const [name, value] of Object.entries(restore)) assert.equal(value, rootAll[name], name);
});
test("density resets use immutable default tokens rather than duplicate literals", () => {
  const root = Object.fromEntries(
    [...ruleBody(":root").matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
  );
  const reset = ruleBody('[data-density="standard"]:not(.v7-table)');
  const compact = ruleBody('[data-density="compact"]:not(.v7-table)');
  const comfortable = ruleBody('[data-density="comfortable"]:not(.v7-table)');
  const names = [...reset.matchAll(/--([\w-]+):/g)].map((m) => m[1]);
  for (const name of names) {
    assert.equal(root[name], "var(--" + name + "-default)");
    assert.match(root[name + "-default"], /^\d+(?:\.\d+)?rem$/);
    assert.ok(!compact.includes("--" + name + "-default:"));
    assert.ok(!comfortable.includes("--" + name + "-default:"));
  }
  assert.deepEqual([...comfortable.matchAll(/--([\w-]+):/g)].map((m) => m[1]).sort(), names.sort());
});
test("explicit table density uses immutable cell spacing without inheriting a parent density", () => {
  const roles = {
    compact: "table-cell-compact",
    standard: "table-cell-standard-default",
    comfortable: "table-cell-comfortable-default",
  };
  for (const [density, token] of Object.entries(roles)) {
    assert.equal(ruleBody(`.v7-table[data-density="${density}"]`).trim(), `--table-cell-y: var(--${token});`);
  }
  assert.match(ruleBody(".v7-table"), /--table-cell-y: var\(--table-cell-standard\);/);
});
test("layout spacing and surface padding consume the semantic spacing roles", () => {
  for (const role of ["compact", "standard", "relaxed", "section"]) {
    assert.equal(ruleBody(`.v7-layout[data-gap="${role}"]`).trim(), `--layout-gap: var(--space-${role});`);
  }
  for (const role of ["compact", "standard", "relaxed"]) {
    assert.equal(ruleBody(`.v7-surface[data-padding="${role}"]`).trim(), `padding: var(--space-${role});`);
  }
});
test("strong typography owns weight without changing size or line height", () => {
  assert.equal(ruleBody('.v7-type[data-weight="medium"]').trim(), "font-weight: 500;");
  assert.equal(ruleBody('.v7-type[data-weight="strong"]').trim(), "font-weight: 600;");
});
test("dark theme overrides every light color token", () => {
  const missing = Object.keys(light).filter((name) => !(name in hexTokens(darkBody)));
  assert.deepEqual(missing, []);
});
const pairs = [
  ["foreground", "background", 4.5],
  ["foreground", "card", 4.5],
  ["muted-foreground", "background", 4.5],
  ["muted-foreground", "muted", 4.5],
  ["primary-foreground", "primary", 4.5],
  ["destructive-foreground", "destructive", 4.5],
  ["primary", "accent", 4.5],
  ["input", "card", 3],
  ["ring", "card", 3],
  ["selection", "selection-surface", 4.5],
  ["selection", "card", 4.5],
  ["selection-foreground", "selection", 4.5],
  ["success", "card", 4.5],
  ["warning", "card", 4.5],
  ["danger", "card", 4.5],
  ["info", "card", 4.5],
  ["workspace-accent-ink", "background", 4.5],
  ["foreground", "editorial-surface", 4.5],
  ["muted-foreground", "editorial-surface", 4.5],
  ["primary", "editorial-surface", 4.5],
  ["ring", "editorial-surface", 3],
  ["foreground", "secondary", 4.5],
  ["foreground", "accent", 4.5],
  ["popover-foreground", "popover", 4.5],
  ["sidebar-foreground", "sidebar", 4.5],
  ["sidebar-primary-foreground", "sidebar-primary", 4.5],
  ["sidebar-primary", "sidebar-accent", 4.5],
  ["input", "background", 3],
  ["ring", "background", 3],
  ["primary-foreground", "primary-hover", 4.5],
  ["destructive-foreground", "destructive-hover", 4.5],
  ["action-outline", "action-outline-surface", 4.5],
  ["action-outline", "background", 3],
  ["action-outline-hover-foreground", "action-outline-hover", 4.5],
  ["action-outline-hover-foreground", "action-outline-pressed", 4.5],
  ["muted-foreground", "background", 4.5],
  ["card", "ink", 4.5],
  ["primary", "card", 4.5],
  ["primary", "background", 4.5],
  ...["neutral", "info", "success", "warning", "danger"].flatMap((t) => [
    ["status-" + t + "-foreground", "status-" + t + "-background", 4.5],
    ["status-" + t + "-accent", "status-" + t + "-background", 3],
  ]),
  ...["learning", "assessment", "community", "study", "conference", "personal", "observance", "service"].flatMap(
    (category) => [
      ["calendar-" + category + "-foreground", "calendar-" + category + "-background", 4.5],
      ["calendar-" + category + "-accent", "calendar-" + category + "-background", 3],
    ],
  ),
  ...Array.from({ length: 4 }, (_, i) => ["report-series-" + (i + 1), "card", 3]),
];
function luminance(hex) {
  assert.ok(hex, "Missing color token");
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
for (const [theme, palette] of Object.entries(themes))
  for (const [a, b, min] of pairs)
    test(theme + ": " + a + " on " + b, () => {
      const x = luminance(palette[a]),
        y = luminance(palette[b]);
      const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      assert.ok(ratio >= min, ratio.toFixed(2) + " must be >= " + min);
    });

test("Brentwood components do not stack focus rings on their visual boundaries", () => {
  const root = new URL("../src/components/", import.meta.url);
  const violations = readdirSync(root, { recursive: true })
    .filter((path) => /\.(tsx|ts)$/.test(path) && !path.endsWith(".stories.tsx"))
    .filter((path) =>
      /(?:focus-visible|focus-within):ring-(?:\d|offset|inset)/.test(readFileSync(new URL(path, root), "utf8")),
    );
  assert.deepEqual(violations, [], "Use the shared single-boundary focus treatment");
});
test("focus uses one contiguous outline and preserves forced-colors visibility", () => {
  assert.match(
    css,
    /\.v7-focus-boundary:focus-visible,[\s\S]*?outline: 2px solid var\(--ring\);\s*outline-offset: -2px;/,
  );
  assert.match(
    css,
    /\.v7-focus-unbordered:focus-visible,[\s\S]*?outline: 2px solid var\(--ring\);\s*outline-offset: 0;/,
  );
  assert.match(css, /@media \(forced-colors: active\) \{[\s\S]*?outline: 2px solid Highlight !important;/);
});

// Verify the same AST scanner that generates the broader ownership inventory.
test("foundation consumer audit detects native, computed, and spacing overrides", () => {
  const fixture = `
    const classes = "text-sm font-semibold";
    const mutable = getExternalClasses();
    const view = <>
      <Typography weight="strong" className="mt-auto block" />
      <Typography className={cn(classes, active && "md:leading-tight")} />
      <h2 className="font-bold">Heading</h2>
      <legend><Typography variant="label">Legend</Typography></legend>
      <Stack gap="standard" className={active ? "gap-4" : "min-w-0"} />
      <Surface padding="standard" style={{ padding: 12 }} />
      <Grid className="gap-[var(--space-standard)]" />
      <p style={{ fontSize: 12, "--space-standard": "8px" }} />
      <Typography className={mutable} />
    </>;
  `;
  const findings = auditFoundationSource(fixture);
  const values = (kind) => findings.filter((finding) => finding.kind === kind).map((finding) => finding.value);
  assert.deepEqual(values("typography-override"), ["text-sm", "font-semibold", "md:leading-tight"]);
  assert.deepEqual(values("native-text-candidate"), ["font-bold"]);
  assert.deepEqual(values("canonical-spacing-override"), ["gap-4", "padding: 12", "gap-[var(--space-standard)]"]);
  assert.deepEqual(values("inline-type-candidate"), ["fontSize: 12"]);
  assert.deepEqual(values("local-token-definition"), ['"--space-standard": "8px"']);
  assert.deepEqual(values("unresolved-class-expression"), ["{mutable}"]);
});

test("audit recovers computed classes and inspects statically known spread props", () => {
  const fixture = [
    'const data = { title: "name", id: "one" };',
    'const local = { className: "font-bold" };',
    "const style = { style: { padding: 8 } };",
    "const view = <>",
    '<Typography className={"text-" + (large ? "xl" : "sm")} />',
    "<Typography className={`text-sm ${external} font-medium`} />",
    "<Typography {...local} />",
    "<Surface {...style} />",
    "<span {...data} />",
    "<Stack {...external} />",
    '<h2 className="sr-only">Heading</h2>',
    '<legend><Typography variant="label">Title</Typography></legend>',
    "</>;",
  ].join("\n");
  const findings = auditFoundationSource(fixture);
  const values = (kind) => findings.filter((finding) => finding.kind === kind).map((finding) => finding.value);
  assert.deepEqual(values("typography-override"), ["text-xl", "text-sm", "text-sm", "font-medium", "font-bold"]);
  assert.deepEqual(values("canonical-spacing-override"), ["padding: 8"]);
  assert.deepEqual(values("spread-review"), ["local", "style", "external"]);
  assert.deepEqual(values("spread-data-only"), ["data"]);
  assert.equal(values("native-semantic-owned").length, 2);
  assert.equal(values("unresolved-class-expression").length, 1);
});

test("audit resolves finite variant maps without hiding external or missing values", () => {
  const fixture = `
    const appearances = {
      neutral: { surface: "p-4", ink: "font-bold" },
      danger: { surface: "p-[var(--space-standard)]", ink: "text-destructive" },
    };
    const view = <>
      <div className={cn("p-2", appearances.neutral.surface)} />
      <span className={appearances["neutral"].ink} />
      <Typography className={appearances[external].surface} />
      <div className={appearances.missing} />
      <div className={external.neutral} />
    </>;
  `;
  const findings = auditFoundationSource(fixture);
  const values = (kind) => findings.filter((finding) => finding.kind === kind).map((finding) => finding.value);
  assert.deepEqual(values("spacing-candidate"), ["p-2", "p-4", "p-4"]);
  assert.deepEqual(values("native-text-candidate"), ["font-bold"]);
  assert.deepEqual(values("unresolved-class-expression"), ["{appearances.missing}", "{external.neutral}"]);
});

test("audit does not resolve shadowed aliases and recognizes inline shorthand properties", () => {
  const fixture = `
    const classes = "font-bold";
    function View(classes) {
      const fontSize = 12;
      const height = 64;
      return <Typography className={classes} style={{ fontSize, height }} />;
    }
  `;
  const findings = auditFoundationSource(fixture);
  assert.equal(findings.filter((finding) => finding.kind === "unresolved-class-expression").length, 1);
  assert.deepEqual(
    findings.filter((finding) => finding.kind === "typography-override").map((finding) => finding.value),
    ["fontSize"],
  );
  assert.equal(findings.filter((finding) => finding.kind === "unresolved-inline-style").length, 0);
});

test("authored CSS inventory includes semantic declarations without treating comments as rules", () => {
  const findings = auditFoundationStylesheet(`
    /* font-size: 99px; */
    :root { --space-standard: 1rem; }
    .sample {
      font-size: var(--type-body-size);
      gap: 12px;
      padding-inline: var(--space-standard);
    }
  `);
  assert.deepEqual(
    findings.map((finding) => [finding.kind, finding.property, finding.value]),
    [
      ["css-token-definition", "--space-standard", "1rem"],
      ["css-typography-declaration", "font-size", "var(--type-body-size)"],
      ["css-spacing-declaration", "gap", "12px"],
      ["css-spacing-declaration", "padding-inline", "var(--space-standard)"],
    ],
  );
});

test("foundation enforcement covers important, custom size, arbitrary and tokenized overrides", () => {
  const findings = auditFoundationSource(`
    <Typography className="text-primary text-center truncate !text-xl md:font-bold! text-2xs text-section [font-size:24px]" />;
    <Label className="[letter-spacing:0.2em] [--type-label-size:2rem]" />;
    <Stack gap="standard" className="gap-[var(--space-standard)]" />;
    <Inline className="md:[column-gap:12px]" />;
    <Surface padding="compact" className="p-[var(--space-relaxed)] [padding-inline:12px]" />;
    <Grid columns={3} className="min-w-0 col-span-full" />;
    <Typography className="tabular-nums block text-muted-foreground" />;
  `);
  const values = (kind) => findings.filter((finding) => finding.kind === kind).map((finding) => finding.value);
  assert.deepEqual(values("typography-override"), [
    "!text-xl",
    "md:font-bold!",
    "text-2xs",
    "text-section",
    "[font-size:24px]",
    "[letter-spacing:0.2em]",
  ]);
  assert.deepEqual(values("canonical-spacing-override"), [
    "gap-[var(--space-standard)]",
    "md:[column-gap:12px]",
    "p-[var(--space-relaxed)]",
    "[padding-inline:12px]",
  ]);
  assert.deepEqual(values("local-token-definition"), ["[--type-label-size:2rem]"]);
});

test("canonical typography, layout, icon and color consumers cannot override their presentation contracts", () => {
  // Library components and the reference application, which demonstrates consumer use.
  const gated = [
    "typography-override",
    "canonical-spacing-override",
    "canonical-icon-size-override",
    "local-token-definition",
    "literal-color",
  ];
  const violations = [];
  for (const scope of ["src/components/", "apps/reference/"]) {
    for (const entry of readdirSync(new URL("../" + scope, import.meta.url), { recursive: true })) {
      const path = scope + String(entry).replaceAll("\\", "/");
      if (!path.endsWith(".tsx") || /\.(?:stories|test)\.tsx$/.test(path) || /\/(?:node_modules|dist)\//.test(path)) {
        continue;
      }
      const source = readFileSync(new URL("../" + path, import.meta.url), "utf8");
      for (const finding of auditFoundationSource(source, path)) {
        if (gated.includes(finding.kind)) violations.push(path + ":" + finding.line + " " + finding.value);
      }
    }
  }
  assert.deepEqual(violations, [], "Use canonical typography, spacing, icon size, color and token contracts");
});

test("named colors in SVG color attributes are literal colors", () => {
  const findings = auditFoundationSource('<svg><rect stroke="white" fill="none" /><p title="white" /></svg>;');
  assert.deepEqual(
    findings.filter((finding) => finding.kind === "literal-color").map((finding) => finding.value),
    ["white"],
  );
});

test("canonical caption weight is independent of a parent emphasis", () => {
  assert.match(ruleBody('.v7-type[data-type="caption"]'), /font-weight: 400;/);
  assert.match(ruleBody('.v7-type[data-weight="strong"]'), /font-weight: 600;/);
});

test("horizontal collection scroll clearance uses the canonical compact spacing", () => {
  assert.match(ruleBody('.v7-grid[data-card-arrangement="shelf"]'), /padding-block-end: var\(--space-compact\);/);
});

test("foundation audit reports literal colors and leaves semantic color tokens alone", () => {
  const source = `const palette = { base: "#14554C" };
const view = (
  <div className="bg-black text-white/90 text-red-500 bg-[#fff] text-success bg-card to-transparent" style={{ color: "rgb(1, 2, 3)" }}>
    <svg fill="#000" stroke="currentColor" />
  </div>
);`;
  const colors = auditFoundationSource(source, "fixture.tsx")
    .filter((finding) => finding.kind === "literal-color")
    .map((finding) => finding.value);
  assert.deepEqual(colors.sort(), [
    "#000",
    "#14554C",
    "bg-[#fff]",
    "bg-black",
    "rgb(1, 2, 3)",
    "text-red-500",
    "text-white/90",
  ]);
});

test("every open foundation audit finding has a recorded disposition and a registered owner", async () => {
  const { auditFoundationRepository } = await import("../scripts/audit-foundation-consumers.mjs");
  const { DISPOSITION_RULES } = await import("../scripts/foundation-dispositions.mjs");
  const state = JSON.parse(readFileSync(new URL("../docs/development/STATE.json", import.meta.url), "utf8"));
  const assignments = new Set(state.work.map((work) => work.id));
  const report = auditFoundationRepository(new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
  const unclassified = report.findings.filter((finding) => finding.disposition.status === "unclassified");
  assert.deepEqual(
    unclassified.map((finding) => finding.file + ":" + finding.line + " " + finding.kind + " " + finding.value),
    [],
    "Classify each finding in scripts/foundation-dispositions.mjs",
  );
  for (const finding of report.findings)
    assert.ok(
      assignments.has(finding.disposition.owner),
      finding.disposition.owner + " is not a registered assignment",
    );
  // A rule that no longer matches anything is stale and must be removed, so the rules stay an honest record.
  const used = new Set(report.findings.map((finding) => finding.disposition.rule));
  assert.deepEqual(
    DISPOSITION_RULES.map(([id]) => id).filter((id) => !used.has(id)),
    [],
    "Remove disposition rules that match nothing",
  );
  // Routed literals are another assignment's migration work, never FOUNDATIONS' own backlog.
  assert.deepEqual(
    report.findings.filter((f) => f.disposition.status === "routed" && f.disposition.owner === "FOUNDATIONS").length,
    0,
  );
});

test("the foundation routing record matches the current dispositions", async () => {
  const { auditFoundationRepository } = await import("../scripts/audit-foundation-consumers.mjs");
  const { routingTable } = await import("../scripts/foundation-dispositions.mjs");
  const report = auditFoundationRepository(new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
  const doc = readFileSync(new URL("../docs/development/FOUNDATION-ROUTING.md", import.meta.url), "utf8");
  const section = doc.slice(doc.indexOf("foundation-routing:start"), doc.indexOf("<!-- foundation-routing:end"));
  const normalize = (text) =>
    text
      .split("\n")
      .filter((line) => line.startsWith("|"))
      .map((line) => line.replace(/\s*\|\s*/g, "|").replace(/-+/g, "-"));
  assert.deepEqual(
    normalize(section),
    normalize(routingTable(report.findings)),
    "Regenerate the table in docs/development/FOUNDATION-ROUTING.md",
  );
});

test("page regions use the shared container-aware geometry, not viewport grid tracks", () => {
  // Regions (navigation, queue, rail, detail) beside content belong to RailLayout, the split pane,
  // StudioLayout or DashboardLayout. A viewport breakpoint with a fixed-width track re-creates one.
  // Allowed: owners still being migrated by their assignment, each listed with that owner.
  // Shrink this list; never grow it.
  const pending = new Map([
    ["workspace/operational-records-content.tsx", "FORMS: layout picker choice list beside its preview"],
  ]);
  const root = new URL("../src/components/", import.meta.url);
  const violations = [];
  const regionTrack = /\b(?:sm|md|lg|xl|2xl):grid-cols-\[[^\]]*\d(?:rem|px)[^\]]*\]/g;
  for (const entry of readdirSync(root, { recursive: true })) {
    const path = entry.replaceAll("\\", "/");
    if (!path.endsWith(".tsx") || /\.(?:stories|test)\.tsx$/.test(path) || pending.has(path)) continue;
    const source = readFileSync(new URL(path, root), "utf8");
    // Repeating tile grids (auto-fit/auto-fill) are content arrangements, not regions.
    for (const match of source.matchAll(regionTrack))
      if (!match[0].includes("repeat(")) violations.push(path + " " + match[0]);
  }
  assert.deepEqual(violations, [], "Use RailLayout, the split pane, StudioLayout or DashboardLayout");
  for (const path of pending.keys())
    assert.match(
      readFileSync(new URL(path, root), "utf8"),
      new RegExp(regionTrack.source),
      path + " no longer needs its exemption; remove it",
    );
});

test("record rows and tables use the shared list and table components", () => {
  // A divided list is RecordList, a table is DirectoryTable or RecordMatrix (LISTS-TABLES).
  const dividedList = /<(?:ul|ol)\b[^>]*\bdivide-y\b/;
  const nativeTable = /<(?:table|TableRow)\b/;
  assert.match('<ul className="min-w-0 divide-y divide-border">', dividedList);
  assert.doesNotMatch('<RecordList label="Files">', dividedList);
  assert.match("<table>", nativeTable);
  assert.doesNotMatch("<DirectoryTable rows={rows} />", nativeTable);
  // Each exemption names the assignment that decides it. An exemption that is no longer needed fails.
  const exemptions = new Map([
    ["src/components/workspace/collection-operations-content.tsx", [dividedList, "FORMS: reorderable column settings"]],
    ["src/components/workspace/communication-fields.tsx", [dividedList, "COMMUNICATIONS: message reading view"]],
    ["src/components/workspace/notification-feed-content.tsx", [dividedList, "COMMUNICATIONS: notification feed"]],
    ["src/components/ui/table.tsx", [nativeTable, "the canonical table primitives"]],
    ["src/components/workspace/directory-table.tsx", [nativeTable, "the canonical record table"]],
    ["src/components/workspace/record-matrix.tsx", [nativeTable, "the canonical two-axis record table"]],
    ["src/components/workflow/user-flow-map.tsx", [nativeTable, "REFERENCE-ACCEPTANCE: flow documentation"]],
    ["src/components/workspace/calendar-views.tsx", [nativeTable, "CALENDAR: month grid"]],
    ["src/components/workspace/scheduling-fields-content.tsx", [nativeTable, "CALENDAR: availability grid"]],
    ["src/components/workspace/geographic-evidence.tsx", [nativeTable, "INTELLIGENCE: analytical table"]],
    ["src/components/workspace/report-chart.tsx", [nativeTable, "INTELLIGENCE: analytical table"]],
    ["src/components/workspace/report-heatmap.tsx", [nativeTable, "INTELLIGENCE: analytical table"]],
    ["src/components/workspace/report-workspace.tsx", [nativeTable, "INTELLIGENCE: analytical table"]],
    ["apps/reference/historical-intelligence.tsx", [nativeTable, "INTELLIGENCE: analytical table"]],
  ]);
  const violations = [];
  for (const scope of ["src/components/", "apps/reference/"]) {
    for (const entry of readdirSync(new URL("../" + scope, import.meta.url), { recursive: true })) {
      const path = scope + String(entry).replaceAll("\\", "/");
      if (!path.endsWith(".tsx") || /\.(?:stories|test)\.tsx$/.test(path) || /\/(?:node_modules|dist)\//.test(path)) {
        continue;
      }
      const source = readFileSync(new URL("../" + path, import.meta.url), "utf8");
      for (const pattern of [dividedList, nativeTable]) {
        if (pattern.test(source) && exemptions.get(path)?.[0] !== pattern) violations.push(path);
      }
    }
  }
  assert.deepEqual(violations, [], "Use RecordList, DirectoryTable or RecordMatrix");
  for (const [path, [pattern]] of exemptions) {
    assert.match(
      readFileSync(new URL("../" + path, import.meta.url), "utf8"),
      pattern,
      path + " no longer needs its exemption; remove it",
    );
  }
});

test("published entry ownership distinguishes mixed-module page and control exports, including types", async () => {
  const { publicEntryOwners } = await import("../scripts/page-entry-modules.mjs");
  const entries = {
    core: ["Button"],
    patterns: ["DirectoryPage"],
    domain: ["PairingCodePanel", "PairingOffer"],
    analytics: ["ReportWorkspace"],
    pages: ["ClassroomConnectPage", "ClassroomConnectPageProps"],
  };
  const program = { getSourceFile: (file) => file.split(/[\\/]/).at(-1).replace(/\.ts$/, "") };
  const checker = {
    getSymbolAtLocation: (source) => source,
    getExportsOfModule: (source) => entries[source].map((name) => ({ name })),
  };
  const owners = publicEntryOwners(program, checker);
  assert.equal(owners.get("ClassroomConnectPage"), "pages");
  assert.equal(owners.get("ClassroomConnectPageProps"), "pages");
  assert.equal(owners.get("PairingCodePanel"), "domain");
  assert.equal(owners.get("PairingOffer"), "domain");
  entries.domain.push("ClassroomConnectPageProps");
  assert.throws(() => publicEntryOwners(program, checker), /both \/domain and \/pages/);
});
