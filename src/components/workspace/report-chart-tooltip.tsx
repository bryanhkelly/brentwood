import type {ReportChartSpec} from "./report-chart-data";
import type {ReportPlotServices} from "./report-chart-services";
/** Read-only supplementary pointer information. Exact values are always
 * available without hover, focus, touch or the SVG. Never an action surface. */
export function ReportChartTooltip({title,items,format,formatValue,context}:{context?:{scope:string;period:string};formatValue:ReportPlotServices["formatValue"];title:string;items:readonly {label:string;value:number|null;share?:number|null;format?:ReportChartSpec["format"]}[];format:ReportChartSpec["format"]}){
  if(!items.length)return null;
  return <div className="max-w-64 break-words border border-border bg-popover p-3 font-sans text-xs text-popover-foreground shadow-sm">
    <p className="font-semibold">{title}</p>
    {context&&<p className="mt-1 text-muted-foreground">{context.scope} · {context.period}</p>}
    <dl className="mt-2 space-y-2 border-t border-border pt-2">
      {items.map((item,i)=><div key={i} className="flex items-start justify-between gap-4">
        <dt>{item.label}</dt><dd className="shrink-0 font-semibold tabular-nums">{formatValue(item.value,item.format??format)}{item.share!==undefined&&<span className="block text-right font-normal text-muted-foreground">{item.share===null?"Share unavailable":formatValue(item.share,"percent")+" share"}</span>}</dd>
      </div>)}
    </dl>
  </div>;
}
