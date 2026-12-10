import {useId} from "react";
import {MetricCard,type MetricCardProps} from "./stat-card";
import {ReportChart} from "./report-chart";
import type {ReportChartSpec} from "./report-chart-data";
import {ReportMeasureDetails,type ReportMeasureContext} from "./report-measure-context";

export type ReportDocumentBlock =
 | {id:string;kind:"metric";metric:Omit<MetricCardProps,"asChild"|"children"|"measureContext">;context:ReportMeasureContext}
 | {id:string;kind:"chart";spec:ReportChartSpec;context:ReportMeasureContext}
 | {id:string;kind:"note";text:string};

/** Owner-supplied immutable report snapshot, not a query or disclosure grant. */
export type ReportDocument={
 version:1;id:string;revision:string;title:string;scope:string;period:string;asOf:string;
 blocks:readonly ReportDocumentBlock[];
};

/** Composes the canonical metric and chart renderers for screen and print. */
export function ReportDocumentViewer({report,presentation="interactive"}:{report:ReportDocument;presentation?:"interactive"|"print"}){
 const titleId=useId();
 const valid=report.version===1&&[report.id,report.revision,report.title,report.scope,report.period,report.asOf].every(v=>typeof v==="string"&&v.trim())&&
 report.blocks.length>0&&new Set(report.blocks.map(b=>b.id)).size===report.blocks.length&&report.blocks.every(b=>b.id.trim()&&(b.kind==="note"?b.text.trim():(b.kind==="metric"||b.kind==="chart")&&b.context.definitionVersion?.trim()&&b.context.scope===report.scope&&b.context.period===report.period&&b.context.asOf===report.asOf));
 if(!valid)return <p role="alert">Unsupported or invalid report definition.</p>;
 return <section aria-labelledby={titleId} className="v7-report-document min-w-0 space-y-[var(--space-standard)]" data-report-document={report.id}>
  <header><h2 id={titleId} data-type="section" className="v7-type">{report.title}</h2><p data-type="body" className="v7-type">{report.scope} · {report.period}</p><p data-type="caption" data-tone="muted" className="v7-type">Evidence as of {report.asOf} · Revision {report.revision}</p></header>
  {report.blocks.map(block=>{
   switch(block.kind){
    case "metric":return <div key={block.id}><MetricCard {...block.metric} measureContext={block.context}/><ReportMeasureDetails context={block.context}/></div>;
    case "chart":return <ReportChart key={block.id} spec={block.spec} measureContext={block.context} presentation={presentation}/>;
    case "note":return <p key={block.id} data-type="body" className="v7-type">{block.text}</p>;
   }
  })}
 </section>;
}

/** @deprecated Use ReportDocumentViewer. Same canonical implementation; retained for V1 migration. */
export const ReportDocumentView = ReportDocumentViewer;
