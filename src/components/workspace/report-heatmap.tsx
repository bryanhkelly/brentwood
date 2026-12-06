import {useReportFormatting} from "./report-format-context";
import {Button} from "../ui/button";
import {Table,TableBody,TableCell,TableHead,TableHeader,TableRow,TableRowHead} from "../ui/table";
import {DashboardPanel} from "./dashboard-layout";
import {WorkspaceNotice} from "./notice";
import {EmptyState} from "./empty-state";
import {formatReportValue} from "./report-value-format";
import {ReportMeasureDisclosure,ReportMeasureDetails,type ReportMeasureContext} from "./report-measure-context";
import {validReportColorScale,reportColorBand,reportColorLabels,type ReportColorScale} from "./report-color-scale";
import {reportSequentialColors,reportDivergingColors} from "./report-chart-palette";
type AxisItem={id:string;label:string};
export type ReportHeatmapSpec={
 title:string;description:string;rowLabel:string;columnLabel:string;
 columns:readonly AxisItem[];
 rows:readonly (AxisItem&{values:readonly (number|null)[]})[];
 colorScale:ReportColorScale;
};
type CellIdentity={rowId:string;columnId:string};
type HeatmapInteraction={selected:CellIdentity|null;onSelectionChange:(cell:CellIdentity|null)=>void};
function validAxis(items:readonly AxisItem[],max:number){
 return items.length<=max&&new Set(items.map(i=>i.id)).size===items.length&&items.every(i=>i.id.trim()&&i.label.trim());
}
const missingPaint="repeating-linear-gradient(135deg,var(--muted) 0px,var(--muted) 5px,var(--border) 5px,var(--border) 7px)";
/** Native exact-value matrix with fixed analytical bands, not a separate plot engine. */
export function ReportHeatmap({spec,measureContext,interaction,presentation="interactive",headingLevel="h3"}:{
 spec:ReportHeatmapSpec;measureContext?:ReportMeasureContext;interaction?:HeatmapInteraction;
 presentation?:"interactive"|"print";headingLevel?:"h2"|"h3"|"h4"|"h5"|"h6";
}){
 const {columns,rows,colorScale}=spec;
 const formatting=useReportFormatting(colorScale.currency??measureContext?.currency);
 const valid=!!spec.title.trim()&&!!spec.description.trim()&&!!spec.rowLabel.trim()&&!!spec.columnLabel.trim()&&
  validAxis(columns,12)&&validAxis(rows,30)&&rows.every(row=>row.values.length===columns.length)&&
  validReportColorScale(colorScale,rows.flatMap(row=>row.values),measureContext);
 const colors=colorScale.kind==="diverging"?reportDivergingColors:reportSequentialColors;
 const labels=valid?reportColorLabels(colorScale,formatting):[];
 const controls=presentation==="interactive"?interaction:undefined;
 const label=spec.title+" exact values";
 const focusedRow=rows.find(r=>r.id===controls?.selected?.rowId);
 const focusedColumn=columns.find(c=>c.id===controls?.selected?.columnId);
 return <DashboardPanel title={spec.title} description={spec.description} headingLevel={headingLevel}>
  <div className="min-w-0 space-y-4">
   {!valid?<WorkspaceNotice tone="attention">Invalid or unbounded heatmap data. Use the source report.</WorkspaceNotice>:!columns.length||!rows.length?<EmptyState title="No heatmap observations" description="No rows or columns were supplied."/>:<>
    <p className="text-xs text-muted-foreground">{colorScale.basis} · Fixed bands · Columns: {spec.columnLabel}</p>
    <ul aria-label="Heatmap value bands" className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
     {labels.map((label,i)=><li key={i} className="inline-flex items-center gap-2"><span aria-hidden="true" className="size-4 shrink-0 border border-border" style={{background:colors[i]}}/>{label}</li>)}
     <li className="inline-flex items-center gap-2"><span aria-hidden="true" className="size-4 shrink-0 border border-border" style={{background:missingPaint}}/>Not reported</li>
    </ul>
    {controls&&<div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
     <p role="status" className="text-xs text-muted-foreground">{controls.selected?(focusedRow&&focusedColumn?"Focused cell: "+focusedRow.label+" · "+focusedColumn.label:"Focused cell is unavailable in this view."):"No cell focused. Select an observation to explore its scope."}</p>
     {controls.selected&&<Button type="button" variant="outline" size="sm" onClick={()=>controls.onSelectionChange(null)}>Clear cell focus</Button>}
    </div>}
    <Table aria-label={label} scrollLabel={label+" scroll area"} freezeRowHeader density="compact" className="print:text-xs">
     <TableHeader><TableRow><TableHead>{spec.rowLabel}</TableHead>{columns.map(column=><TableHead key={column.id} className="min-w-20 text-center">{column.label}</TableHead>)}</TableRow></TableHeader>
     <TableBody>{rows.map(row=><TableRow key={row.id}>
      <TableRowHead className="min-w-24 break-words">{row.label}</TableRowHead>
      {columns.map((column,i)=>{
       const value=row.values[i]??null;
       const band=value===null?null:reportColorBand(colorScale,value);
       const text=value===null?"Not reported":formatReportValue(value,colorScale.format,formatting);
       const selected=controls?.selected?.rowId===row.id&&controls.selected.columnId===column.id;
       const mark=<span className="inline-block rounded-none bg-card px-1 py-0.5 text-foreground tabular-nums">{text}</span>;
       return <TableCell key={column.id} className="text-center" data-heatmap-band={band??"unavailable"}>
        {controls?<><button type="button" aria-pressed={selected} aria-label={text+" — "+row.label+" · "+column.label} className="block min-h-10 w-full min-w-20 border border-border px-1 py-1 focus-visible:outline-2 focus-visible:outline-ring print:hidden" style={{background:band===null?missingPaint:colors[band],boxShadow:selected?"inset 0 0 0 2px var(--foreground)":undefined}} onClick={()=>controls.onSelectionChange(selected?null:{rowId:row.id,columnId:column.id})}>{mark}</button><span className="hidden print:inline">{text}</span></>:<div className="min-h-10 border border-border px-1 py-2" style={{background:presentation==="print"?undefined:band===null?missingPaint:colors[band]}}>{mark}</div>}
        <span className="sr-only">{band===null?"Unavailable band":labels[band]}</span>
       </TableCell>;
      })}
     </TableRow>)}</TableBody>
    </Table>
    {measureContext&&(presentation==="print"?<ReportMeasureDetails context={measureContext}/>:<ReportMeasureDisclosure context={measureContext}/>)}
   </>}
  </div>
 </DashboardPanel>;
}
