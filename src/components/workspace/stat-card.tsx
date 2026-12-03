import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { cn } from "../../lib/utils";
import { Typography } from "../ui/typography";
import { formatReportValue, isReportValue, reportTargetAttainment, type ReportValueFormat } from "./report-value-format";
import {measureContextSummary,type ReportMeasureContext} from "./report-measure-context";

type StatCardContent = {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  /** Same owner-supplied context used by detailed evidence and reporting documents. */
  measureContext?: ReportMeasureContext;
  /** Caller supplies comparison text and meaning; an increase is not inherently favorable. */
  comparison?: { label: string; tone?: "neutral" | "success" | "attention" | "danger" };
  surface?: "panel" | "plain";
  emphasis?: "standard" | "hero";
  /** Small, fully labeled series, in source order. Missing points are not interpolated. */
  trend?: { label: string; points: readonly {label: string; value: number | null}[]; format?: ReportValueFormat; domain?: readonly [number,number] };
  /** Current and target are in the same source units as the displayed metric. */
  target?: { current: number | null; value: number; format?: ReportValueFormat };
  className?: string;
};

export type StatCardProps = StatCardContent & (
  | { asChild: true; children: React.ReactElement<{ children?: React.ReactNode }> }
  | { asChild?: false; children?: never }
);

function MetricTrend({trend}: {trend: NonNullable<StatCardContent["trend"]>}) {
  const {label,points,format="count",domain}=trend;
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
  const scale=domain?"Shared scale: "+formatReportValue(min,format)+" to "+formatReportValue(max,format):"";
  const summary=label+": "+points.map(p=>p.label+" "+formatReportValue(p.value,format)).join("; ")+(scale?"; "+scale:"");
  return <div className="mt-3 min-w-0">
    <svg role="img" aria-label={summary} viewBox="0 0 160 40" className="h-10 w-full max-w-40 text-[var(--report-series-1)]" preserveAspectRatio="none">
      {segments.map((segment,i)=>segment.length===1?<circle key={i} cx={segment[0]!.x} cy={segment[0]!.y} r="2.5" fill="currentColor"/>:
        <polyline key={i} points={segment.map(p=>p.x+","+p.y).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round"/>)}
    </svg>
    <Typography variant="caption" tone="muted" className="block">{label}{scale?" · "+scale:""}{observed.length!==points.length?" · "+observed.length+" of "+points.length+" observations available":""}</Typography>
  </div>;
}

function MetricTarget({target}: {target: NonNullable<StatCardContent["target"]>}) {
  const {current,value,format="count"}=target;
  const attainment=reportTargetAttainment(current,value,format);
  if(!attainment)return <Typography variant="caption" tone="muted" className="mt-3 block">Target comparison unavailable</Typography>;
  return <div className="mt-3 space-y-1.5">
    <div aria-hidden="true" className="h-1.5 w-full bg-muted"><div className="h-full bg-[var(--report-series-1)]" style={{width:Math.min(attainment.percent,100)+"%"}}/></div>
    <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
      <span>Target: {formatReportValue(value,format)}</span>
      <span>{Math.round(attainment.percent)}% of target</span>
    </div>
  </div>;
}

/** Headline metric, with optional contextual comparison, trend and target. No business aggregation. */
function StatCard({ label, value, hint, measureContext, comparison, surface = "panel", emphasis = "standard", trend, target, asChild = false, children, className }: StatCardProps) {
  const Comp = asChild ? Slot : "div";
  const content = <>
    <Typography variant="body" className="block font-medium">{label}</Typography>
    <Typography variant="metric" className="mt-2 block">{value}</Typography>
    {comparison && <span className={cn("mt-2 block text-xs font-medium", {
      neutral: "text-muted-foreground", success: "text-success",
      attention: "text-warning", danger: "text-danger",
    }[comparison.tone ?? "neutral"])}>{comparison.label}</span>}
    {trend&&<MetricTrend trend={trend}/>}
    {target&&<MetricTarget target={target}/>}
    {hint && <Typography variant="caption" tone="muted" className="mt-2 block">{hint}</Typography>}
    {measureContext&&<Typography variant="caption" tone="muted" className="mt-2 block">{measureContextSummary(measureContext)}</Typography>}
  </>;
  return (
    <Comp data-metric-emphasis={emphasis} className={cn(
      "block min-w-0 [overflow-wrap:anywhere]",
      surface === "panel" ? "border border-border bg-card p-5" : "border-t border-border py-3",
      asChild && "transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      className,
    )}>
      {asChild && children ? React.cloneElement(children, {}, content) : content}
    </Comp>
  );
}

export { StatCard };
