import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { OverflowMenu } from "../ui/menu";
import { Button } from "../ui/button";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableRowHead } from "../ui/table";
import { PageFrame, PageHeader } from "./page-frame";
import { DashboardPanel } from "./dashboard-layout";
import { Drawer } from "./context-tray";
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
          <div className="flex min-w-0 items-center gap-2" style={{paddingInlineStart: depth * 16}}>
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
export function ReportWorkspace({ title, eyebrow = "Intelligence", scope, period, asOf, sections = [], activeSection, measures, visuals = [], filters, filterSummary, onReset, matrix, actions, footer, notice }: {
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
}) {
  const titleId = useId();
  const [focused, setFocused] = useState<string | null>(null);
  const [tableViews, setTableViews] = useState<readonly string[]>([]);
  const lastExpanded = useRef<string | null>(null);
  const visualHosts = useRef(new Map<string, HTMLDivElement>());
  const focusReturn = useRef<HTMLButtonElement>(null);
  const [evidence, setEvidence] = useState<string | null>(null);
  const [showEvidence, setShowEvidence] = useState(false);
  const formatting = useReportFormatting();
  const measure = measures.find(row => row.id === evidence);
  const visual = visuals.find(row => row.id === focused);
  useEffect(() => {
    if (visual) {
      focusReturn.current?.focus();
      return;
    }
    if (lastExpanded.current) {
      visualHosts.current.get(lastExpanded.current)?.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')?.focus();
      lastExpanded.current = null;
    }
  }, [visual?.id]);
  const expand = (id: string) => { lastExpanded.current = id; setFocused(id); };
  const toggleTable = (id: string) => setTableViews(old => old.includes(id) ? old.filter(value => value !== id) : [...old, id]);
  const visualMenu = (item: ReportWorkspaceVisual, expanded = false) => (
    <OverflowMenu label={"Actions for " + item.spec.title} appearance="ghost" items={[
      { id: "expand", label: expanded ? "Return to report" : "Expand visual" },
      { id: "table", label: tableViews.includes(item.id) ? "Show chart" : "Show as table" },
      ...(item.interaction?.selectedId ? [{ id: "clear", label: "Clear visual focus" }] : []),
    ]} onSelect={id => {
      if (id === "expand") { if (expanded) setFocused(null); else expand(item.id); }
      if (id === "table") toggleTable(item.id);
      if (id === "clear") item.interaction?.onSelectionChange(null);
    }}/>
  );
  const parsedAsOf = new Date(asOf);
  const dateLabel = Number.isNaN(parsedAsOf.getTime()) ? asOf : new Intl.DateTimeFormat(undefined,{dateStyle:"medium",timeZone:"UTC"}).format(parsedAsOf);
  const value = (row: ReportWorkspaceMeasure) => row.suppressed ? "Suppressed" : formatReportValue(row.value, row.context.unit, {...formatting,currency:row.context.currency});
  return <PageFrame width="dashboard" aria-labelledby={titleId}>
    <PageHeader titleId={titleId} eyebrow={eyebrow} title={title} subtitle={scope + " · " + period} actions={actions}/>
    <Stack gap="standard">
      {sections.length > 0 && <nav aria-label="Intelligence reports"><Inline>
        {sections.map(section => <Button key={section.id} size="tab" variant={activeSection === section.id ? "local-tab-selected" : "local-tab"} aria-current={activeSection === section.id ? "page" : undefined} onClick={()=>{setFocused(null);lastExpanded.current=null;setEvidence(null);section.onOpen();}}>{section.label}</Button>)}
      </Inline></nav>}
      <Surface tone="plain" padding="none" className="border-b border-border pb-3">
        <Stack gap="compact">
          <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
            {filters && <div className="min-w-0 max-w-full flex flex-wrap items-end gap-3 [&>*]:max-w-full [&>*]:min-w-0 [&>[data-field]]:w-56 [&>[data-field]]:max-w-full [&_.v7-field]:w-56 [&_.v7-field]:max-w-full [&_select]:min-w-0">{filters}</div>}
            {onReset && <Button size="sm" variant="ghost" onClick={onReset}>Reset filters</Button>}
            <div className="ms-auto flex flex-wrap items-center gap-3">
              <span className="text-xs text-muted-foreground">As of {dateLabel}</span>
              <Button size="sm" variant="ghost" aria-expanded={showEvidence} onClick={() => setShowEvidence(!showEvidence)}>{showEvidence ? "Hide evidence" : "View evidence"}</Button>
            </div>
          </div>
          {filterSummary && <p role="status" className="text-xs text-muted-foreground">{filterSummary}</p>}
        </Stack>
      </Surface>
      <Grid columns={4} gap="compact">
        {measures.map(row => <MetricCard key={row.id} emphasis="hero" asChild label={row.label} value={value(row)} comparison={row.suppressed?undefined:row.comparison} trend={row.suppressed?undefined:row.trend}>
          <button type="button" aria-haspopup="dialog" onClick={() => setEvidence(row.id)}/>
        </MetricCard>)}
      </Grid>
      {notice && <details className="text-xs text-muted-foreground"><summary className="cursor-pointer py-1 font-medium">About this data</summary><div className="mt-2">{notice}</div></details>}
      {visual ? <Stack gap="compact">
        <Inline justify="between"><span className="text-sm font-medium">Visual focus</span><Button ref={focusReturn} variant="outline" size="sm" onClick={() => setFocused(null)}>Return to report</Button></Inline>
        <ReportChart headingLevel="h2" spec={visual.spec} measureContext={visual.context} interaction={visual.interaction} visualization={tableViews.includes(visual.id)?"table":"chart"} exactValues="visible" headerAction={visualMenu(visual,true)}/>
      </Stack> : <>
        {visuals.length > 0 && <Grid columns={2} gap="compact">
          {visuals.map(item => <div key={item.id} ref={node => { if (node) visualHosts.current.set(item.id,node); else visualHosts.current.delete(item.id); }} className={item.span === "full" ? "min-w-0 col-span-full" : "min-w-0"}>
            <ReportChart headingLevel="h2" spec={item.spec} measureContext={item.context} interaction={item.interaction} visualization={tableViews.includes(item.id)?"table":"chart"} exactValues="disclosure" compact headerAction={visualMenu(item)}/>
          </div>)}
        </Grid>}
        {matrix}
      </>}
      {showEvidence && <DashboardPanel title="Measure evidence" headingLevel="h2">
        <Table aria-label="Measure evidence" scrollLabel="Measure evidence" density="compact">
          <TableHeader><TableRow><TableHead>Measure</TableHead><TableHead>Value</TableHead><TableHead>Source</TableHead><TableHead>Details</TableHead></TableRow></TableHeader>
          <TableBody>{measures.map(row => <TableRow key={row.id}><TableRowHead>{row.label}</TableRowHead><TableCell className="tabular-nums">{value(row)}</TableCell><TableCell>{row.context.source}</TableCell><TableCell><Button variant="ghost" size="sm" aria-label={"Inspect evidence for " + row.label} onClick={() => setEvidence(row.id)}>Inspect</Button></TableCell></TableRow>)}</TableBody>
        </Table>
      </DashboardPanel>}
      {footer}
    </Stack>
    <Drawer title={measure?.label ?? "Measure evidence"} open={!!measure} onClose={() => setEvidence(null)}>
      {measure && <Stack><MetricCard label={measure.label} value={value(measure)}/><ReportMeasureDetails context={measure.context}/>
        {measure.onOpen && !measure.suppressed && measure.value !== null && <Button onClick={measure.onOpen}>Open related records</Button>}
      </Stack>}
    </Drawer>
  </PageFrame>;
}
