/**
 * Recorded disposition for every open foundation audit finding (FOUNDATIONS review criterion 6:
 * zero unclassified candidates). Each finding is either:
 *   legitimate — owned behavior that is not a foundation bypass, with the evidence in `reason`;
 *   routed     — a literal the owning assignment removes when it migrates that family's consumers.
 * Rules are explicit and ordered; the first match wins. A rule that matches nothing fails the test,
 * and no open finding may end without a disposition. Routed owners must be registered assignments.
 * Changing a rule is a reviewed change: it is how a finding moves, not a waiver.
 */

/** Owning assignment for a source file, by family. First match wins. */
export const FAMILY_OWNERS = [
  [/^src\/reference\/|^apps\/reference\//, "REFERENCE-ACCEPTANCE"],
  [/workspace\/(?:report-|stat-card|geographic-evidence|intelligence-pages)/, "INTELLIGENCE"],
  [/calendar|schedul|recorded-time/, "CALENDAR"],
  [/communication|conversation|assistant-|notification|system-announcement|recipient/, "COMMUNICATIONS"],
  [/media|file-upload|file-selection|link-sharing|rich-content|text-annotations|activity-hero-frame/, "MEDIA"],
  [/questionnaire|rubric|visual-choice/, "QUESTIONNAIRE"],
  [/card|selection-chip|record-layout/, "CARD-CLOSURE"],
  [/product-directories|workspace-search/, "DISCOVERY"],
  [/filter/, "SEARCH-FILTERS"],
  [
    /directory|table|matrix|records|record-list|record-workflow|import-review|entity-relationships|pagination/,
    "LISTS-TABLES",
  ],
  [/notice|status|announcement-banner|progress|skeleton|guidance-patterns/, "STATUS"],
  [/query-state|operation-feedback|empty-state|action-state|deferred-feature/, "ASYNC-STATES"],
  [/dialog|drawer|supplemental-panel|disclosure|tooltip|popover|modal|toast|menu/, "OVERLAYS"],
  [
    /product-shell|page-navigation|link-navigation|content-tabs|tab-list|workspace-shell|breadcrumbs|ui\/link\./,
    "NAVIGATION",
  ],
  [/page-frame|panel-frame|workspace-panel/, "HEADERS"],
  [/dashboard-layout|dashboard-widgets|master-detail|studio-layout|guided-setup-shell/, "PHYSICAL-LAYOUT"],
  [/button|toolbar|segmented|dashboard-actions/, "ACTIONS"],
  [
    /field|formatted-text|input|select|combobox|choice|date-range|textarea|label|form-error|unsaved-changes|account-settings|profile/,
    "FORMS",
  ],
  [/ui\/(?:layout|typography|product-icon)\./, "FOUNDATIONS"],
  [/-pages?\.|curriculum|facilitated-learning|room-supervision|learner-resume-hero|guided-experience|user-flow-map/, "PAGE-TEMPLATES"],
];

export function familyOwner(file) {
  for (const [pattern, owner] of FAMILY_OWNERS) if (pattern.test(file)) return owner;
  return undefined;
}

const passthrough = /\bclassName\b|\bprops\b|\brest\b|\bstyle\b/;

/** Ordered rules: [id, status, test(finding), owner(finding), reason]. */
export const DISPOSITION_RULES = [
  [
    "positioned-popup",
    "legitimate",
    (f) => f.kind === "unresolved-inline-style" && f.value === "floatingStyle",
    () => "FOUNDATIONS",
    "floating.ts constant { position: fixed, inset: auto, margin: 0 }: resets the popover user-agent margin for positioning; not a spacing role.",
  ],
  [
    "button-validated-style",
    "legitimate",
    (f) => f.kind === "unresolved-inline-style" && /ui\/button\.tsx$/.test(f.file) && f.value === "style",
    () => "ACTIONS",
    "Button validates style with foundationStyle('Button') before render (button.tsx guard calls); the forwarded object is already checked.",
  ],
  [
    "fixture-brand-palette",
    "legitimate",
    (f) => f.kind === "literal-color" && /fixtures\/website-brand-example\.tsx$/.test(f.file),
    () => "REFERENCE-ACCEPTANCE",
    "Fixture content: a customer website's chosen brand palette is data the brand page displays, not Brentwood theming.",
  ],
  [
    "classroom-join-code",
    "legitimate",
    (f) =>
      f.kind === "native-text-candidate" &&
      /workspace\/facilitated-learning\.tsx$/.test(f.file) &&
      ["font-mono", "text-2xl", "font-semibold", "tracking-wider"].includes(f.value),
    () => "PAGE-TEMPLATES",
    "A join code read aloud and typed on another device: monospace with wide tracking keeps similar characters (0/O, 1/l) apart. It is a code display, not a type role.",
  ],
  [
    "numbered-list-marker-indent",
    "legitimate",
    (f) => f.kind === "spacing-candidate" && f.value === "ps-5" && f.tag === "ol",
    () => "PAGE-TEMPLATES",
    "Inline-start padding of a list-decimal ordered list reserves the marker column for its numbers; it is list anatomy, not a spacing role.",
  ],
  [
    "product-wordmark",
    "legitimate",
    (f) =>
      f.kind === "native-text-candidate" &&
      /workspace\/product-shell\.tsx$/.test(f.file) &&
      f.tag === "span" &&
      ["font-serif", "text-2xl", "leading-none"].includes(f.value),
    () => "NAVIGATION",
    "The Becomuna wordmark in the shell: a brand mark drawn in the display face, not text in a type role.",
  ],
  [
    "shell-dialog-reset",
    "legitimate",
    (f) =>
      f.kind === "spacing-candidate" &&
      /workspace\/product-shell\.tsx$/.test(f.file) &&
      f.tag === "Modal" &&
      ["m-0", "p-0"].includes(f.value),
    () => "NAVIGATION",
    "Removes the native dialog margin and padding so the mobile navigation drawer fills its edge; not a spacing role.",
  ],
  [
    "navigation-control-internals",
    "legitimate",
    (f) =>
      ["spacing-candidate", "type-candidate"].includes(f.kind) &&
      /workspace\/(?:product-shell|tab-list|page-navigation)\.tsx$/.test(f.file) &&
      f.tag !== "header",
    () => "NAVIGATION",
    "Insets, label size and weight inside navigation controls (sidebar links, group toggles, tabs, the mobile bar, pager stubs), sized to the 44px control height like the ui/ control rule. Spacing roles govern layout; the shell header keeps its layout gutters.",
  ],
  [
    "canonical-status-palette",
    "legitimate",
    (f) =>
      f.kind === "unresolved-class-expression" &&
      ((/ui\/announcement-banner\.tsx$/.test(f.file) && /appearance\.(?:surface|ink)/.test(f.value)) ||
        (/workspace\/notice\.tsx$/.test(f.file) && /standardIconClass/.test(f.value))),
    () => "STATUS",
    "The only variable classes come from the typed StatusTone map in status-appearance.ts; callers select a semantic tone, not arbitrary presentation. Cross-module map values require independent visual review.",
  ],
  [
    "notice-control-alignment",
    "legitimate",
    (f) =>
      f.kind === "spacing-candidate" && /workspace\/notice\.tsx$/.test(f.file) && ["mt-1", "-my-1"].includes(f.value),
    () => "STATUS",
    "The status icon's optical top alignment and the dismiss control's equal negative block margins center the full-size hit target within the first line; these are component anatomy, not layout spacing roles.",
  ],
  [
    "tour-progress-track-geometry",
    "legitimate",
    (f) => f.kind === "spacing-candidate" && /guidance-patterns\.tsx$/.test(f.file) && f.value === "gap-1",
    () => "STATUS",
    "TourProgress uses a 0.25rem separation between adjacent progress-track segments; this is the track's visual anatomy, not a layout spacing role.",
  ],
  [
    "control-internal-geometry",
    "legitimate",
    (f) => f.kind === "spacing-candidate" && /^src\/components\/ui\//.test(f.file),
    (f) => familyOwner(f.file) ?? "FOUNDATIONS",
    "Internal padding and gaps of a control, sized to its control height (for example 0.75rem field inset, 0.25rem chip gap). Spacing roles govern layout and surfaces; there is no role for control insets. Values equal to a static role (0.5rem) already use --space-compact.",
  ],
  [
    "caller-presentation-passthrough",
    "routed",
    (f) =>
      f.kind === "spread-review" ||
      (["unresolved-class-expression", "unresolved-inline-style"].includes(f.kind) && passthrough.test(f.value)),
    () => "ENFORCEMENT",
    "Caller className, style or props reach the rendered element. Guarded primitives already reject foundation overrides; the remaining escape hatches are ENFORCEMENT's presentation-override audit (external review: consumer overrides, critical).",
  ],
  [
    "composition-literal",
    "routed",
    (f) =>
      [
        "spacing-candidate",
        "inline-spacing-candidate",
        "type-candidate",
        "native-text-candidate",
        "inline-type-candidate",
        "unresolved-class-expression",
        "unresolved-inline-style",
      ].includes(f.kind) && !!familyOwner(f.file),
    (f) => familyOwner(f.file),
    "Literal spacing or type in a family composition. The canonical roles exist (Stack, Inline, Grid, Surface, Typography, role classes); the owning assignment replaces the literal when it migrates that family's consumers, and its closure requires zero remaining.",
  ],
];

const OPEN_EXEMPT = new Set(["spread-data-only", "native-semantic-owned", "foundation-guarded"]);

export function isOpenFinding(finding) {
  return !OPEN_EXEMPT.has(finding.kind);
}

export function dispositionFor(finding) {
  if (!isOpenFinding(finding)) return { status: "resolved", rule: finding.kind, owner: "FOUNDATIONS" };
  for (const [rule, status, test, owner, reason] of DISPOSITION_RULES)
    if (test(finding)) return { status, rule, owner: owner(finding), reason };
  return undefined;
}

/** Markdown table of dispositions by owner, embedded in docs/development/FOUNDATION-ROUTING.md. */
export function routingTable(findings) {
  const rows = new Map();
  for (const finding of findings) {
    const { status, owner } = finding.disposition;
    if (status === "resolved") continue;
    const row = rows.get(owner) ?? { legitimate: 0, routed: 0 };
    row[status] += 1;
    rows.set(owner, row);
  }
  const lines = ["| Owner | Routed for migration | Legitimate (recorded reason) |", "| --- | --- | --- |"];
  for (const owner of [...rows.keys()].sort())
    lines.push("| " + owner + " | " + rows.get(owner).routed + " | " + rows.get(owner).legitimate + " |");
  return lines.join("\n");
}
