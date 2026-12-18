/** Analytics: reporting and intelligence, owned by the intelligence workstream. Imports core, patterns and analytics.
 * `scripts/check-component-boundaries.mjs` enforces that every statement here exports a module of this layer. */
export * from "../components/workspace/stat-card";
export * from "../components/workspace/report-chart";
export * from "../components/workspace/report-heatmap";
export type { ReportColorScale } from "../components/workspace/report-color-scale";
export type {
  ReportChartPoint,
  ChartFormat,
  ReportSingleChartSpec,
  ReportStackedChartSpec,
  ReportChartSpec,
} from "../components/workspace/report-chart-data";
export type { ReportValueFormat } from "../components/workspace/report-value-format";
export type { ReportMeasureContext } from "../components/workspace/report-measure-context";
export { ReportSeriesMark, ReportSeriesLegend } from "../components/workspace/report-chart-marks";
export * from "../components/workspace/report-geography-filter";
export * from "../components/workspace/geographic-evidence";
export {
  ReportDocumentViewer,
  ReportDocumentView,
  type ReportDocument,
  type ReportDocumentBlock,
} from "../components/workspace/report-document";
export * from "../components/workspace/intelligence-pages";
export * from "../components/workspace/report-center-page";
export * from "../components/workspace/report-workspace";
export * from "../components/workspace/instruction-evidence-pages";
export * from "../components/workspace/personal-period-summary-page";
export * from "../components/workspace/executive-scorecard-page";
