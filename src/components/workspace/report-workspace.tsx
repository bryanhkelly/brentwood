import { useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, PanelRight, X } from "lucide-react";
import { SupplementalPanelContext } from "./supplemental-panel-context";
import { OverflowMenu } from "../ui/menu";
import { Button } from "../ui/button";
import { Grid, Inline, Stack } from "../ui/layout";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableRowHead } from "../ui/table";
import { PageFrame, PageHeader } from "./page-frame";
import { DashboardPanel } from "./dashboard-layout";
import { MetricCard, type MetricCardProps } from "./stat-card";
import { ReportChart, type ReportChartInteraction } from "./report-chart";
import type { ReportChartSpec } from "./report-chart-data";
import { ReportMeasureDetails, type ReportMeasureContext } from "./report-measure-context";
import { useReportFormatting } from "./report-format-context";
import { formatReportValue, isReportValue, type ReportValueFormat } from "./report-value-format";
import { validReportColorScale, reportColorBand, reportColorLabels, type ReportColorScale } from "./report-color-scale";
import { reportSequentialColors, reportDivergingColors } from "./report-chart-palette";

export type ReportWorkspaceMeasure = {
  id: string;
  label: string;
  value: number | null;
  context: ReportMeasureContext;
  suppressed?: boolean;
  comparison?: MetricCardProps["comparison"];
  trend?: MetricCardProps["trend"];
  onOpen?: () => void;
};
export type ReportWorkspaceVisual = {
  id: string;
  spec: ReportChartSpec;
  context?: ReportMeasureContext;
  interaction?: ReportChartInteraction;
  /** Owner-selected prominence, not a user-configurable dashboard layout. */
  span?: "full" | "half";
};
export type ReportWorkspaceSection = { id: string; label: string; onOpen: () => void };
export type ReportMatrixColumn = { id: string; label: string; format: ReportValueFormat; currency?: string; /** Explicit zero-based domain; omit for totals outside the domain. */ barMaximum?: number; /** Fixed owner-supplied analytical bands, never relative to visible rows. */ colorScale?: ReportColorScale };
export type ReportMatrixRow = {
  id: string;
  label: string;
  values: Readonly<Record<string, number | null>>;
  children?: readonly ReportMatrixRow[];
  onOpen?: () => void;
};

/** Read-only analytical matrix. Parents and totals are supplied by the owning query,
 * never inferred by adding rates or distinct counts. Null is not a measured zero. */
