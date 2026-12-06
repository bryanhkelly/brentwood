/** Presentation-only contract. Source readers own all counting and authorization. */
export type ReportChartPoint = { id: string; label: string; value: number | null };
import {isSignedReportFormat,isReportValue,formatReportValue,formatReportAxis,validReportCurrency,type ReportValueFormat} from "./report-value-format";
export type ChartFormat=ReportValueFormat;
type AlignedSeries=readonly {id:string;label:string;points:readonly ReportChartPoint[]}[];
type ChartBase = { title: string; description: string; valueLabel: string; format?: ChartFormat; currency?:string; axisMax?:number; axisDomain?:readonly [number,number]; seriesOrder?:readonly string[] };
export type ReportSingleChartSpec = ChartBase & (
  | {kind: "comparison"; points: readonly ReportChartPoint[]; orientation?:"horizontal"|"vertical"; comparisonSeries?:AlignedSeries;
      /** Optional display ranking of supplied primary observations; not a population-wide rank. */
      ranking?:"ascending"|"descending";
      /** Optional scorecard columns; bars require a complete explicit scale. */
      tableDetail?:{bars?:true;changeFrom?:string;targetGap?:true};
      /** Owner-supplied references in the same unit as the observations. */
      references?:readonly {id:string;label:string;value:number;kind:"target"|"benchmark"}[]}
  | {kind: "trend"; points: readonly ReportChartPoint[];
      /** Contextual events tied to existing period IDs, not inferred from data. */
      milestones?:readonly {id:string;label:string;pointId:string;detail?:string}[];
      references?:readonly {id:string;label:string;value:number;kind:"target"|"benchmark"}[];
      /** Same periods and units as the primary series. Supply in stable family order. */
      comparisonSeries?: AlignedSeries}
  | {kind: "distribution"; points: readonly ReportChartPoint[]; total: number; population: string}
  | {kind: "funnel"; points: readonly ReportChartPoint[]; population: string; nestedCohort: true}
);
export type ReportStackedChartSpec = ChartBase & {
  kind: "stacked"; population: string; normalization?:"share";
  series: readonly {id: string; label: string}[];
  rows: readonly {id: string; label: string; total: number; values: readonly number[]}[];
};
export type ReportChartSpec = ReportSingleChartSpec | ReportStackedChartSpec;

