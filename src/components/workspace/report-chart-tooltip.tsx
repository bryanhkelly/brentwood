import type {ReportChartSpec} from "./report-chart-data";
import type {ReportPlotServices} from "./report-chart-services";
/** Read-only supplementary pointer information. Exact values are always
 * available without hover, focus, touch or the SVG. Never an action surface. */
export function ReportChartTooltip({title,items,format,formatValue,context}:{context?:{scope:string;period:string};formatValue:ReportPlotServices["formatValue"];title:string;items:readonly {label:string;value:number|null;share?:number|null;format?:ReportChartSpec["format"]}[];format:ReportChartSpec["format"]}){
  if(!items.length)return null;
  return <div data-type="caption" className="v7-type max-w-64 break-words border border-border bg-popover p-[var(--space-standard)] text-popover-foreground shadow-sm">
    <p data-type="caption" data-weight="strong" className="v7-type">{title}</p>
    {context&&<p className="mt-1 text-muted-foreground">{context.scope} · {context.period}</p>}
    <dl className="mt-[var(--space-compact)] space-y-[var(--space-compact)] border-t border-border pt-[var(--space-compact)]">
      {items.map((item,i)=><div key={i} className="flex items-start justify-between gap-[var(--space-standard)]">
        <dt data-type="caption" className="v7-type">{item.label}</dt><dd data-type="caption" data-weight="strong" className="v7-type shrink-0 tabular-nums">{formatValue(item.value,item.format??format)}{item.share!==undefined&&<span data-type="caption" data-tone="muted" className="v7-type block text-right">{item.share===null?"Share unavailable":formatValue(item.share,"percent")+" share"}</span>}</dd>
      </div>)}
    </dl>
  </div>;
}
