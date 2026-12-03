/** Presentation units. Values stay in source units; percentages are 0..100,
 * USD is explicitly dollars (not cents), and time units never auto-convert. */
export type ReportValueFormat="count"|"decimal"|"percent"|"usd"|"hours"|"minutes"|"ratio"|"signed-count"|"signed-decimal"|"signed-usd"|"percentage-points";
export function isSignedReportFormat(format:ReportValueFormat="count"){return format==="signed-count"||format==="signed-decimal"||format==="signed-usd"||format==="percentage-points";}
export function isIntegerReportFormat(format:ReportValueFormat="count"){return format==="count"||format==="signed-count";}
export function isReportValue(value:unknown,format:ReportValueFormat="count"):value is number{
  return typeof value==="number"&&Number.isFinite(value)&&(isSignedReportFormat(format)||value>=0)&&
    (!isIntegerReportFormat(format)||Number.isSafeInteger(value))&&(format!=="percent"||value<=100)&&
    (format!=="percentage-points"||Math.abs(value)<=100);
}
function decorate(value:string,format:ReportValueFormat){
  switch(format){
    case "usd":case "signed-usd":return "$"+value;
    case "percentage-points":return value+" pp";
    case "percent":return value+"%";
    case "hours":return value+" h";
    case "minutes":return value+" min";
    case "ratio":return value+":1";
    default:return value;
  }
}
export function formatReportValue(value:number|null|undefined,format:ReportValueFormat="count"){
  if(!isReportValue(value,format))return "Unavailable";
  const currency=format==="usd"||format==="signed-usd";
  const options:Intl.NumberFormatOptions=currency?{style:"currency",currency:"USD"}:
    {maximumFractionDigits:isIntegerReportFormat(format)?0:2};
  const text=new Intl.NumberFormat("en-US",options).format(Math.abs(value));
  return (value<0?"−":"")+(currency?text:decorate(text,format));
}
export function formatReportAxis(value:number,format:ReportValueFormat="count"){
  if(!Number.isFinite(value)||(value<0&&!isSignedReportFormat(format)))return "";
  const sign=value<0?"−":"";const magnitude=Math.abs(value);
  if(format==="percent"||format==="percentage-points"||magnitude<1000){
    // Numeric axes can generate fractional ticks even for counts.
    return sign+decorate(new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(magnitude),format);
  }
  return sign+decorate(new Intl.NumberFormat("en-US",{notation:"compact",maximumFractionDigits:1}).format(magnitude),format);
}
export function reportValueComparison(current:number|null|undefined,prior:number|null|undefined,format:ReportValueFormat="count"){
  if(!isReportValue(current,format)||!isReportValue(prior,format))return null;
  const change=current-prior;
  const relative=prior<=0||format==="percentage-points"?null:change/prior*100;
  return {current,prior,change,relativePercent:relative!==null&&Number.isFinite(relative)?relative:null};
}
export function formatReportChange(change:number,format:ReportValueFormat="count"){
  if(!Number.isFinite(change))return "Unavailable";
  const sign=change>0?"+":change<0?"−":"";
  const magnitude=Math.abs(change);
  return sign+((format==="percent"||format==="percentage-points")?new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(magnitude)+" pp":formatReportValue(magnitude,format));
}
export function reportTargetAttainment(value:number|null,target:number,format:ReportValueFormat="count"){
  if(isSignedReportFormat(format)||!isReportValue(value,format)||!isReportValue(target,format)||target===0)return null;
  const percent=value/target*100;
  return Number.isFinite(percent)?{percent,visualValue:Math.min(value,target)}:null;
}

/** Relative change may exceed 100%; percentage-point values use formatReportChange. */
export function formatReportRelativeChange(change:number){
  if(!Number.isFinite(change))return "Unavailable";
  const rounded=Number(Math.abs(change).toFixed(1));
  return (rounded===0?"":change>0?"+":"−")+new Intl.NumberFormat("en-US",{maximumFractionDigits:1}).format(rounded)+"%";
}