export function ReportMatrix({ title, columns, rows, total, selectedId, onSelectionChange }: {
  title: string;
  columns: readonly ReportMatrixColumn[];
  rows: readonly ReportMatrixRow[];
  total?: ReportMatrixRow;
  selectedId?: string | null;
  onSelectionChange?: (id: string | null) => void;
}) {
  const [expanded, setExpanded] = useState<readonly string[]>([]);
  const [sort, setSort] = useState<{id:string;direction:"ascending"|"descending"}|null>(null);
  const sortColumn = columns.find(col=>col.id===sort?.id);
  const ordered = (items:readonly ReportMatrixRow[]) => {
    if(!sort||!sortColumn)return items;
    const value=(row:ReportMatrixRow)=>{const v=row.values[sortColumn.id];return typeof v==="number"&&isReportValue(v,sortColumn.format)?v:null;};
    return [...items].sort((a,b)=>{
      const av=value(a),bv=value(b);
      if(av===null)return bv===null?0:1;
      if(bv===null)return -1;
      return sort.direction==="ascending"?av-bv:bv-av;
    });
  };
  const formatting = useReportFormatting();
  const descendants = (items: readonly ReportMatrixRow[]): ReportMatrixRow[] => items.flatMap(row => [row, ...descendants(row.children ?? [])]);
  const allRows = descendants(rows);
  const hasDetails = allRows.some(row => !!row.onOpen) || !!total?.onOpen;
  const scales = new Map(columns.flatMap(col => {
    const scale = col.colorScale;
    return scale && scale.format === col.format && scale.currency === col.currency && validReportColorScale(scale, allRows.map(row => row.values[col.id] ?? null)) ? [[col.id, scale] as const] : [];
  }));
  function renderRow(row: ReportMatrixRow, depth = 0): ReactNode {
    const open = expanded.includes(row.id);
    const group = !!row.children?.length;
    return <ReportMatrixBranch key={row.id}>
      <TableRow data-state={selectedId === row.id ? "selected" : undefined} className={row===total?"border-t-2 border-border font-semibold bg-muted/40":undefined}>
        <TableRowHead>
          <div className="flex min-w-0 items-center gap-[var(--space-compact)]" style={{paddingInlineStart: `calc(${depth} * var(--space-standard))`}}>
            {group && <Button size="sm" variant="ghost" aria-expanded={open} aria-label={(open ? "Collapse " : "Expand ") + row.label}
              onClick={() => setExpanded(old => open ? old.filter(id => id !== row.id) : [...old, row.id])}>{open ? "−" : "+"}</Button>}
            {onSelectionChange && !depth && row !== total ? <Button variant="ghost" size="sm" aria-pressed={selectedId === row.id}
              onClick={() => onSelectionChange(selectedId === row.id ? null : row.id)}>{row.label}</Button> : <span>{row.label}</span>}
          </div>
        </TableRowHead>
        {columns.map(col => {
          const value=row.values[col.id]??null;
          const maximum=col.barMaximum;
          const bar=row!==total&&typeof maximum==="number"&&Number.isFinite(maximum)&&maximum>0&&isReportValue(value,col.format)&&value>=0&&value<=maximum;
          const scale = scales.get(col.id);
          const band = row !== total && scale && value !== null && isReportValue(value,col.format) ? reportColorBand(scale,value) : null;
          const colors = scale?.kind === "diverging" ? reportDivergingColors : reportSequentialColors;
          return <TableCell key={col.id} className="text-end tabular-nums" data-report-matrix-band={band ?? undefined}>
            {band !== null && <span aria-hidden="true" className="me-2 inline-block size-3 border border-border align-middle" style={{background:colors[band]}}/>}
            {formatReportValue(value, col.format, {...formatting,currency:col.currency})}
            {band !== null && scale && <span className="sr-only"> · {reportColorLabels(scale,formatting)[band]}</span>}
            {bar&&<div aria-hidden="true" className="mt-1 h-1.5 min-w-16 bg-muted"><div className="h-full bg-[var(--report-series-1)]" style={{width:(value/maximum)*100+"%"}}/></div>}
          </TableCell>;
        })}
        {hasDetails && <TableCell>{row.onOpen && <Button size="sm" variant="ghost" aria-label={"Investigate " + row.label} onClick={row.onOpen}>Investigate</Button>}</TableCell>}
      </TableRow>
      {open && row.children && ordered(row.children).map(child => renderRow(child, depth + 1))}
    </ReportMatrixBranch>;
  }
  return <DashboardPanel title={title} headingLevel="h2">
    {scales.size > 0 && <Stack gap="compact" className="mb-3">
      {columns.filter(col=>scales.has(col.id)).map(col=>{
        const scale=scales.get(col.id)!;
        const colors=scale.kind==="diverging"?reportDivergingColors:reportSequentialColors;
        return <div key={col.id} className="text-xs">
          <p className="font-medium">{col.label} · {scale.basis}</p>
          <ul aria-label={col.label+" bands"} className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
            {reportColorLabels(scale,formatting).map((label,i)=><li key={label} className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="size-3 border border-border" style={{background:colors[i]}}/>{label}</li>)}
          </ul>
        </div>;
      })}
    </Stack>}
    <Table aria-label={title} scrollLabel={title + " scroll area"} density="compact" freezeRowHeader>
      <TableCaption>Values are supplied by the report. Unavailable is not zero.</TableCaption>
      <TableHeader><TableRow><TableHead>Group</TableHead>{columns.map(col => <TableHead key={col.id} className="text-end" aria-sort={sort?.id===col.id?sort.direction:undefined}><Button size="sm" variant="ghost" onClick={()=>setSort(old=>({id:col.id,direction:old?.id===col.id&&old.direction==="ascending"?"descending":"ascending"}))}>{col.label}{sort?.id===col.id&&<span aria-hidden="true">{sort.direction==="ascending"?"↑":"↓"}</span>}</Button></TableHead>)}{hasDetails && <TableHead>Details</TableHead>}</TableRow></TableHeader>
      <TableBody>{ordered(rows).map(row => renderRow(row))}{total && renderRow(total)}</TableBody>
    </Table>
  </DashboardPanel>;
}
function ReportMatrixBranch({ children }: { children: ReactNode }) { return <>{children}</>; }

/** Presentation-only analytical shell. The caller owns filtering, access, aggregation,
 * navigation and persistence. Focus and evidence disclosure are local presentation state. */
