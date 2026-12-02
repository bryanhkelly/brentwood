import {Button} from "../ui/button";
import {Stack} from "../ui/layout";
import {Typography} from "../ui/typography";
import {ReportMeasureDisclosure,type ReportMeasureContext} from "./report-measure-context";
import {Table,TableBody,TableCell,TableHead,TableHeader,TableRow,TableRowHead} from "../ui/table";
export type GeographicRegion={id:string;label:string;value:number|null;path?:string};
/** Owner supplies projected SVG geometry, exact authorized values and scope.
 * The map is supplementary; native table actions provide equivalent selection. */
export function GeographicEvidence({title,regions,selected,onSelect,viewBox,source,metricLabel,formatValue=String,measureContext}:{
 title:string;regions:readonly GeographicRegion[];selected:string;onSelect:(id:string)=>void;
 viewBox:string;source:string;metricLabel:string;formatValue?:(value:number)=>string;measureContext?:ReportMeasureContext;
}){
 return <Stack gap="standard">
  <Typography as="h2" variant="section">{title}</Typography>
  <svg viewBox={viewBox} aria-hidden="true" className="block max-h-80 w-full border bg-card">
   {regions.filter(region=>region.path).map(region=><path key={region.id} d={region.path}
    fill={region.value===null?"var(--muted)":region.id===selected?"var(--primary)":"var(--accent)"}
    stroke={region.id===selected?"var(--foreground)":"var(--muted-foreground)"} strokeWidth={region.id===selected?2:1}>
    <title>{region.label}: {region.value===null?"Not reported":formatValue(region.value)}</title>
   </path>)}
  </svg>
  <Typography as="p" variant="caption" tone="muted">Map highlights the selected region. Exact values and selection are available below. Areas without supplied geometry remain in the table.</Typography>
  <Table aria-label={title+" exact values"} scrollLabel={title+" scroll area"}>
   <TableHeader><TableRow><TableHead>Geography</TableHead><TableHead>{metricLabel}</TableHead><TableHead>Scope</TableHead></TableRow></TableHeader>
   <TableBody>{regions.map(region=><TableRow key={region.id}>
    <TableRowHead>{region.label}</TableRowHead>
    <TableCell className="tabular-nums">{region.value===null?"Not reported":formatValue(region.value)}</TableCell>
    <TableCell><Button size="sm" variant="outline" aria-pressed={selected===region.id} onClick={()=>onSelect(region.id)}>Select {region.label}</Button></TableCell>
   </TableRow>)}</TableBody>
  </Table>
  <Typography as="p" variant="caption" tone="muted">{source}</Typography>
  {measureContext&&<ReportMeasureDisclosure context={measureContext}/>} 
 </Stack>;
}
