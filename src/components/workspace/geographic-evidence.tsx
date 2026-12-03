import {Button} from "../ui/button";
import {Stack} from "../ui/layout";
import {Typography} from "../ui/typography";
import {ReportMeasureDisclosure,type ReportMeasureContext} from "./report-measure-context";
import {Table,TableBody,TableCell,TableHead,TableHeader,TableRow,TableRowHead} from "../ui/table";
import {WorkspaceNotice} from "./notice";
import {formatReportValue,isReportValue,isSignedReportFormat,type ReportValueFormat} from "./report-value-format";
import {reportSequentialColors,reportDivergingColors} from "./report-chart-palette";
import {useReportPaintPrefix} from "./report-chart-marks";
export type GeographicRegion={id:string;label:string;value:number|null;path?:string};
/** Fixed quantitative bins for comparable normalized measures or signed differences.
 * Bounds and basis are supplied by the owner, never inferred from visible rows. */
type GeographicColorScale=
 | {kind:"sequential";breaks:readonly [number,number,number,number];format:ReportValueFormat;basis:string}
 | {kind:"diverging";breaks:readonly [number,number];format:ReportValueFormat;basis:string};
function validScale(scale:GeographicColorScale,regions:readonly GeographicRegion[],context?:ReportMeasureContext){
 const bounds=scale.breaks;
 if(!scale.basis.trim()||context&&context.unit!==scale.format||
   bounds.length!==(scale.kind==="sequential"?4:2)||!bounds.every((b,i)=>isReportValue(b,scale.format)&&b>0&&(i===0||b>bounds[i-1]!)))return false;
 if(scale.kind==="sequential"?isSignedReportFormat(scale.format):!isSignedReportFormat(scale.format))return false;
 const max=bounds[bounds.length-1]!;
 return regions.every(r=>r.value===null||isReportValue(r.value,scale.format)&&Math.abs(r.value)<=max);
}
function bandIndex(scale:GeographicColorScale,value:number){
 if(scale.kind==="sequential")return value===0?0:scale.breaks.findIndex(b=>value<=b)+1;
 return value===0?2:value<0?(Math.abs(value)>scale.breaks[0]?0:1):value>scale.breaks[0]?4:3;
}
function bands(scale:GeographicColorScale){
 const f=(n:number)=>formatReportValue(n,scale.format);
 if(scale.kind==="sequential")return ["Exactly "+f(0),...scale.breaks.map((max,i)=>"Over "+f(i?scale.breaks[i-1]!:0)+" to "+f(max))];
 const [inner,outer]=scale.breaks;
 return [f(-outer)+" to below "+f(-inner),f(-inner)+" to below "+f(0),"Exactly "+f(0),"Over "+f(0)+" to "+f(inner),"Over "+f(inner)+" to "+f(outer)];
}
/** Owner supplies projected SVG geometry, exact authorized values and scope.
 * The map is supplementary; native table actions provide equivalent selection. */
