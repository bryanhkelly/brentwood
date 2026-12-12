import {useReportFormatting} from "./report-format-context";
import { Component, lazy, Suspense, type ReactNode } from "react";
import {Button} from "../ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableRowHead } from "../ui/table";
import { formatReportChartValue, hasReportChartValues, hasNonzeroReportChartValues, validateReportChart, reportChartDomain, reportChartReferences, reportPartitionShare, reportSeriesSlot, rankReportComparison, reportComparisonRank, reportWaterfallRows, type ReportChartSpec } from "./report-chart-data";
import {DashboardPanel} from "./dashboard-layout";
import {EmptyState} from "./empty-state";
import {Notice} from "./notice";
import {QueryState} from "./query-state";
import {formatReportChange,isSignedReportFormat,reportValueComparison,type ReportValueFormat} from "./report-value-format";
import {reportMilestoneStyle,reportReferenceStyle,reportSeriesColors} from "./report-chart-palette";
import {ReportSeriesMark,ReportSeriesLegend,useReportPaintPrefix} from "./report-chart-marks";
import {reportPlotServices} from "./report-chart-services";
import {ReportMeasureDetails,ReportMeasureDisclosure,type ReportMeasureContext} from "./report-measure-context";
const ReportChartPlot=lazy(()=>import("./report-chart-plot"));
class PlotBoundary extends Component<{children:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?<Notice tone="attention">Chart unavailable. Exact values are below.</Notice>:this.props.children;}
}
function SeriesLabel({label,index}:{label:string;index:number}){
  return <span className="inline-flex items-center gap-[var(--space-compact)] break-words [overflow-wrap:anywhere]"><ReportSeriesMark index={index}/>{label}</span>;
}
function TrendLegend({spec}:{spec:Extract<ReportChartSpec,{kind:"trend"}>}){
  const series=[{id:"primary",label:spec.valueLabel},...(spec.comparisonSeries??[])];
  return <ul aria-label="Trend series" data-type="caption" data-tone="muted" className="v7-type flex flex-wrap gap-x-[var(--space-relaxed)] gap-y-[var(--space-compact)]">
    {series.map((s,i)=><li key={s.id} className="inline-flex min-w-0 items-center gap-[var(--space-compact)]">
      <svg aria-hidden="true" width="26" height="12" viewBox="0 0 26 12" className="shrink-0">
        <path d="M1 6H25" stroke={reportSeriesColors[reportSeriesSlot(spec,s.id,i)]} strokeWidth="2" strokeDasharray={i===0?undefined:["6 3","2 3","8 3 2 3"][reportSeriesSlot(spec,s.id,i)-1]}/>
      </svg><span className="break-words [overflow-wrap:anywhere]">{s.label}</span></li>)}
  </ul>;
}
/** Controlled category/period focus and investigation. IDs are owner-authorized row IDs. */
export type ReportChartInteraction={
  selectedId:string|null;
  onSelectionChange:(id:string|null)=>void;
  onInvestigate?:(id:string)=>void;
  /** Optional subset of rows that the owner permits selecting/investigating. */
  selectableIds?:readonly string[];
};
function ReportRowActions({id,label,interaction}:{id:string;label:string;interaction:ReportChartInteraction}){
  const selected=interaction.selectedId===id;
  const permitted=!interaction.selectableIds||interaction.selectableIds.includes(id);
  return <TableCell className="print:hidden">
    {permitted&&<div className="flex flex-wrap items-center gap-[var(--space-compact)]">
      <Button type="button" size="sm" variant={selected?"secondary":"outline"} aria-pressed={selected} aria-label={"Focus "+label}
        onClick={()=>interaction.onSelectionChange(selected?null:id)}>Focus</Button>
      {interaction.onInvestigate&&<Button type="button" size="sm" variant="ghost" aria-label={"Investigate "+label} onClick={()=>interaction.onInvestigate?.(id)}>Investigate</Button>}
    </div>}
  </TableCell>;
}
/** A supplementary bar uses the exact same shared scale as the comparison plot. */
function ReportDataBar({value,domain}:{value:number;domain:readonly [number,number]}){
  const [min,max]=domain;
  const position=(v:number)=>(v-min)/(max-min)*100;
  const zero=position(0),end=position(value);
  return <div aria-hidden="true" data-report-data-bar="" className="relative mt-1 h-2 min-w-20 bg-muted print:hidden">
    {value!==0&&<span data-report-data-mark="" className="absolute inset-y-0 bg-[var(--report-series-1)]" style={{left:Math.min(zero,end)+"%",width:Math.abs(end-zero)+"%"}}/>}
    <span data-report-data-zero="" className="absolute inset-y-0 w-px bg-foreground" style={{left:zero+"%"}}/>
  </div>;
}
function ReportDelta({current,prior,format,currency}:{current:number|null;prior:number|null;format?:ReportValueFormat;currency?:string}){
  const formatting=useReportFormatting(currency);
  const delta=reportValueComparison(current,prior,format);
  return <TableCell className="text-right tabular-nums">{delta?formatReportChange(delta.change,format,formatting):(formatting.unavailable??"Unavailable")}</TableCell>;
}
function ReportExactValues({spec,interaction}:{spec:ReportChartSpec;interaction?:ReportChartInteraction}){
  const formatting=useReportFormatting(spec.currency);
  const label=spec.title+" exact values";
  if(spec.kind==="stacked"){
    if(!spec.rows.length)return null;
    return <Table scrollLabel={label} aria-label={label} className="print:text-xs">
      <TableCaption className="sr-only">{label}</TableCaption>
      <TableHeader><TableRow><TableHead scope="col">Category</TableHead>
        {spec.series.map((s,i)=><TableHead key={s.id} scope="col" className="text-right"><SeriesLabel label={s.label} index={reportSeriesSlot(spec,s.id,i)}/></TableHead>)}
        <TableHead scope="col" className="text-right">Total</TableHead>{interaction&&<TableHead scope="col" className="print:hidden">Actions</TableHead>}</TableRow></TableHeader>
      <TableBody>{spec.rows.map(row=><TableRow key={row.id}><TableRowHead className="break-words [overflow-wrap:anywhere]">{row.label}</TableRowHead>
        {row.values.map((v,i)=><TableCell key={spec.series[i]!.id} className="text-right tabular-nums">{formatReportChartValue(v,spec.format,formatting)}{spec.normalization==="share"&&<span data-type="caption" data-tone="muted" className="v7-type block">{row.total>0?formatReportChartValue(reportPartitionShare(v,row.total),"percent",formatting)+" share":"Share unavailable"}</span>}</TableCell>)}
        <TableCell className="text-right tabular-nums">{formatReportChartValue(row.total,spec.format,formatting)}</TableCell>{interaction&&<ReportRowActions id={row.id} label={row.label} interaction={interaction}/>}</TableRow>)}</TableBody>
    </Table>;
  }
  if(!spec.points.length)return null;
  if(spec.kind==="scatter"||spec.kind==="waterfall"){
    const bridge=spec.kind==="waterfall"?reportWaterfallRows(spec):null;
    return <Table scrollLabel={label} aria-label={label} className="print:text-xs">
      <TableCaption className="sr-only">{label}</TableCaption>
      <TableHeader><TableRow><TableHead>Observation</TableHead><TableHead className="text-right">{spec.kind==="scatter"?spec.xLabel:"Amount or change"}</TableHead><TableHead className="text-right">{spec.kind==="scatter"?spec.valueLabel:"Running total"}</TableHead>{interaction&&<TableHead className="print:hidden">Actions</TableHead>}</TableRow></TableHeader>
      <TableBody>{spec.kind==="scatter"?spec.points.map(p=><TableRow key={p.id}><TableRowHead>{p.label}</TableRowHead><TableCell className="text-right tabular-nums">{formatReportChartValue(p.x,spec.xFormat,formatting)}</TableCell><TableCell className="text-right tabular-nums">{formatReportChartValue(p.value,spec.format,formatting)}</TableCell>{interaction&&<ReportRowActions id={p.id} label={p.label} interaction={interaction}/>}</TableRow>):bridge?.map(p=><TableRow key={p.id}><TableRowHead>{p.label}</TableRowHead><TableCell className="text-right tabular-nums">{p.total?formatReportChartValue(p.value,"count",formatting):formatReportChange(p.value,"count",formatting)}</TableCell><TableCell className="text-right tabular-nums">{formatReportChartValue(p.balance,"count",formatting)}</TableCell>{interaction&&<ReportRowActions id={p.id} label={p.label} interaction={interaction}/>}</TableRow>)}</TableBody>
    </Table>;
  }
  const comparisons=spec.kind==="trend"||spec.kind==="comparison"?spec.comparisonSeries??[]:[];
  const ranked=spec.kind==="comparison"&&!!spec.ranking;
  const detail=spec.kind==="comparison"?spec.tableDetail:undefined;
  const baseline=detail?.changeFrom?comparisons.find(s=>s.id===detail.changeFrom):undefined;
  const target=detail?.targetGap?reportChartReferences(spec).find(r=>r.kind==="target"):undefined;
  const scale=reportChartDomain(spec);
  const barDomain:readonly [number,number]|undefined=detail?.bars&&typeof scale[1]==="number"?[scale[0],scale[1]]:undefined;
  return <Table scrollLabel={label} aria-label={label} className="print:text-xs">
    <TableCaption className="sr-only">{label}</TableCaption>
    <TableHeader><TableRow>{ranked&&<TableHead scope="col" className="text-right">Rank</TableHead>}<TableHead scope="col">{spec.kind==="trend"?"Period":"Category"}</TableHead><TableHead scope="col" className="text-right" aria-sort={spec.kind==="comparison"?spec.ranking:undefined}>{spec.valueLabel}</TableHead>
      {comparisons.map(s=><TableHead key={s.id} scope="col" className="text-right">{s.label}</TableHead>)}{baseline&&<TableHead scope="col" className="text-right">Change vs {baseline.label}</TableHead>}{target&&<TableHead scope="col" className="text-right">Gap vs {target.label}</TableHead>}{interaction&&<TableHead scope="col" className="print:hidden">Actions</TableHead>}</TableRow></TableHeader>
    <TableBody>{spec.points.map((p,i)=><TableRow key={p.id}>
      {ranked&&<TableCell className="text-right tabular-nums text-muted-foreground">{reportComparisonRank(spec.points,i)??"Unranked"}</TableCell>}
      <TableRowHead className="break-words">{spec.kind==="distribution"?<SeriesLabel label={p.label} index={reportSeriesSlot(spec,p.id,i)}/>:p.label}</TableRowHead>
      <TableCell className="text-right tabular-nums">{formatReportChartValue(p.value,spec.format,formatting)}{barDomain&&p.value!==null&&<ReportDataBar value={p.value} domain={barDomain}/>}</TableCell>
      {comparisons.map(s=><TableCell key={s.id} className="text-right tabular-nums">{formatReportChartValue(s.points[i]!.value,spec.format,formatting)}</TableCell>)}
      {baseline&&<ReportDelta current={p.value} prior={baseline.points[i]!.value} format={spec.format} currency={spec.currency}/>}
      {target&&<ReportDelta current={p.value} prior={target.value} format={spec.format} currency={spec.currency}/>}
      {interaction&&<ReportRowActions id={p.id} label={p.label} interaction={interaction}/>}
    </TableRow>)}</TableBody>
  </Table>;
}
export type ReportPresentation="interactive"|"print";
/** V6.1 visualization composition. The plot is supplementary, never the only
 * route to values. Print presentation deliberately uses exact tables, not SVG.
 */
