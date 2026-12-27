import {useState} from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import type {ReportChartSpec} from "./report-chart-data";
import {reportChartLayout,truncateReportLabel} from "./report-chart-geometry";
import {ReportChartTooltip} from "./report-chart-tooltip";
import type {ReportPlotServices} from "./report-chart-services";

const margin={top:8,right:12,bottom:8,left:0};

/** The ONLY Recharts runtime adapter. Domain data is already authorized and validated.
 * Plot geometry is not a feature option; exact values live in ReportChart's table.
 */
export default function ReportChartPlot({spec,focusedId,onSelect,prefix,services,tooltipContext}: {spec: ReportChartSpec;focusedId?:string;onSelect?:(id:string)=>void;prefix:string;services:ReportPlotServices;tooltipContext?:{scope:string;period:string}}){
  const {hasNonzeroReportChartValues,formatAxis,formatValue,reportChartDomain,reportChartReferences,reportPartitionShare,reportSeriesSlot,reportWaterfallRows,isIntegerReportFormat,isSignedReportFormat,reportMilestoneStyle,reportReferenceStyle,reportSeriesColors,reportPlotStyle,ReportPatternDefinition,reportSeriesPaint}=services;
  // The font is a style with a unit, not fontSize/fontFamily attributes: Recharts wraps labels by measuring them
  // with this style only. Without it they are measured, and cached for the page, at whatever size its shared span
  // happens to have, and wrap differently between loads.
  const axis={fill:reportPlotStyle.axisInk,style:{fontSize:reportPlotStyle.axisFontSize,fontFamily:reportPlotStyle.axisFontFamily}};
  const axisGeometry={tick:axis,axisLine:false,tickLine:false,tickMargin:8};
  const grid={stroke:reportPlotStyle.gridStroke,strokeDasharray:"3 3"};
  const bar={maxBarSize:reportPlotStyle.barHeight,isAnimationActive:false} as const;
  const [width,setWidth]=useState(320);
  const layout=reportChartLayout(width);
  const labels=new Map((spec.kind==="stacked"?spec.rows:spec.points).map(p=>[p.id,p.label]));
  const normalized=spec.kind==="stacked"&&spec.normalization==="share";
  const plotFormat=normalized?"percent":spec.format;
  const numberAxis={...axisGeometry,allowDataOverflow:normalized||spec.axisDomain!==undefined||spec.axisMax!==undefined||spec.format==="percent"||isSignedReportFormat(spec.format),tickFormatter:(n:number)=>formatAxis(n,plotFormat),
    allowDecimals:!isIntegerReportFormat(plotFormat),tickCount:layout.tickCount};
  const domain=reportChartDomain(spec);
  const signed=isSignedReportFormat(spec.format);
  const showZero=signed||!hasNonzeroReportChartValues(spec);
  const references=reportChartReferences(spec);
  const columns=spec.kind==="comparison"&&spec.orientation==="vertical";
  const referenceLines=(axis:"x"|"y")=>references.map(r=><ReferenceLine key={r.id} {...(axis==="x"?{x:r.value}:{y:r.value})} stroke={reportReferenceStyle[r.kind].stroke} strokeDasharray={reportReferenceStyle[r.kind].dash} strokeWidth={1.5} ifOverflow="extendDomain"/>);
  const selectLabel=(event:{activeLabel?:unknown}|null|undefined)=>{const id=String(event?.activeLabel??"");if(labels.has(id))onSelect?.(id);};
  const focusOpacity=(id:string)=>!focusedId||id===focusedId?1:.28;
  const labelFor=(id:unknown)=>labels.get(String(id))??String(id??"");
  const categoryAxis={...axisGeometry,dataKey:"id",width:layout.categoryWidth,interval:0,
    tickFormatter:(id:unknown)=>truncateReportLabel(labelFor(id),layout.categoryLabelChars)};
  const resize=(nextWidth:number)=>setWidth(prior=>Math.round(nextWidth)===prior?prior:Math.round(nextWidth));
  const renderTooltip=({active,payload,label}:{active?:boolean;payload?:readonly {name?:unknown;value?:unknown}[];label?:unknown})=>{
    if(!active)return null;
    if(spec.kind==="stacked"&&normalized){
      const row=spec.rows.find(r=>r.id===String(label));
      if(!row)return null;
      return <ReportChartTooltip title={row.label} format={spec.format} formatValue={formatValue} context={tooltipContext} items={spec.series.map((s,i)=>({label:s.label,value:row.values[i]!,share:reportPartitionShare(row.values[i]!,row.total)}))}/>;
    }
    if(spec.kind==="trend"||spec.kind==="comparison"){
      const i=spec.points.findIndex(p=>p.id===String(label));
      if(i<0)return null;
      const point=spec.points[i]!;
      return <ReportChartTooltip title={point.label} context={tooltipContext} format={spec.format} formatValue={formatValue} items={[{label:spec.valueLabel,value:point.value},...(spec.comparisonSeries??[]).map(series=>({label:series.label,value:series.points[i]!.value}))]}/>;
    }
    if(spec.kind==="distribution"){
      const name=payload?.[0]?.name;
      const point=spec.points.find(p=>p.label===name);
      if(!point)return null;
      return <ReportChartTooltip title={point.label} context={tooltipContext} format={spec.format} formatValue={formatValue} items={[{label:spec.valueLabel,value:point.value,share:point.value===null?null:reportPartitionShare(point.value,spec.total)}]}/>;
    }
    if(!payload?.length)return null;
    const items=payload.map(entry=>({label:typeof entry.name==="string"?entry.name:spec.valueLabel,
      value:typeof entry.value==="number"&&Number.isFinite(entry.value)?entry.value:null}));
    return <ReportChartTooltip title={labelFor(label)||spec.title} context={tooltipContext} items={items} format={plotFormat} formatValue={formatValue}/>;
  };
  const container={width:"100%" as const,minWidth:0,onResize:resize};
  if(spec.kind==="scatter"){
    const points=spec.points.filter(p=>p.x!==null&&p.value!==null);
    return <div aria-hidden="true" className="w-full min-w-0" data-report-chart-plot="scatter">
      <ResponsiveContainer {...container} height={reportPlotStyle.trendHeight}>
        <ScatterChart accessibilityLayer={false} margin={margin}>
          <CartesianGrid {...grid}/>
          <XAxis type="number" dataKey="x" name={spec.xLabel} domain={[0,spec.xFormat==="percent"?100:spec.xMax??"auto"]} {...axisGeometry} tickFormatter={(n:number)=>formatAxis(n,spec.xFormat)} allowDecimals={!isIntegerReportFormat(spec.xFormat)} tickCount={layout.tickCount}/>
          <YAxis type="number" dataKey="value" name={spec.valueLabel} domain={domain} width={layout.numberWidth} {...numberAxis}/>
          <Tooltip cursor={{stroke:reportPlotStyle.gridStroke}} isAnimationActive={false} content={({active,payload})=>{
            const observation=payload?.[0]?.payload as {id?:string}|undefined;
            const point=spec.points.find(p=>p.id===observation?.id);
            return active&&point?<ReportChartTooltip title={point.label} format={spec.format} formatValue={formatValue} context={tooltipContext} items={[{label:spec.xLabel,value:point.x,format:spec.xFormat??"count"},{label:spec.valueLabel,value:point.value,format:spec.format}]}/>:null;
          }}/>
          <Scatter data={points} fill={reportSeriesColors[0]} isAnimationActive={false}>
            {points.map(p=><Cell key={p.id} fillOpacity={focusOpacity(p.id)} stroke={reportPlotStyle.separator} strokeWidth={1} onClick={()=>onSelect?.(p.id)}/>)}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>;
  }
  if(spec.kind==="waterfall"){
    const rows=reportWaterfallRows(spec)??[];
    return <div aria-hidden="true" className="w-full min-w-0" data-report-chart-plot="waterfall">
      <ResponsiveContainer {...container} height={reportPlotStyle.trendHeight}>
        <BarChart data={rows} accessibilityLayer={false} margin={margin} onClick={onSelect?selectLabel:undefined}>
          <CartesianGrid {...grid} vertical={false}/>
          <XAxis dataKey="id" {...axisGeometry} minTickGap={12} tickFormatter={(id:unknown)=>truncateReportLabel(labelFor(id),layout.trendLabelChars)}/>
          <YAxis type="number" domain={domain} width={layout.numberWidth} {...numberAxis}/>
          <Tooltip isAnimationActive={false} cursor={{fill:reportPlotStyle.hover}} content={({active,label})=>{
            const row=rows.find(p=>p.id===String(label));
            return active&&row?<ReportChartTooltip title={row.label} format="count" formatValue={formatValue} context={tooltipContext} items={[{label:row.total?"Total":"Change",value:row.value,format:row.total?"count":"signed-count"},{label:"Running total",value:row.balance}]}/>:null;
          }}/>
          <Bar dataKey="range" name={spec.valueLabel} maxBarSize={40} isAnimationActive={false}>
            {rows.map(p=><Cell key={p.id} fill={reportSeriesColors[p.total?0:p.value<0?2:1]} fillOpacity={focusOpacity(p.id)} stroke={reportPlotStyle.separator} strokeWidth={1}/>)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>;
  }
  if(spec.kind==="stacked"){
    const rows=spec.rows.map(row=>({id:row.id,...Object.fromEntries(row.values.map((v,i)=>["s"+i,normalized?reportPartitionShare(v,row.total):v]))}));
    return <div aria-hidden="true" className="w-full min-w-0" data-report-chart-plot="stacked">
      <ResponsiveContainer {...container} height={Math.max(reportPlotStyle.minimumHeight,rows.length*reportPlotStyle.rowHeight+48)}>
        <BarChart onClick={onSelect?selectLabel:undefined} data={rows} layout="vertical" accessibilityLayer={false} margin={margin}>
          <defs>{spec.series.map((s,i)=><ReportPatternDefinition key={s.id} prefix={prefix} index={reportSeriesSlot(spec,s.id,i)}/>)}</defs>
          <CartesianGrid {...grid} horizontal={false}/>
          <XAxis type="number" domain={domain} {...numberAxis}/>
          <YAxis type="category" {...categoryAxis}/>
          <Tooltip content={renderTooltip} filterNull={!normalized} cursor={{fill:reportPlotStyle.hover}} isAnimationActive={false}/>
          {spec.series.map((s,i)=><Bar key={s.id} dataKey={"s"+i} name={s.label} stackId="partition"
            fill={reportSeriesPaint(prefix,reportSeriesSlot(spec,s.id,i))} stroke={reportPlotStyle.separator} strokeWidth={1} {...bar}>{spec.rows.map(row=><Cell key={row.id} fillOpacity={focusOpacity(row.id)}/>)}</Bar>)}
        </BarChart>
      </ResponsiveContainer>
    </div>;
  }
  const points=spec.points.map(p=>({...p}));
  const alignedRows=spec.kind==="trend"||spec.kind==="comparison"?points.map((p,i)=>({...p,
    ...Object.fromEntries((spec.comparisonSeries??[]).map((series,j)=>["comparison"+j,series.points[i]!.value]))
  })):points;
  if(spec.kind==="distribution"){
    return <div aria-hidden="true" className="relative w-full min-w-0" data-report-chart-plot="distribution">
      <ResponsiveContainer {...container} height={reportPlotStyle.distributionHeight}>
        <PieChart accessibilityLayer={false}>
          <defs>{points.map((p,i)=><ReportPatternDefinition key={p.id} prefix={prefix} index={reportSeriesSlot(spec,p.id,i)}/>)}</defs>
          <Pie rootTabIndex={-1} data={points} dataKey="value" nameKey="label" innerRadius="54%" outerRadius="83%" isAnimationActive={false}>
            {points.map((p,i)=><Cell key={p.id} fill={reportSeriesPaint(prefix,reportSeriesSlot(spec,p.id,i))} stroke={reportPlotStyle.separator} strokeWidth={2} fillOpacity={focusOpacity(p.id)} onClick={()=>onSelect?.(p.id)}/>)}
          </Pie>
          <Tooltip content={renderTooltip} cursor={false} isAnimationActive={false}/>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-foreground">
        <span className="font-sans text-2xl font-semibold tabular-nums">{formatAxis(spec.total,spec.format)}</span>
        <span className="text-xs text-muted-foreground">Total</span>
      </div>
    </div>;
  }
  return <div aria-hidden="true" className="w-full min-w-0" data-report-chart-plot={spec.kind}>
    <ResponsiveContainer {...container} height={spec.kind==="trend"||columns?reportPlotStyle.trendHeight:Math.max(reportPlotStyle.minimumHeight,points.length*(spec.kind==="comparison"&&spec.comparisonSeries?.length?Math.max(reportPlotStyle.rowHeight,(spec.comparisonSeries.length+1)*16):reportPlotStyle.rowHeight)+48)}>
      {spec.kind!=="trend"
        ? <BarChart onClick={onSelect?selectLabel:undefined} data={alignedRows} layout={columns?"horizontal":"vertical"} accessibilityLayer={false} margin={margin}>
            <CartesianGrid {...grid} horizontal={columns} vertical={!columns}/>
            {columns?<><XAxis dataKey="id" {...axisGeometry} minTickGap={12} tickFormatter={(id:unknown)=>truncateReportLabel(labelFor(id),layout.trendLabelChars)}/>
              <YAxis type="number" domain={domain} width={layout.numberWidth} {...numberAxis}/></>:<>
              <XAxis type="number" domain={domain} {...numberAxis}/>
              <YAxis type="category" {...categoryAxis}/></>}
            <Tooltip content={renderTooltip} cursor={{fill:reportPlotStyle.hover}} isAnimationActive={false}/>
            {showZero&&<ReferenceLine {...(columns?{y:0}:{x:0})} stroke={reportPlotStyle.axisInk}/>}
            {spec.kind==="comparison"&&!!spec.comparisonSeries?.length&&<defs>{spec.comparisonSeries.map((s,i)=><ReportPatternDefinition key={s.id} prefix={prefix} index={reportSeriesSlot(spec,s.id,i+1)}/>)}</defs>}
            <Bar dataKey="value" name={spec.valueLabel} fill={reportSeriesColors[0]} {...bar} maxBarSize={columns?40:bar.maxBarSize}>{points.map(p=><Cell key={p.id} fillOpacity={focusOpacity(p.id)}/>)}</Bar>
            {(spec.kind==="comparison"?spec.comparisonSeries??[]:[]).map((s,i)=><Bar key={s.id} dataKey={"comparison"+i} name={s.label} fill={reportSeriesPaint(prefix,reportSeriesSlot(spec,s.id,i+1))} stroke={reportPlotStyle.separator} strokeWidth={1} {...bar}>{points.map(p=><Cell key={p.id} fillOpacity={focusOpacity(p.id)}/>)}</Bar>)}
            {referenceLines(columns?"y":"x")}
          </BarChart>
        : <LineChart onClick={onSelect?selectLabel:undefined} data={alignedRows} accessibilityLayer={false} margin={margin}>
            <CartesianGrid {...grid} vertical={false}/>
            <XAxis dataKey="id" {...axisGeometry} minTickGap={20} tickFormatter={(id:unknown)=>truncateReportLabel(labelFor(id),layout.trendLabelChars)}/>
            <YAxis domain={domain} width={layout.numberWidth} {...numberAxis}/>
            {showZero&&<ReferenceLine y={0} stroke={reportPlotStyle.axisInk}/>}
            <Tooltip content={renderTooltip} cursor={{stroke:reportPlotStyle.gridStroke}} isAnimationActive={false}/>
            <Line dataKey="value" name={spec.valueLabel} stroke={reportSeriesColors[0]} strokeWidth={reportPlotStyle.lineWidth}
              dot={{r:reportPlotStyle.pointRadius,fill:reportSeriesColors[0],stroke:reportPlotStyle.separator,strokeWidth:1}}
              activeDot={{r:4,fill:reportSeriesColors[0],stroke:reportPlotStyle.separator,strokeWidth:1}}
              connectNulls={false} isAnimationActive={false}/>
            {(spec.kind==="trend"?spec.comparisonSeries??[]:[]).map((series,i)=>
              <Line key={series.id} dataKey={"comparison"+i} name={series.label} stroke={reportSeriesColors[reportSeriesSlot(spec,series.id,i+1)]!}
                strokeWidth={reportPlotStyle.lineWidth} strokeDasharray={["6 3","2 3","8 3 2 3"][reportSeriesSlot(spec,series.id,i+1)-1]}
                dot={{r:reportPlotStyle.pointRadius,fill:reportSeriesColors[reportSeriesSlot(spec,series.id,i+1)]!,stroke:reportPlotStyle.separator,strokeWidth:1}}
                activeDot={{r:4,fill:reportSeriesColors[reportSeriesSlot(spec,series.id,i+1)]!,stroke:reportPlotStyle.separator,strokeWidth:1}}
                connectNulls={false} isAnimationActive={false}/>)}
            {referenceLines("y")}
            {focusedId&&<ReferenceLine x={focusedId} stroke={reportSeriesColors[0]} strokeWidth={2}/>}
            {(spec.milestones??[]).map((m,i)=><ReferenceLine key={m.id} x={m.pointId} stroke={reportMilestoneStyle.stroke} strokeDasharray={reportMilestoneStyle.dash} strokeWidth={1.5} label={{value:String(i+1),position:"insideTopLeft",fill:reportMilestoneStyle.stroke,fontSize:12}}/>)}
          </LineChart>}
    </ResponsiveContainer>
  </div>;
}