export function GeographicEvidence({title,regions,selected,onSelect,viewBox,source,metricLabel,formatValue=String,measureContext,colorScale}:{
 title:string;regions:readonly GeographicRegion[];selected:string;onSelect:(id:string)=>void;
 viewBox:string;source:string;metricLabel:string;formatValue?:(value:number)=>string;measureContext?:ReportMeasureContext;
 colorScale?:GeographicColorScale;
}){
 const prefix=useReportPaintPrefix();
 const unknownPaint="url(#"+prefix+"-unknown)";
 const scale=colorScale&&validScale(colorScale,regions,measureContext)?colorScale:undefined;
 const colors=scale?.kind==="diverging"?reportDivergingColors:reportSequentialColors;
 const labels=scale?bands(scale):[];
 const format=(value:number|null)=>value===null?"Not reported":scale?formatReportValue(value,scale.format):formatValue(value);
 const band=(value:number|null)=>value===null?null:scale?bandIndex(scale,value):null;
 return <Stack gap="standard">
  <Typography as="h2" variant="section">{title}</Typography>
  {colorScale&&!scale&&<WorkspaceNotice tone="attention">Geographic color scale is invalid or does not match the supplied measure. Exact values remain below; the map is not quantitatively colored.</WorkspaceNotice>}
  <svg viewBox={viewBox} aria-hidden="true" className="block max-h-80 w-full border border-border bg-card" data-geographic-map="">
   <defs><pattern id={prefix+"-unknown"} width="8" height="8" patternUnits="userSpaceOnUse">
    <rect width="8" height="8" fill="var(--muted)"/><path d="M-2 2L2 -2M0 8L8 0M6 10L10 6" stroke="var(--muted-foreground)" strokeWidth="1.25"/>
   </pattern></defs>
   {regions.filter(region=>region.path).map(region=>{
    const index=band(region.value);
    return <path key={region.id} d={region.path} data-region-id={region.id} data-geographic-band={region.value===null?"unavailable":index??"unscaled"}
     data-geographic-selected={region.id===selected?"true":"false"}
     fill={region.value===null?unknownPaint:index!==null?colors[index]:region.id===selected?"var(--primary)":"var(--accent)"}
     stroke={region.id===selected?"var(--foreground)":"var(--muted-foreground)"} strokeWidth={region.id===selected?3:1} vectorEffect="non-scaling-stroke"
     className="cursor-pointer" onClick={()=>onSelect(region.id)}>
     <title>{region.label}: {format(region.value)}</title>
    </path>;
   })}
  </svg>
  {scale&&<div className="space-y-2">
   <Typography as="p" variant="caption" tone="muted">{scale.basis} · Fixed bands</Typography>
   <ul aria-label="Geographic value bands" className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
    {labels.map((label,i)=><li key={i} className="inline-flex items-center gap-2">
      <svg aria-hidden="true" width="18" height="18" className="shrink-0"><rect x="1" y="1" width="16" height="16" fill={colors[i]} stroke="var(--muted-foreground)"/></svg>{label}
    </li>)}
    <li className="inline-flex items-center gap-2"><svg aria-hidden="true" width="18" height="18" className="shrink-0"><rect x="1" y="1" width="16" height="16" fill={unknownPaint} stroke="var(--muted-foreground)"/></svg>Not reported</li>
   </ul>
  </div>}
  <Typography as="p" variant="caption" tone="muted">{scale?"Color represents the disclosed value band; the outline identifies the selected region.":"Map highlights the selected region."} Exact values and selection are available below. Areas without supplied geometry remain in the table.</Typography>
  <p role="status" className="text-xs text-muted-foreground print:hidden">{selected?"Selected geography: "+(regions.find(r=>r.id===selected)?.label??"Unavailable in this view"):"All authorized geographies"}</p>
  <Table aria-label={title+" exact values"} scrollLabel={title+" scroll area"}>
   <TableHeader><TableRow><TableHead>Geography</TableHead><TableHead>{metricLabel}</TableHead>{scale&&<TableHead>Value band</TableHead>}<TableHead className="print:hidden">Scope</TableHead></TableRow></TableHeader>
   <TableBody>{regions.map(region=>{
    const index=band(region.value);
    return <TableRow key={region.id}>
     <TableRowHead>{region.label}{!region.path&&<span className="block text-xs font-normal text-muted-foreground">No supplied geometry</span>}</TableRowHead>
     <TableCell className="tabular-nums">{format(region.value)}</TableCell>
     {scale&&<TableCell>{index===null?"Unavailable":labels[index]}</TableCell>}
     <TableCell className="print:hidden"><Button type="button" size="sm" variant="outline" aria-pressed={selected===region.id} onClick={()=>onSelect(region.id)}>Select {region.label}</Button></TableCell>
    </TableRow>;
   })}</TableBody>
  </Table>
  <Typography as="p" variant="caption" tone="muted">{source}</Typography>
  {measureContext&&<ReportMeasureDisclosure context={measureContext}/>}
 </Stack>;
}