const validValue=isReportValue;
function uniqueLabels(items: readonly {id:string;label:string}[], maximum: number) {
  return items.length <= maximum && new Set(items.map(item=>item.id)).size===items.length &&
    items.every(item=>!!item.id.trim()&&!!item.label.trim());
}
function reconciles(values: readonly number[], total:number, format:ChartFormat="count") {
  const sum=values.reduce((a,b)=>a+b,0);
  return validValue(total,format)&&values.every(v=>validValue(v,format))&&
    (format==="count"?sum===total:Math.abs(sum-total)<1e-8*Math.max(1,total));
}
export function validateReportChart(spec: ReportChartSpec): boolean {
  if (!spec.title.trim() || !spec.description.trim() || !spec.valueLabel.trim()) return false;
  if(!validReportCurrency(spec.format,spec.currency))return false;
  if(isSignedReportFormat(spec.format)&&spec.kind!=="comparison"&&spec.kind!=="trend")return false;
  if(!validReportChartPresentation(spec))return false;
  if(spec.kind==="stacked"){
    if(spec.normalization==="share"&&((spec.format??"count")==="percent"||spec.format==="ratio"||spec.axisMax!==undefined))return false;
    return !!spec.population.trim()&&spec.series.length>=2&&uniqueLabels(spec.series,4)&&uniqueLabels(spec.rows,30)&&
      spec.rows.every(row=>row.values.length===spec.series.length&&reconciles(row.values,row.total,spec.format));
  }
  if(spec.kind==="trend"&&spec.milestones&&(!uniqueLabels(spec.milestones,4)||
    new Set(spec.milestones.map(m=>m.pointId)).size!==spec.milestones.length||
    spec.milestones.some(m=>!spec.points.some(p=>p.id===m.pointId))))return false;
  if(spec.kind==="comparison"){
    if(spec.orientation==="vertical"&&spec.points.length>12)return false;
    if(spec.tableDetail){
      const {bars,changeFrom,targetGap}=spec.tableDetail;
      if(bars&&!(spec.axisDomain||(!isSignedReportFormat(spec.format)&&(spec.axisMax!==undefined||spec.format==="percent"))))return false;
      if(changeFrom!==undefined&&!spec.comparisonSeries?.some(s=>s.id===changeFrom))return false;
      if(targetGap&&!reportChartReferences(spec).some(r=>r.kind==="target"))return false;
    }
  }
  if(!uniqueLabels(spec.points,60)||!spec.points.every(p=>p.value===null||validValue(p.value,spec.format)))return false;
  if((spec.kind==="trend"||spec.kind==="comparison")&&spec.comparisonSeries){
    if(!uniqueLabels(spec.comparisonSeries,3)||spec.comparisonSeries.some(s=>s.id==="primary"||
      s.points.length!==spec.points.length||s.points.some((p,i)=>p.id!==spec.points[i]!.id||
        p.label!==spec.points[i]!.label||(p.value!==null&&!validValue(p.value,spec.format)))))return false;
  }
  if(spec.kind==="distribution"){
    return !!spec.population.trim()&&spec.points.length<=4&&spec.points.every(p=>p.value!==null)&&
      reconciles(spec.points.map(p=>p.value!),spec.total,spec.format);
  }
  if(spec.kind==="funnel"){
    return !!spec.population.trim()&&spec.nestedCohort===true&&spec.points.length>=2&&
      spec.points.every((p,i)=>p.value!==null&&(i===0||p.value<=spec.points[i-1]!.value!));
  }
  return true;
}
/** Reorder only supplied comparison observations; retain aligned secondary series and stable IDs. */
export function rankReportComparison(spec:ReportChartSpec):ReportChartSpec{
  if(spec.kind!=="comparison"||!spec.ranking)return spec;
  const direction=spec.ranking==="ascending"?1:-1;
  const indices=spec.points.map((_,i)=>i).sort((a,b)=>{
    const x=spec.points[a]!.value,y=spec.points[b]!.value;
    if(x===null)return y===null?a-b:1;
    if(y===null)return -1;
    return direction*(x-y)||a-b;
  });
  return {...spec,points:indices.map(i=>spec.points[i]!),
    comparisonSeries:spec.comparisonSeries?.map(series=>({...series,points:indices.map(i=>series.points[i]!)}))};
}
/** Competition ranks for a presentation-ordered comparison; missing observations are unranked. */
export function reportComparisonRank(points:readonly ReportChartPoint[],index:number):number|null{
  const value=points[index]?.value;
  if(value===null||value===undefined)return null;
  return points.findIndex(p=>p.value===value)+1;
}
export function hasReportChartValues(spec:ReportChartSpec):boolean {
  return spec.kind==="stacked"?spec.rows.length>0:reportChartObservations(spec).some(p=>p.value!==null);
}
export const formatReportChartValue=formatReportValue;
export const formatReportAxisValue=formatReportAxis;
export function truncateReportLabel(label:string,maxChars:number){
  const chars=Array.from(label);
  return chars.length<=maxChars?label:chars.slice(0,Math.max(1,maxChars-1)).join("")+"…";
}
/** Plot responds to its measured container, not the browser viewport. */
export function reportChartLayout(containerWidth:number){
  const width=Number.isFinite(containerWidth)&&containerWidth>0?containerWidth:320;
  const categoryWidth=Math.max(64,Math.min(180,Math.floor(width*0.36)));
  return {
    categoryWidth,categoryLabelChars:Math.max(6,Math.floor((categoryWidth-12)/7)),
    trendLabelChars:Math.max(6,Math.min(20,Math.floor(width/5/7))),
    numberWidth:width<400?54:72,tickCount:width<340?3:width<550?4:6,
  };
}
function reportChartObservations(spec:ReportSingleChartSpec){
  return spec.kind==="trend"||spec.kind==="comparison"?[...spec.points,...(spec.comparisonSeries??[]).flatMap(series=>series.points)]:spec.points;
}
export function hasNonzeroReportChartValues(spec:ReportChartSpec){
  return spec.kind==="stacked"?spec.rows.some(row=>row.total>0):reportChartObservations(spec).some(point=>point.value!==null&&point.value!==0);
}

