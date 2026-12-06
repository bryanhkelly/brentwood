import {formatReportValue,isReportValue,isSignedReportFormat,validReportCurrency,type ReportFormatOptions,type ReportValueFormat} from "./report-value-format";
import type {ReportMeasureContext} from "./report-measure-context";
/** Fixed quantitative bins for comparable normalized measures or signed differences.
 * Bounds and basis are supplied by the owner, never inferred from visible rows. */
export type ReportColorScale=
 | {kind:"sequential";breaks:readonly [number,number,number,number];format:ReportValueFormat;currency?:string;basis:string}
 | {kind:"diverging";breaks:readonly [number,number];format:ReportValueFormat;currency?:string;basis:string};
export function validReportColorScale(scale:ReportColorScale,values:readonly (number|null)[],context?:ReportMeasureContext){
 const bounds=scale.breaks;
 if(!scale.basis.trim()||context&&context.unit!==scale.format||
   !validReportCurrency(scale.format,scale.currency??context?.currency)||
   (scale.currency!==undefined&&context?.currency!==undefined&&scale.currency!==context.currency)||
   bounds.length!==(scale.kind==="sequential"?4:2)||!bounds.every((b,i)=>isReportValue(b,scale.format)&&b>0&&(i===0||b>bounds[i-1]!)))return false;
 if(scale.kind==="sequential"?isSignedReportFormat(scale.format):!isSignedReportFormat(scale.format))return false;
 const max=bounds[bounds.length-1]!;
 return values.every(v=>v===null||isReportValue(v,scale.format)&&Math.abs(v)<=max);
}
export function reportColorBand(scale:ReportColorScale,value:number){
 if(scale.kind==="sequential")return value===0?0:scale.breaks.findIndex(b=>value<=b)+1;
 return value===0?2:value<0?(Math.abs(value)>scale.breaks[0]?0:1):value>scale.breaks[0]?4:3;
}
export function reportColorLabels(scale:ReportColorScale,options:ReportFormatOptions={}){
 const f=(n:number)=>formatReportValue(n,scale.format,{...options,currency:scale.currency??options.currency});
 if(scale.kind==="sequential")return ["Exactly "+f(0),...scale.breaks.map((max,i)=>"Over "+f(i?scale.breaks[i-1]!:0)+" to "+f(max))];
 const [inner,outer]=scale.breaks;
 return [f(-outer)+" to below "+f(-inner),f(-inner)+" to below "+f(0),"Exactly "+f(0),"Over "+f(0)+" to "+f(inner),"Over "+f(inner)+" to "+f(outer)];
}
