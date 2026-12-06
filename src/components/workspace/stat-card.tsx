import {useReportFormatting} from "./report-format-context";
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { cn } from "../../lib/utils";
import { Typography } from "../ui/typography";
import { formatReportValue, formatReportChange, formatReportRelativeChange, isReportValue, isSignedReportFormat, reportTargetAttainment, reportValueComparison, type ReportValueFormat } from "./report-value-format";
import {measureContextSummary,type ReportMeasureContext} from "./report-measure-context";

type MetricComparisonTone = "neutral" | "success" | "attention" | "danger";
type MetricComparison = {tone?:MetricComparisonTone} & (
  | {label:string}
  | {current:number|null;prior:number|null;basis:string;format?:ReportValueFormat}
);
type StatCardContent = {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  /** Same owner-supplied context used by detailed evidence and reporting documents. */
  measureContext?: ReportMeasureContext;
  /** Caller supplies comparison text and meaning; an increase is not inherently favorable. */
  comparison?: MetricComparison;
  surface?: "panel" | "plain";
  emphasis?: "standard" | "hero" | "compact";
  /** Small, fully labeled series, in source order. Missing points are not interpolated. */
  trend?: { label: string; points: readonly {label: string; value: number | null}[]; format?: ReportValueFormat; domain?: readonly [number,number] };
  /** Current and target are in the same source units as the displayed metric. */
  target?: { current: number | null; value: number; format?: ReportValueFormat;
    /** Explicit zero-based scale, including actual and target, for a bullet presentation. */
    bullet?: { maximum:number; benchmark?:number } };
  className?: string;
};

export type MetricCardProps = StatCardContent & (
  | { asChild: true; children: React.ReactElement<{ children?: React.ReactNode }> }
  | { asChild?: false; children?: never }
);