/** Stable category family order is source-owned, not derived from a filtered
 * result. Reserved slots may be absent; they must not be reassigned. */
export function reportSeriesSlot(spec:ReportChartSpec,id:string,index:number){
  return spec.seriesOrder?spec.seriesOrder.indexOf(id):index;
}
function validReportChartPresentation(spec:ReportChartSpec){
  const aligned=spec.kind==="trend"||spec.kind==="comparison";
  const categories=spec.kind==="stacked"?spec.series:spec.kind==="distribution"?spec.points:aligned?[{id:"primary"},...(spec.comparisonSeries??[])]:null;
  if(spec.seriesOrder){
    if(!categories||(aligned&&spec.seriesOrder[0]!=="primary")||spec.seriesOrder.length>4||new Set(spec.seriesOrder).size!==spec.seriesOrder.length||
      spec.seriesOrder.some(id=>!id.trim())||categories.some(item=>!spec.seriesOrder!.includes(item.id)))return false;
  }
  const references=reportChartReferences(spec);
  if(!uniqueLabels(references,2)||references.some(r=>!validValue(r.value,spec.format)||
    (r.kind!=="target"&&r.kind!=="benchmark"))||new Set(references.map(r=>r.kind)).size!==references.length)return false;
  if(spec.axisDomain){
    const [min,max]=spec.axisDomain;
    if(spec.axisMax!==undefined||!aligned||!validValue(min,spec.format)||!validValue(max,spec.format)||
      min>0||max<0||min>=max||(spec.format==="percent"&&(min!==0||max!==100)))return false;
    return [...reportChartObservations(spec).map(p=>p.value),...references.map(r=>r.value)].every(v=>v===null||(v>=min&&v<=max));
  }
  if(spec.axisMax===undefined)return true;
  if(spec.kind==="distribution"||!validValue(spec.axisMax,spec.format)||(isSignedReportFormat(spec.format)?spec.axisMax<0:spec.axisMax<=0)||
    (spec.format==="percent"&&spec.axisMax!==100))return false;
  const values=spec.kind==="stacked"?spec.rows.map(r=>r.total):reportChartObservations(spec).map(p=>p.value);
  return [...values,...references.map(r=>r.value)].every(value=>value===null||value<=spec.axisMax!);
}
export function reportChartReferences(spec:ReportChartSpec){
  return spec.kind==="comparison"||spec.kind==="trend"?spec.references??[]:[];
}
/** Shares of an already reconciled partition; an empty population has no share. */
export function reportPartitionShare(value:number,total:number):number|null{
  return total>0?Math.min(100,Math.max(0,value/total*100)):null;
}
export function reportChartDomain(spec:ReportChartSpec):[number,number|"auto"]{
  if(spec.axisDomain)return [...spec.axisDomain];
  if(spec.kind==="stacked"&&spec.normalization==="share")return [0,100];
  const references=reportChartReferences(spec).map(r=>r.value);
  if(isSignedReportFormat(spec.format)&&spec.kind!=="stacked"){
    const values=reportChartObservations(spec).flatMap(p=>p.value===null?[]:[p.value]);
    const min=Math.min(0,...values,...references),max=spec.axisMax??Math.max(0,...values,...references);
    return min===max?[0,1]:[min,max];
  }
  return [0,spec.format==="percent"?100:spec.axisMax??(hasNonzeroReportChartValues(spec)||references.some(v=>v!==0)?"auto":1)];
}
