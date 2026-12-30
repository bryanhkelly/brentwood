/** One source for catalog classification, shared by the generated catalog and Storybook.
 *
 * layer     core      general-purpose components and primitives any product screen uses
 *           pattern   reusable compositions of core components (records, shells, forms)
 *           domain    Becomuna education and operations specifics (classroom, scores)
 *           analytics intelligence workstream exports (see docs/ANALYTICS-CONTRACT.md)
 * stability foundation-candidate | candidate | experimental
 *
 * Module paths are relative to src/components without extension, e.g. "ui/button". Other modules keep their full path.
 */
export const LAYERS = ["core", "pattern", "domain", "analytics"];
export const STABILITIES = ["foundation-candidate", "candidate", "experimental"];

const ANALYTICS_MODULE =
  /^workspace\/(report-|stat-card|geographic-evidence|intelligence-pages$|instruction-evidence-pages$|personal-period-summary-page$|executive-scorecard-page$)/;
const CORE_WORKSPACE_MODULES = new Set([
  "workspace/notice",
  "workspace/empty-state",
  "workspace/query-state",
  "workspace/disclosure-section",
  "workspace/content-tabs",
  "workspace/selection-chip",
  // Internal two-column geometry primitive used by core ContentTabs and pattern layouts.
  "workspace/rail-layout",
  // Internal tab strip used by core ContentTabs and the profile pattern.
  "workspace/tab-list",
  "workflow/recorded-time",
]);
// ui/full-context resolves the complete dictionary, so its exports ship with patterns, not core.
const PATTERN_UI_MODULES = new Set([
  "ui/structured-fields",
  "ui/unsaved-changes",
  "ui/form-error-summary",
  "ui/full-context",
]);
const DOMAIN_MODULES = new Set([
  "workspace/education-records",
  "workspace/facilitated-learning",
  "workspace/facilitated-learning-content",
  "workspace/room-supervision",
  "workspace/room-supervision-content",
  "workspace/rubric-score-fields",
  "workspace/instructional-media",
  "workspace/instructional-knowledge-check",
  "workspace/learner-class-page",
  "workspace/staff-instruction-pages",
  "workspace/staff-class-review-tab-content",
]);

const EXPERIMENTAL_MODULES = new Set([
  "workspace/workspace-shell",
  "workspace/workspace-link-navigation",
  "workflow/guided-setup-shell",
  "workspace/dashboard-widgets",
  "workspace/report-chart-marks",
]);
const FOUNDATION_MODULES = new Set([
  "ui/button",
  "ui/input",
  "ui/textarea",
  "ui/label",
  "ui/select",
  "ui/choice",
  "ui/field",
  "ui/tooltip",
  "ui/modal",
  "ui/table",
  "ui/layout",
  "ui/typography",
  "ui/product-icon",
  "ui/menu",
  "ui/combobox",
  "ui/multiselect",
  "ui/pagination",
  "ui/toast",
  "ui/skeleton",
  "ui/date-range",
  "ui/breadcrumbs",
  "ui/announcement-banner",
  "ui/form-error-summary",
  "ui/unsaved-changes",
  "workspace/page-frame",
  "workspace/notice",
  "workspace/empty-state",
  "workspace/query-state",
  "workspace/directory-bulk-actions",
  "workspace/filter-bar",
  "workspace/directory-table",
  "workspace/create-action",
  "workspace/page-navigation",
  "workspace/record-layout",
  "workspace/workspace-panel",
  "workspace/action-footer",
  "workspace/form",
  "workspace/page-section",
  "workspace/checkbox-field",
  "workspace/action-dialog",
  "workspace/drawer",
  "workspace/supplemental-panel",
  "workspace/selection-card",
  "workspace/selection-chip",
  // Internal two-column geometry primitive used by core ContentTabs and pattern layouts.
  "workspace/rail-layout",
  "workspace/disclosure-section",
  "workspace/product-shell",
  "workspace/product-navigation",
  "workspace/product-context-switcher",
  "workspace/product-shell-actions",
  "workspace/content-tabs",
]);
// New core components start as candidates until they pass a release review.
const CANDIDATE_CORE_MODULES = new Set([
  "ui/popover",
  "ui/drawer",
  "ui/progress",
  "ui/link",
  "ui/number-field",
  "ui/segmented-control",
  "ui/toolbar",
  "ui/provider",
]);
// Established flagship widgets retain their existing candidate classification.
const FLAGSHIP_CANDIDATES = new Set([
  "DashboardProgress",
  "AgendaList",
  "DashboardPreviewList",
  "DashboardPreviewItem",
  "DashboardMediaTile",
]);

export function layerOf(modulePath, name) {
  if (ANALYTICS_MODULE.test(modulePath) || /^(Report|StatCard|ChartFormat|Geographic|Geography)/.test(name))
    return "analytics";
  if (DOMAIN_MODULES.has(modulePath)) return "domain";
  if (PATTERN_UI_MODULES.has(modulePath)) return "pattern";
  if (modulePath.startsWith("ui/") || CORE_WORKSPACE_MODULES.has(modulePath)) return "core";
  return "pattern";
}

export function stabilityOf(modulePath, name) {
  if (FLAGSHIP_CANDIDATES.has(name)) return "candidate";
  if (name === "DirectoryPage" || EXPERIMENTAL_MODULES.has(modulePath)) return "experimental";
  if (CANDIDATE_CORE_MODULES.has(modulePath)) return "candidate";
  return FOUNDATION_MODULES.has(modulePath) ? "foundation-candidate" : "candidate";
}