function MetricComparisonDetails({comparison,measureContext}:{comparison:MetricComparison;measureContext?:ReportMeasureContext}){
  const formatting=useReportFormatting(measureContext?.currency);
  const toneClasses={neutral:"text-muted-foreground",success:"text-success",attention:"text-warning",danger:"text-danger"} as const;
  const className=cn("mt-2 block text-xs font-medium",toneClasses[comparison.tone??"neutral"]);
  if("label" in comparison)return <span className={className}>{comparison.label}</span>;
  const {current,prior,basis,format=measureContext?.unit??"count"}=comparison;
  const change=reportValueComparison(current,prior,format);
  if(!change||!basis.trim())return <Typography variant="caption" tone="muted" className="mt-2 block">Comparison unavailable</Typography>;
  const absolute=formatReportChange(change.change,format,formatting);
  const relative=format!=="percent"&&format!=="percentage-points"&&change.relativePercent!==null?formatReportRelativeChange(change.relativePercent,formatting):null;
  return <div className="mt-2 space-y-1" data-metric-comparison="structured">
    <p className={cn("text-xs font-medium",toneClasses[comparison.tone??"neutral"])}><span className="tabular-nums">{relative??absolute}</span> vs {basis}</p>
    <Typography variant="caption" tone="muted" className="block">Previously {formatReportValue(prior,format,formatting)}{relative?" · Change "+absolute:!isSignedReportFormat(format)&&format!=="percent"&&prior===0?" · Relative change unavailable":""}</Typography>
  </div>;
}
function MetricTrend({trend,measureContext}:{trend:NonNullable<StatCardContent["trend"]>;measureContext?:ReportMeasureContext}){
  const formatting=useReportFormatting(measureContext?.currency);
  const {label,points,format=measureContext?.unit??"count",domain}=trend;
  const valid=points.length>=2&&points.length<=12&&points.every(p=>p.label.trim()&&(p.value===null||isReportValue(p.value,format)));
  const observed=points.flatMap(p=>p.value===null?[]:[p.value]);
  const validDomain=!domain||(isReportValue(domain[0],format)&&isReportValue(domain[1],format)&&domain[1]>domain[0]&&observed.every(v=>v>=domain[0]&&v<=domain[1]));
  if(!valid||!validDomain||!observed.length)return <Typography variant="caption" tone="muted" className="block">Trend unavailable</Typography>;
  const min=domain?.[0]??Math.min(...observed),max=domain?.[1]??Math.max(...observed),span=max-min;
  const coordinates=points.map((p,i)=>p.value===null?null:{x:4+i*152/(points.length-1),y:span===0?20:36-((p.value-min)/span)*32});
  const segments:{x:number;y:number}[][]=[];
  let segment:{x:number;y:number}[]=[];
  for(const point of coordinates){
    if(point===null){if(segment.length)segments.push(segment);segment=[];}
    else segment.push(point);
  }
  if(segment.length)segments.push(segment);
  const scale=domain?"Shared scale: "+formatReportValue(min,format,formatting)+" to "+formatReportValue(max,format,formatting):"";
  const summary=label+": "+points.map(p=>p.label+" "+formatReportValue(p.value,format,formatting)).join("; ")+(scale?"; "+scale:"");
  return <div className="mt-3 min-w-0">
    <svg role="img" aria-label={summary} viewBox="0 0 160 40" className="h-10 w-full max-w-40 text-[var(--report-series-1)]" preserveAspectRatio="none">
      {segments.map((segment,i)=>segment.length===1?<circle key={i} cx={segment[0]!.x} cy={segment[0]!.y} r="2.5" fill="currentColor"/>:
        <polyline key={i} points={segment.map(p=>p.x+","+p.y).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round"/>)}
    </svg>
    <Typography variant="caption" tone="muted" className="block">{label}{scale?" · "+scale:""}{observed.length!==points.length?" · "+observed.length+" of "+points.length+" observations available":""}</Typography>
  </div>;
}

function MetricTarget({target,measureContext}:{target:NonNullable<StatCardContent["target"]>;measureContext?:ReportMeasureContext}){
  const formatting=useReportFormatting(measureContext?.currency);
  const {current,value,format=measureContext?.unit??"count",bullet}=target;
  const attainment=reportTargetAttainment(current,value,format);
  const gap=attainment&&current!==null?current===value?"At target":formatReportChange(Math.abs(current-value),format,formatting).replace(/^\+/,"")+(current<value?" below target":" above target"):null;
  if(bullet){
    const {maximum,benchmark}=bullet;
    const valid=!isSignedReportFormat(format)&&isReportValue(maximum,format)&&maximum>0&&isReportValue(value,format)&&value>0&&value<=maximum&&
      (current===null||(isReportValue(current,format)&&current<=maximum))&&
      (benchmark===undefined||(isReportValue(benchmark,format)&&benchmark<=maximum));
    if(!valid)return <Typography variant="caption" tone="muted" className="mt-3 block">Target comparison unavailable</Typography>;
    const percent=(n:number)=>n/maximum*100+"%";
    return <div className="mt-3 min-w-0 space-y-1.5" data-metric-target="bullet">
      <div aria-hidden="true" className="relative mx-0.5 h-5 bg-muted">
        {current!==null&&<div data-bullet-actual className="absolute inset-y-1 left-0 bg-[var(--report-series-1)]" style={{width:percent(current)}}/>}
        {benchmark!==undefined&&<span className="absolute inset-y-0 border-l-2 border-dashed border-[var(--report-series-3)]" style={{left:percent(benchmark)}}/>}
        <span data-bullet-target className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground" style={{left:percent(value)}}/>
      </div>
      <div className="flex justify-between text-xs tabular-nums text-muted-foreground"><span>{formatReportValue(0,format,formatting)}</span><span>{formatReportValue(maximum,format,formatting)}</span></div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>Actual: <strong className="font-medium text-foreground tabular-nums">{formatReportValue(current,format,formatting)}</strong></span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-3 w-0.5 bg-foreground"/>Target: {formatReportValue(value,format,formatting)}</span>
        {benchmark!==undefined&&<span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-3 border-l-2 border-dashed border-[var(--report-series-3)]"/>Benchmark: {formatReportValue(benchmark,format,formatting)}</span>}
        {attainment&&<span>{new Intl.NumberFormat(formatting.locale??"en-US",{style:"percent",maximumFractionDigits:0}).format(attainment.percent/100)} of target</span>}
        {gap&&<strong className="font-medium text-foreground">{gap}</strong>}
      </div>
    </div>;
  }
  if(!attainment)return <Typography variant="caption" tone="muted" className="mt-3 block">Target comparison unavailable</Typography>;
  return <div className="mt-3 space-y-1.5">
    <div aria-hidden="true" className="h-1.5 w-full bg-muted"><div className="h-full bg-[var(--report-series-1)]" style={{width:Math.min(attainment.percent,100)+"%"}}/></div>
    <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
      <span>Target: {formatReportValue(value,format,formatting)}</span>
      <span>{new Intl.NumberFormat(formatting.locale??"en-US",{style:"percent",maximumFractionDigits:0}).format(attainment.percent/100)} of target</span>
    </div>
    {gap&&<p className="text-xs font-medium text-foreground">{gap}</p>}
  </div>;
}

/** Headline metric, with optional contextual comparison, trend and target. No business aggregation. */
function MetricCard({ label, value, hint, measureContext, comparison, surface = "panel", emphasis = "standard", trend, target, asChild = false, children, className }: MetricCardProps) {
  const formatting=useReportFormatting(measureContext?.currency);
  const Comp = asChild ? Slot : "div";
  const content = <>
    <Typography variant="body" className="block font-medium">{label}</Typography>
    <Typography variant="metric" className="mt-2 block">{measureContext&&(typeof value==="number"||value===null)?formatReportValue(value,measureContext.unit,formatting):value}</Typography>
    {comparison&&<MetricComparisonDetails comparison={comparison} measureContext={measureContext}/>}
    {trend&&<MetricTrend trend={trend} measureContext={measureContext}/>}
    {target&&<MetricTarget target={target} measureContext={measureContext}/>}
    {hint && <Typography variant="caption" tone="muted" className="mt-2 block">{hint}</Typography>}
    {measureContext&&<Typography variant="caption" tone="muted" className="mt-2 block">{measureContextSummary(measureContext)}</Typography>}
  </>;
  return (
    <Comp data-metric-emphasis={emphasis} className={cn(
      "block min-w-0 [overflow-wrap:anywhere]",
      surface === "panel" ? cn("border border-border bg-card",emphasis==="compact"?"p-3":"p-5") : "border-t border-border py-3",
      asChild && "transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      className,
    )}>
      {asChild && children ? React.cloneElement(children, {}, content) : content}
    </Comp>
  );
}

export { MetricCard };

/** @deprecated Use MetricCard. Same canonical implementation; retained for V1 migration. */
export const StatCard = MetricCard;

/** @deprecated Use MetricCardProps. Same canonical type; retained for V1 migration. */
export type StatCardProps = MetricCardProps;