export function ReportWorkspace({ title, scope, period, asOf, sections = [], activeSection, measures, visuals = [], filters, filterSummary, onReset, matrix, actions, footer, notice, dataLabel, detail, highlights = [] }: {
  title: string;
  eyebrow?: string;
  scope: string;
  period: string;
  asOf: string;
  sections?: readonly ReportWorkspaceSection[];
  activeSection?: string;
  measures: readonly ReportWorkspaceMeasure[];
  visuals?: readonly ReportWorkspaceVisual[];
  filters?: ReactNode;
  filterSummary?: string;
  onReset?: () => void;
  matrix?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  notice?: ReactNode;
  /** Explicit provenance label from the report owner; never inferred by Brentwood. */
  dataLabel?: string;
  /** Caller-owned selected evidence, containing only already authorized information. */
  detail?: { id: string; title: string; content: ReactNode; onClear?: () => void; onOpenRecords?: () => void; activate?: boolean };
  /** Concise observations derived by the owning report, not inferred by the layout. */
  highlights?: readonly { id: string; label: string; detail: string }[];
}) {
  const titleId = useId();
  const [focused, setFocused] = useState<string | null>(null);
  const [tableViews, setTableViews] = useState<readonly string[]>([]);
  const lastExpanded = useRef<string | null>(null);
  const visualHosts = useRef(new Map<string, HTMLDivElement>());
  const focusReturn = useRef<HTMLButtonElement>(null);
  const [evidence, setEvidence] = useState<string | null>(null);
  const [visualEvidence, setVisualEvidence] = useState<string | null>(null);
  const [mode, setMode] = useState<"filters"|"details">(filters ? "filters" : "details");
  const dock = useContext(SupplementalPanelContext);
  const [panePreference, setPanePreference] = useState<boolean | null>(null);
  const occupied = dock?.occupied ?? false;
  const [previousOccupied, setPreviousOccupied] = useState(occupied);
  if (previousOccupied !== occupied) {
    setPreviousOccupied(occupied);
    if (occupied) setPanePreference(false);
  }
  const [desktop, setDesktop] = useState(false);
  const paneToggle = useRef<HTMLButtonElement>(null);
  const paneId = useId();
  const priorDetail = useRef<string | undefined>(undefined);
  const paneOpen = !dock?.occupied && (panePreference ?? desktop);
  const showPane = (next: "filters"|"details") => { dock?.request(); setMode(next); setPanePreference(true); };
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)");
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (detail && detail.activate !== false && detail.id !== priorDetail.current) {
      dock?.request(); setMode("details"); setPanePreference(true); setEvidence(null); setVisualEvidence(null);
    }
    priorDetail.current = detail?.id;
  }, [detail, dock]);
  const formatting = useReportFormatting();
  const measure = measures.find(row => row.id === evidence);
  const visual = visuals.find(row => row.id === focused);
  const inspectedVisual = visuals.find(row => row.id === visualEvidence);
  const inspectMeasure = (id: string) => { setEvidence(id); setVisualEvidence(null); showPane("details"); };
  const inspectVisual = (id: string) => { setVisualEvidence(id); setEvidence(null); showPane("details"); };
  const interactionFor = (item: ReportWorkspaceVisual): ReportChartInteraction | undefined => item.interaction && ({
    ...item.interaction,
    onSelectionChange: id => { item.interaction?.onSelectionChange(id); if (id !== null) inspectVisual(item.id); },
    onInvestigate: item.interaction.onInvestigate ? id => { setVisualEvidence(null); setEvidence(null); showPane("details"); item.interaction?.onInvestigate?.(id); } : undefined,
  });
  const visualId = visual?.id;
  useEffect(() => {
    if (visualId !== undefined) {
      // Remember the expanded visual so collapsing returns focus to its menu.
      lastExpanded.current = visualId;
      focusReturn.current?.focus();
      return;
    }
    if (lastExpanded.current) {
      visualHosts.current.get(lastExpanded.current)?.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')?.focus();
      lastExpanded.current = null;
    }
  }, [visualId]);
  const toggleTable = (id: string) => setTableViews(old => old.includes(id) ? old.filter(value => value !== id) : [...old, id]);
  const visualMenu = (item: ReportWorkspaceVisual, expanded = false) => (
    <OverflowMenu label={"Actions for " + item.spec.title} appearance="ghost" items={[
      { id: "expand", label: expanded ? "Return to report" : "Expand visual" },
      { id: "table", label: tableViews.includes(item.id) ? "Show chart" : "Show as table" },
      { id: "details", label: "Inspect visual" },
      ...(item.interaction?.selectedId ? [{ id: "clear", label: "Clear visual focus" }] : []),
    ]} onSelect={id => {
      if (id === "expand") { if (expanded) setFocused(null); else setFocused(item.id); }
      if (id === "table") toggleTable(item.id);
      if (id === "details") { if (expanded) setFocused(null); inspectVisual(item.id); }
      if (id === "clear") item.interaction?.onSelectionChange(null);
    }}/>
  );
  const parsedAsOf = new Date(asOf);
  const dateLabel = Number.isNaN(parsedAsOf.getTime()) ? asOf : new Intl.DateTimeFormat(formatting.locale,{dateStyle:"medium",timeZone:"UTC"}).format(parsedAsOf);
  const value = (row: ReportWorkspaceMeasure) => row.suppressed ? "Suppressed" : formatReportValue(row.value, row.context.unit, {...formatting,currency:row.context.currency});
  const clearDetails = () => { setEvidence(null); setVisualEvidence(null); detail?.onClear?.(); };
  const selectedPoint = inspectedVisual && inspectedVisual.spec.kind !== "stacked"
    ? inspectedVisual.spec.points.find(row => row.id === inspectedVisual.interaction?.selectedId)
    : undefined;
  const openSection = (section: ReportWorkspaceSection) => {
    setFocused(null); lastExpanded.current=null; setEvidence(null); setVisualEvidence(null); section.onOpen();
  };
  const explorer = <aside id={paneId} aria-label="Analytical explorer" className="flex min-h-0 min-w-0 flex-col bg-card xl:h-[calc(100dvh-var(--product-header-height))]">
          <div className="flex shrink-0 items-center justify-between border-b border-border p-[var(--space-standard)]">
            <h2 data-type="subheading" className="v7-type">Report explorer</h2>
            <Button size="icon" variant="ghost" aria-label="Collapse analytical explorer" onClick={()=>{setPanePreference(false);paneToggle.current?.focus();}}><X aria-hidden="true"/></Button>
          </div>
          <nav aria-label="Explorer modes" className="flex shrink-0 flex-wrap gap-1 border-b border-border px-3">
            {(["filters","details"] as const).map(item=><Button key={item} size="tab" variant={mode===item?"local-tab-selected":"local-tab"} aria-pressed={mode===item} onClick={()=>setMode(item)}>{item==="filters"?"Filters":"Details"}</Button>)}
          </nav>
          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-[var(--space-standard)]">
            {mode==="filters"&&<Stack gap="standard">
              <div><p data-type="body" data-weight="strong" className="v7-type">Report scope</p><p data-type="caption" data-tone="muted" className="v7-type mt-1 break-words">{scope}</p><p data-type="caption" data-tone="muted" className="v7-type">{period}</p></div>
              {filters?<div className="min-w-0 [&_.v7-inline]:flex-col [&_.v7-inline]:items-stretch [&_.v7-stack]:min-w-0 [&_select]:min-w-0">{filters}</div>:<p data-type="body" data-tone="muted" className="v7-type">This report uses its assigned scope. Select a visual or record to explore its evidence.</p>}
              {onReset&&<Button size="sm" variant="ghost" onClick={()=>{clearDetails();onReset();}}>Reset filters</Button>}
              <div className="border-t border-border pt-[var(--space-standard)]"><p data-type="body" data-weight="strong" className="v7-type">Active selection</p><p data-type="caption" data-tone="muted" className="v7-type mt-1 break-words">{filterSummary??"No additional selection"}</p></div>
            </Stack>}
            {mode==="details"&&<Stack gap="standard">
              {measure?<><MetricCard surface="plain" label={measure.label} value={value(measure)}/><ReportMeasureDetails context={measure.context} columns={1}/>{measure.onOpen&&!measure.suppressed&&measure.value!==null&&<Button onClick={measure.onOpen}>Open related records</Button>}</>
              :detail&&!inspectedVisual?<><h3 data-type="subheading" className="v7-type break-words">{detail.title}</h3>{detail.content}{detail.onOpenRecords&&<Button variant="outline" onClick={detail.onOpenRecords}>Open source records</Button>}</>
              :inspectedVisual?<><h3 data-type="subheading" className="v7-type">{inspectedVisual.spec.title}</h3>{selectedPoint&&<MetricCard surface="plain" label={selectedPoint.label} value={formatReportValue(selectedPoint.value,inspectedVisual.spec.format??"count",{...formatting,currency:inspectedVisual.spec.currency})}/>}<p data-type="body" data-tone="muted" className="v7-type">{inspectedVisual.spec.description}</p>{inspectedVisual.context&&<ReportMeasureDetails context={inspectedVisual.context} columns={1}/>}</>
              :<><p data-type="body" data-tone="muted" className="v7-type">Select a headline measure or visual to inspect its evidence.</p><div className="space-y-1">{measures.map(row=><Button key={row.id} variant="ghost" size="sm" className="w-full justify-start whitespace-normal text-start" aria-label={"Inspect evidence for "+row.label} onClick={()=>inspectMeasure(row.id)}>{row.label}</Button>)}</div></>}
              {(measure||detail||inspectedVisual)&&<Button size="sm" variant="ghost" onClick={clearDetails}>Clear details</Button>}
              {notice&&<details className="border-t border-border pt-[var(--space-standard)] text-xs text-muted-foreground"><summary className="cursor-pointer py-1 font-medium">About this data</summary><div className="mt-2">{notice}</div></details>}
            </Stack>}
          </div>
        </aside>;
  return <PageFrame width="dashboard" aria-labelledby={titleId}>
    <PageHeader titleId={titleId} title={title} subtitle={scope + " · " + period}/>
    <div className="min-w-0">
      {!visual && sections.length > 0 && <nav aria-label="Intelligence reports" className="mb-3 flex min-w-0 flex-wrap gap-x-2 gap-y-1 border-b border-border">
        {sections.map(section => <Button key={section.id} size="tab" variant={activeSection===section.id?"local-tab-selected":"local-tab"} aria-current={activeSection===section.id?"page":undefined} onClick={()=>openSection(section)}>{section.label}</Button>)}
      </nav>}
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border pb-2">
        <div className="min-w-0">
          <p data-type="caption" data-tone="muted" className="v7-type">{dataLabel ? dataLabel + " · " : ""}As of {dateLabel}</p>
          {filterSummary && <p role="status" className="mt-1 text-xs text-muted-foreground">{filterSummary}</p>}
        </div>
        {!visual && <Button ref={paneToggle} variant="ghost" size="sm" aria-expanded={paneOpen} aria-controls={paneOpen?paneId:undefined} onClick={()=>{if(paneOpen)setPanePreference(false);else{showPane(filters || onReset ? "filters" : "details");}}}><PanelRight aria-hidden="true"/>Filters &amp; details</Button>}
      </div>
      {paneOpen&&!visual&&(dock?dock.target&&createPortal(explorer,dock.target):explorer)}
      <div className="min-w-0">

        <div className="min-w-0">
          <Stack gap="standard">
            {!visual&&<Grid columns={4} gap="compact">
              {measures.map(row=><MetricCard key={row.id} emphasis={row.suppressed||row.value===null?"compact":"hero"} asChild label={row.label} value={value(row)} comparison={row.suppressed?undefined:row.comparison} trend={row.suppressed?undefined:row.trend}><button type="button" onClick={()=>inspectMeasure(row.id)}/></MetricCard>)}
            </Grid>}
            {!visual&&highlights.length>0&&<DashboardPanel title="Key observations" headingLevel="h2"><div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
              {highlights.map(item=><div key={item.id} className="min-w-0 border-s-2 border-primary ps-3"><p data-type="body" data-weight="strong" className="v7-type">{item.label}</p><p className="mt-1 text-xs text-muted-foreground">{item.detail}</p></div>)}
            </div></DashboardPanel>}
            {visual?<Stack gap="compact">
              <Inline><Button ref={focusReturn} variant="ghost" size="sm" onClick={()=>setFocused(null)}><ArrowLeft aria-hidden="true"/>Return to report</Button></Inline>
              <ReportChart headingLevel="h2" spec={visual.spec} measureContext={visual.context} interaction={interactionFor(visual)} visualization={tableViews.includes(visual.id)?"table":"chart"} exactValues="visible" headerAction={visualMenu(visual,true)}/>
            </Stack>:<>
              {visuals.length>0&&<div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-3">
                {visuals.map(item=><div key={item.id} ref={node=>{if(node)visualHosts.current.set(item.id,node);else visualHosts.current.delete(item.id);}} className={item.span==="full"?"min-w-0 col-span-full":"min-w-0"}><ReportChart headingLevel="h2" spec={item.spec} measureContext={item.context} interaction={interactionFor(item)} visualization={tableViews.includes(item.id)?"table":"chart"} exactValues="disclosure" compact headerAction={visualMenu(item)}/></div>)}
              </div>}
              {matrix}
              {footer}
              {actions && <div className="border-t border-border pt-[var(--space-standard)]"><Inline>{actions}</Inline></div>}
            </>}
          </Stack>
        </div>
      </div>
    </div>
  </PageFrame>;
}
