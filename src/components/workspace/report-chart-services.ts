import {hasNonzeroReportChartValues,formatReportAxisValue,formatReportChartValue,reportChartDomain,reportChartReferences,reportPartitionShare,reportSeriesSlot,reportWaterfallRows,type ChartFormat} from "./report-chart-data";
import {isIntegerReportFormat,isSignedReportFormat,type ReportFormatOptions} from "./report-value-format";
import {reportMilestoneStyle,reportReferenceStyle,reportSeriesColors,reportPlotStyle} from "./report-chart-palette";
import {ReportPatternDefinition,reportSeriesPaint} from "./report-chart-marks";

/** The eager report owns its formatters and presentation rules. The lazy plotting
 * adapter receives those services rather than pulling the reporting core into a
 * separate shared chunk. This also keeps the visual and exact-value output aligned. */
export function reportPlotServices(formatting:ReportFormatOptions){
  return {
    hasNonzeroReportChartValues,reportChartDomain,reportChartReferences,reportPartitionShare,reportSeriesSlot,reportWaterfallRows,
    isIntegerReportFormat,isSignedReportFormat,reportMilestoneStyle,reportReferenceStyle,reportSeriesColors,reportPlotStyle,
    ReportPatternDefinition,reportSeriesPaint,
    formatAxis:(n:number,format?:ChartFormat)=>formatReportAxisValue(n,format,formatting),
    formatValue:(n:number|null,format?:ChartFormat)=>formatReportChartValue(n,format,formatting),
  };
}
export type ReportPlotServices=ReturnType<typeof reportPlotServices>;