export function ReportChart({spec:inputSpec,presentation="interactive",headingLevel="h3",definitions,asOf,measureContext,observation,interaction,visualization="chart",exactValues="visible",compact=false,headerAction}:{
  spec:ReportChartSpec;presentation?:ReportPresentation;definitions?:ReactNode;asOf?:string;measureContext?:ReportMeasureContext;
  /** Owner-authored analytical observation, not generated by the chart. */
  observation?:string;
  interaction?:ReportChartInteraction;
  /** Table-first analytical presentation retains focus and investigation actions. */
  visualization?:"chart"|"table";
  /** Compact overview only. Print always exposes values. */
  exactValues?:"visible"|"disclosure";
  /** Compact workspace presentation, retaining accessible data and context. */
  compact?:boolean;
  headerAction?:ReactNode;
  headingLevel?:"h2"|"h3"|"h4"|"h5"|"h6";
}){
  const sourceSpec=inputSpec.currency===undefined&&measureContext?.currency?{...inputSpec,currency:measureContext.currency}:inputSpec;
  const formatting=useReportFormatting(sourceSpec.currency);
  const plotPrefix=useReportPaintPrefix();
  const consistentUnit=!measureContext||(measureContext.unit===(sourceSpec.format??"count")&&(!measureContext.currency||measureContext.currency===sourceSpec.currency));
  const valid=validateReportChart(sourceSpec)&&consistentUnit;
  const spec=valid?rankReportComparison(sourceSpec):sourceSpec;
  const references=reportChartReferences(spec);
  const rows=spec.kind==="stacked"?spec.rows:spec.points;
  const controls=presentation==="interactive"?interaction:undefined;
  const focused=controls?.selectedId?rows.find(r=>r.id===controls.selectedId&&(!controls.selectableIds||controls.selectableIds.includes(r.id))):undefined;
  const categorical=spec.kind==="stacked"?spec.series:spec.kind==="distribution"?spec.points:null;
  const compactComparison=compact&&spec.kind==="comparison"&&spec.points.length<=4&&!spec.comparisonSeries?.length&&!references.length&&!isSignedReportFormat(spec.format)&&!spec.axisDomain&&spec.orientation!=="vertical";
  const compactZero=compact&&hasReportChartValues(spec)&&!hasNonzeroReportChartValues(spec)&&!references.some(r=>r.value!==0)&&spec.kind!=="scatter";
  return <div data-report-chart={spec.kind} className="min-w-0">
    <DashboardPanel title={spec.title} description={spec.description} headingLevel={headingLevel} action={presentation==="interactive"?headerAction:undefined}>
      <div className={compact?"min-w-0 space-y-[var(--space-compact)]":"min-w-0 space-y-[var(--space-standard)]"}>
        {!valid?<Notice tone="attention">{consistentUnit?"Invalid or unbounded chart data. Use the source report.":"Chart unit does not match measure context. Use the source report."}</Notice>:<>
          {controls&&(!compact||controls.selectedId!==null)&&<div className="flex flex-wrap items-center justify-between gap-[var(--space-compact)] print:hidden">
            <p role="status" data-type="caption" data-tone="muted" className="v7-type">{focused?"Focused category: "+focused.label:controls.selectedId?"Focused category is unavailable in this view.":"No category focused. Select a category in the exact values to explore it."}</p>
            {controls.selectedId!==null&&<Button type="button" variant="outline" size="sm" onClick={()=>controls.onSelectionChange(null)}>Clear focus</Button>}
          </div>}
          {spec.kind==="scatter"&&<p data-type="caption" data-tone="muted" className="v7-type">Horizontal axis: {spec.xLabel}. Vertical axis: {spec.valueLabel}. Only complete pairs are plotted; exact values retain incomplete observations. Association is not causation.</p>}
          {spec.kind==="waterfall"&&<p data-type="caption" data-tone="muted" className="v7-type">Opening and closing bars are totals. Intermediate bars show signed changes, not favorable or unfavorable performance.</p>}
          {spec.kind==="comparison"&&spec.ranking&&<p data-type="caption" data-tone="muted" className="v7-type">Ranked by {spec.valueLabel} ({spec.ranking==="ascending"?"lowest first":"highest first"}) among supplied categories. Equal values share a rank; unavailable values are unranked.</p>}
          {observation?.trim()&&<p data-type="body" className="v7-type border-s-2 border-primary ps-[var(--space-standard)]">{observation}</p>}
          {asOf&&<p data-type="caption" data-tone="muted" className="v7-type">Evidence as of {asOf}</p>}
          {spec.kind==="comparison"&&spec.tableDetail?.bars&&<p data-type="caption" data-tone="muted" className="v7-type">Table bars share the disclosed numerical scale. Gaps and changes are actual minus reference, not an assessment of performance.</p>}
          {spec.axisDomain&&<p data-type="caption" data-tone="muted" className="v7-type">Shared axis: {formatReportChartValue(spec.axisDomain[0],spec.format,formatting)} to {formatReportChartValue(spec.axisDomain[1],spec.format,formatting)}.</p>}
          {spec.axisMax!==undefined&&<p data-type="caption" data-tone="muted" className="v7-type">{isSignedReportFormat(spec.format)?"Axis":"Shared axis"}: {formatReportChartValue(reportChartDomain(spec)[0],spec.format,formatting)} to {formatReportChartValue(spec.axisMax,spec.format,formatting)}.</p>}
          {"population" in spec&&<p data-type="caption" data-tone="muted" className="v7-type">Population: {spec.population}{spec.kind==="distribution"?". Total: "+formatReportChartValue(spec.total,spec.format,formatting):""}</p>}
          {spec.kind==="stacked"&&spec.normalization==="share"&&<p data-type="caption" data-tone="muted" className="v7-type">Each nonempty category represents 100% of its own population. Empty populations have no share; exact source values and shares are listed below.</p>}
          {!!references.length&&<ul aria-label="Chart references" data-type="caption" className="v7-type flex flex-wrap gap-x-[var(--space-relaxed)] gap-y-[var(--space-compact)]">
            {references.map(r=><li key={r.id} className="inline-flex items-center gap-[var(--space-compact)]">
              <svg aria-hidden="true" width="26" height="12" viewBox="0 0 26 12" className="shrink-0"><path d="M1 6H25" stroke={reportReferenceStyle[r.kind].stroke} strokeWidth="1.5" strokeDasharray={reportReferenceStyle[r.kind].dash}/></svg>
              <span>{r.label}: <span data-type="caption" data-weight="strong" className="v7-type tabular-nums">{formatReportChartValue(r.value,spec.format,formatting)}</span></span>
            </li>)}
          </ul>}
          {(hasReportChartValues(spec)&&!hasNonzeroReportChartValues(spec)&&!references.some(r=>r.value!==0))&&<p data-type="caption" data-tone="muted" className="v7-type">{spec.kind==="scatter"?"All plotted vertical values are zero.":"All reported values are zero."}{spec.kind==="distribution"||spec.kind==="stacked"&&spec.normalization==="share"?" No population share is available.":""}</p>}
          {hasReportChartValues(spec)?<>
            {presentation==="interactive"&&visualization==="chart"&&compactComparison&&spec.kind==="comparison"&&!compactZero&&(()=>{
              const maximum=spec.axisMax??(spec.format==="percent"?100:Math.max(1,...spec.points.map(point=>point.value??0)));
              return <div data-report-chart-plot="compact-comparison" className="min-w-0 space-y-3 print:hidden">
                {spec.points.map(point=>{
                  const selectable=!!controls&&(!controls.selectableIds||controls.selectableIds.includes(point.id));
                  const content=<><div className="flex items-baseline justify-between gap-3 text-sm"><span className="min-w-0 break-words">{point.label}</span><span className="shrink-0 font-semibold tabular-nums">{formatReportChartValue(point.value,spec.format,formatting)}</span></div>
                    {point.value!==null&&<div aria-hidden="true" className="mt-2 h-2.5 overflow-hidden bg-muted"><div className="h-full" style={{width:Math.min(100,100*point.value/maximum)+"%",background:reportSeriesColors[0],opacity:focused&&focused.id!==point.id?0.45:1}}/></div>}</>;
                  return selectable?<button key={point.id} type="button" aria-pressed={focused?.id===point.id} className="block w-full min-w-0 border border-transparent p-2 text-start hover:border-border v7-focus-boundary" onClick={()=>controls?.onSelectionChange(focused?.id===point.id?null:point.id)}>{content}</button>:<div key={point.id} className="min-w-0 px-2 py-1">{content}</div>;
                })}
                <p className="px-2 text-xs text-muted-foreground">Scale: 0–{formatReportChartValue(maximum,spec.format,formatting)} · {spec.valueLabel}</p>
              </div>;
            })()}
            {presentation==="interactive"&&visualization==="chart"&&!compactZero&&!compactComparison&&<div className="min-w-0 space-y-3 print:hidden">
              {spec.kind==="trend"&&!!spec.comparisonSeries?.length&&<TrendLegend spec={spec}/>}
              {spec.kind==="comparison"&&!!spec.comparisonSeries?.length&&<ReportSeriesLegend items={[{id:"primary",label:spec.valueLabel,slot:0},...spec.comparisonSeries.map((s,i)=>({...s,slot:reportSeriesSlot(spec,s.id,i+1)}))]}/>}
              {categorical&&<ReportSeriesLegend items={categorical.map((item,index)=>({...item,slot:reportSeriesSlot(spec,item.id,index)}))}/>}
              {(hasNonzeroReportChartValues(spec)||references.some(r=>r.value!==0)||spec.kind!=="distribution"&&!(spec.kind==="stacked"&&spec.normalization==="share"))?<>
                <PlotBoundary key={spec.kind+":"+spec.title}>
                  <Suspense fallback={<QueryState state={{kind:"loading",message:"Loading chart… Exact values are below.",skeleton:"card"}}/>}>
                    <ReportChartPlot spec={spec} focusedId={focused?.id} onSelect={controls ? (id) => {if(rows.some(row=>row.id===id)&&(!controls.selectableIds||controls.selectableIds.includes(id)))controls.onSelectionChange(controls.selectedId===id?null:id);}:undefined} prefix={plotPrefix} services={reportPlotServices(formatting)} tooltipContext={measureContext ? {scope:measureContext.scope,period:measureContext.period} : undefined}/>
                  </Suspense>
                </PlotBoundary>
                {!compact&&spec.kind!=="distribution"&&<p data-type="caption" data-tone="muted" className="v7-type">Axis labels may be abbreviated. See full labels and values below.</p>}
              </>:null}
            </div>}
          </>:<EmptyState title="No reported values available" description="Unavailable evidence is not a measured zero."/>}
          {spec.kind==="trend"&&!!spec.milestones?.length&&<ol aria-label="Chart milestones" className="space-y-2 border-t border-border pt-3 text-sm">
            {spec.milestones.map((m,i)=><li key={m.id} className="flex min-w-0 gap-2">
              <span aria-hidden="true" className="shrink-0 font-semibold tabular-nums" style={{color:reportMilestoneStyle.stroke}}>{i+1}.</span>
              <div className="min-w-0 break-words [overflow-wrap:anywhere]"><p className="font-medium">{spec.points.find(p=>p.id===m.pointId)?.label} · {m.label}</p>{m.detail&&<p data-type="caption" data-tone="muted" className="v7-type">{m.detail}</p>}</div>
            </li>)}
          </ol>}
          {presentation==="interactive"&&visualization==="chart"&&exactValues==="disclosure"&&hasReportChartValues(spec)?
            <><details className="border-t border-border pt-3 print:hidden">
              <summary className="min-h-10 cursor-pointer py-2 text-sm font-medium text-primary v7-focus-unbordered">View exact values for {spec.title}</summary>
              <ReportExactValues spec={spec} interaction={controls}/>
            </details><div className="hidden print:block"><ReportExactValues spec={spec}/></div></>:<ReportExactValues spec={spec} interaction={controls}/>}
          {measureContext&&(presentation==="print"?<div className="border-t border-border pt-4"><ReportMeasureDetails context={measureContext}/></div>:<ReportMeasureDisclosure context={measureContext}/>)}
          {definitions}
        </>}
      </div>
    </DashboardPanel>
  </div>;
}
