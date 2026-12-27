import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, within, waitFor, userEvent } from "storybook/test";
import { BrentwoodProvider, ReportChart, type ReportChartSpec } from "../../index";
const base={title:"Participation",description:"Synthetic example.",valueLabel:"Learners"};
const comparison:ReportChartSpec={...base,kind:"comparison",points:[{id:"a",label:"North",value:40},{id:"b",label:"South",value:25}]};
const meta={id:"03-components-reporting-charts", title:"04 Composites/Reporting/Charts",component:ReportChart,args:{spec:comparison}} satisfies Meta<typeof ReportChart>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Comparison:Story={play:async({canvasElement})=>{const canvas=within(canvasElement);await expect(canvas.getByRole("table",{name:"Participation exact values"})).toBeVisible();await waitFor(()=>{const svg=canvasElement.querySelector("[data-report-chart-plot] .recharts-surface");if(!svg||svg.getBoundingClientRect().width<=0)throw Error("Plot not rendered");},{timeout:15000});}};
export const TrendWithMissingValue:Story={args:{spec:{...base,kind:"trend",points:[{id:"a",label:"January",value:20},{id:"b",label:"February",value:null},{id:"c",label:"March",value:40}]}},play:async({canvasElement})=>{await expect(within(canvasElement).getByText("Unavailable",{exact:true})).toBeVisible();}};
export const Distribution:Story={args:{spec:{...base,kind:"distribution",population:"Example cohort",total:65,points:comparison.points}}};
export const Stacked:Story={args:{spec:{...base,kind:"stacked",population:"Example cohort",series:[{id:"a",label:"Completed"},{id:"b",label:"In progress"}],rows:[{id:"n",label:"North",total:40,values:[30,10]},{id:"s",label:"South",total:25,values:[15,10]}]}}};
export const Funnel:Story={args:{spec:{...base,kind:"funnel",population:"Example cohort",nestedCohort:true,points:[{id:"a",label:"Registered",value:100},{id:"b",label:"Participated",value:80},{id:"c",label:"Completed",value:60}]}}};
export const InvalidPartition:Story={args:{spec:{...base,kind:"distribution",population:"Example cohort",total:100,points:comparison.points}},play:async({canvasElement})=>{await expect(within(canvasElement).getByText(/Invalid or unbounded chart data/)).toBeVisible();}};
export const Print:Story={args:{presentation:"print"}};

const comparativeTrend:ReportChartSpec={...base,kind:"trend",title:"Monthly participation comparison",valueLabel:"Current year",axisMax:100,
  points:[{id:"jan",label:"January",value:62},{id:"feb",label:"February",value:null},{id:"mar",label:"March",value:88},{id:"apr",label:"April",value:94}],
  comparisonSeries:[{id:"prior",label:"Prior year",points:[{id:"jan",label:"January",value:40},{id:"feb",label:"February",value:48},{id:"mar",label:"March",value:55},{id:"apr",label:"April",value:63}]}]};
export const ComparativeTrend:Story={args:{spec:comparativeTrend},play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  const table=within(canvas.getByRole("table",{name:"Monthly participation comparison exact values"}));
  await expect(table.getByRole("columnheader",{name:"Prior year"})).toBeVisible();
  await expect(table.getByText("Unavailable",{exact:true})).toBeVisible();
  await expect(table.getByText("63",{exact:true})).toBeVisible();
  await expect(canvas.getByRole("list",{name:"Trend series"})).toBeVisible();
  await waitFor(()=>{const lines=canvasElement.querySelectorAll(".recharts-line-curve");if(lines.length!==2)throw Error("Expected two rendered series");},{timeout:15000});
}};
export const ComparativeTrendPrint:Story={args:{spec:comparativeTrend,presentation:"print"},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByRole("columnheader",{name:"Prior year"})).toBeVisible();
}};
export const ComparativeTrendInvalid:Story={args:{spec:{...comparativeTrend,axisMax:50}},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByText(/Invalid or unbounded chart data/)).toBeVisible();
}};

const variance:ReportChartSpec={kind:"comparison",title:"Funding variance by region",description:"Illustrative actual funding less budget. Negative values are below budget.",valueLabel:"Variance",format:"signed-usd",points:[{id:"west",label:"West",value:12500},{id:"central",label:"Central",value:-8000},{id:"east",label:"East",value:0},{id:"south",label:"South",value:null}]};
export const SignedVariance:Story={args:{spec:variance},play:async({canvasElement})=>{
  const canvas=within(canvasElement);const table=within(canvas.getByRole("table",{name:"Funding variance by region exact values"}));
  await expect(table.getByText("−$8,000.00",{exact:true})).toBeVisible();
  await expect(table.getByText("$0.00",{exact:true})).toBeVisible();
  await expect(table.getByText("Unavailable",{exact:true})).toBeVisible();
  await waitFor(()=>{if(!canvasElement.querySelector(".recharts-reference-line-line"))throw Error("Missing zero baseline");},{timeout:15000});
}};
export const NegativeOnlyTrend:Story={args:{spec:{kind:"trend",title:"Completion rate change",description:"Illustrative percentage-point change against prior period.",valueLabel:"Change",format:"percentage-points",points:[{id:"a",label:"October",value:-5},{id:"b",label:"November",value:-2}]}},play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(within(canvas.getByRole("table",{name:"Completion rate change exact values"})).getByRole("cell",{name:/^−5 pp$/})).toBeVisible();
  await expect(canvas.queryByText("All reported values are zero")).not.toBeInTheDocument();
  await waitFor(()=>{if(!canvasElement.querySelector(".recharts-line-curve"))throw Error("Negative-only trend not rendered");},{timeout:15000});
}};
export const InvalidSignedPartition:Story={args:{spec:{kind:"distribution",title:"Invalid partition",description:"Signed values cannot represent part-to-whole composition.",valueLabel:"Variance",format:"signed-usd",total:100,population:"Example",points:[{id:"a",label:"North",value:120},{id:"b",label:"South",value:-20}]}},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByText(/Invalid or unbounded chart data/)).toBeVisible();
}};

const quarterlyCompletion:ReportChartSpec={kind:"comparison",orientation:"vertical",title:"Quarterly completion",description:"Illustrative completed share of each eligible cohort.",valueLabel:"Completion",format:"percent",
  points:[{id:"q1",label:"Q1",value:66},{id:"q2",label:"Q2",value:72},{id:"q3",label:"Q3",value:78},{id:"q4",label:"Q4",value:null}],
  references:[{id:"goal",label:"Annual target",value:85,kind:"target"},{id:"benchmark",label:"Network benchmark",value:70,kind:"benchmark"}]};
export const ColumnsWithReferences:Story={args:{spec:quarterlyCompletion},play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  const refs=within(canvas.getByRole("list",{name:"Chart references"}));
  await expect(refs.getByText("85%",{exact:true})).toBeVisible();
  await expect(refs.getByText("70%",{exact:true})).toBeVisible();
  await expect(within(canvas.getByRole("table",{name:"Quarterly completion exact values"})).getByText("Unavailable",{exact:true})).toBeVisible();
  await waitFor(()=>{
    const lines=[...canvasElement.querySelectorAll(".recharts-reference-line-line")];
    const grid=canvasElement.querySelector(".recharts-cartesian-grid-horizontal line");
    if(lines.length!==2||!grid||!canvasElement.querySelector(".recharts-bar-rectangle"))throw Error("Expected columns and both reference lines");
    const top=Number(grid.getAttribute("y")),height=Number(grid.getAttribute("height"));
    const actual=lines.map(line=>Number(line.getAttribute("y1"))).sort((a,b)=>a-b);
    if(height<=0||Math.abs(actual[0]!-(top+height*.15))>2||Math.abs(actual[1]!-(top+height*.30))>2)throw Error("Target or benchmark position differs from the 0–100 scale");
  },{timeout:15000});
}};
export const ReferencesInPrint:Story={args:{spec:quarterlyCompletion,presentation:"print"},play:async({canvasElement})=>{
  const canvas=within(canvasElement);await expect(within(canvas.getByRole("list",{name:"Chart references"})).getByText("85%",{exact:true})).toBeVisible();
  await expect(canvas.getByRole("table",{name:"Quarterly completion exact values"})).toBeVisible();
}};
export const InvalidReference:Story={args:{spec:{...quarterlyCompletion,references:[{id:"goal",label:"Invalid target",value:110,kind:"target"}]}},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByText(/Invalid or unbounded chart data/)).toBeVisible();
}};
export const TrendWithTarget:Story={args:{spec:{...comparativeTrend,references:[{id:"target",label:"Target",value:95,kind:"target"}]}},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByRole("list",{name:"Chart references"})).toBeVisible();
  await waitFor(()=>{if(!canvasElement.querySelector(".recharts-reference-line-line"))throw Error("Target line not rendered");},{timeout:15000});
}};

const grouped:ReportChartSpec={kind:"comparison",orientation:"vertical",title:"Completion by program",description:"Same completion definition and period for each cohort.",valueLabel:"Current cohort",format:"percent",
  points:[{id:"digital",label:"Digital skills",value:82},{id:"career",label:"Career skills",value:76},{id:"youth",label:"Youth",value:null}],
  comparisonSeries:[{id:"prior",label:"Previous cohort",points:[{id:"digital",label:"Digital skills",value:65},{id:"career",label:"Career skills",value:70},{id:"youth",label:"Youth",value:71}]}]};
export const GroupedComparison:Story={args:{spec:grouped},play:async({canvasElement})=>{
  const canvas=within(canvasElement);const table=within(canvas.getByRole("table",{name:"Completion by program exact values"}));
  await expect(table.getByRole("columnheader",{name:"Previous cohort"})).toBeVisible();
  await expect(table.getByText("Unavailable",{exact:true})).toBeVisible();
  await expect(table.getByText("71%",{exact:true})).toBeVisible();
  await waitFor(()=>{if(canvasElement.querySelectorAll(".recharts-bar").length!==2||!canvasElement.querySelector(".recharts-bar-rectangle"))throw Error("Expected two plotted groups");},{timeout:15000});
}};
export const HorizontalGroupedComparison:Story={args:{spec:{...grouped,orientation:"horizontal"}},play:async({canvasElement})=>{
  // Recharts measures labels for wrapping with their style prop only, so the font size must be there, with a unit.
  await waitFor(()=>{
    const label=[...canvasElement.querySelectorAll<SVGTextElement>("[data-report-chart-plot] text")].find(text=>text.textContent?.includes("Digital"));
    if(label?.style.fontSize!=="12px")throw Error("Category label is not measured at the axis size: "+(label?.style.fontSize||"no label or size"));
  },{timeout:15000});
}};
const normalized:ReportChartSpec={kind:"stacked",normalization:"share",title:"Completion mix by region",description:"Each region has a different eligible population.",valueLabel:"Learners",population:"Eligible example learners",
  series:[{id:"complete",label:"Completed"},{id:"progress",label:"In progress"},{id:"not-started",label:"Not started"}],
  rows:[{id:"west",label:"West",total:200,values:[150,30,20]},{id:"south",label:"South",total:100,values:[60,25,15]},{id:"east",label:"East",total:0,values:[0,0,0]}]};
export const NormalizedStacked:Story={args:{spec:normalized},play:async({canvasElement})=>{
  const canvas=within(canvasElement);const table=within(canvas.getByRole("table",{name:"Completion mix by region exact values"}));
  await expect(table.getByText("75% share",{exact:true})).toBeVisible();
  await expect(table.getByText("150",{exact:true})).toBeVisible();
  await expect(table.getAllByText("Share unavailable",{exact:true})).toHaveLength(3);
  await waitFor(()=>{
    const bars=canvasElement.querySelectorAll(".recharts-bar");
    const grid=canvasElement.querySelector(".recharts-cartesian-grid-vertical line");
    if(bars.length!==3||!grid)throw Error("Expected normalized partition");
    const marks=[...bars[0]!.querySelectorAll<SVGGraphicsElement>(".recharts-bar-rectangle path")].map(mark=>mark.getBBox().width).filter(width=>width>0);
    const width=Number(grid.getAttribute("width"));
    if(marks.length!==2||width<=0||Math.abs(marks[0]!-width*.75)>2||Math.abs(marks[1]!-width*.60)>2)throw Error("Normalized mark width does not match source shares");
  },{timeout:15000});
}};
export const NormalizedPrint:Story={args:{spec:normalized,presentation:"print"},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByText("75% share",{exact:true})).toBeVisible();
}};
export const InvalidNormalizedPartition:Story={args:{spec:{...normalized,rows:[{id:"a",label:"Invalid",total:100,values:[60,20,10]}]}},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByText(/Invalid or unbounded chart data/)).toBeVisible();
}};

const milestoneTrend:ReportChartSpec={kind:"trend",title:"Participation and program milestones",description:"Illustrative monthly active learners.",valueLabel:"Learners",points:[{id:"jul",label:"July",value:80},{id:"aug",label:"August",value:95},{id:"sep",label:"September",value:120},{id:"oct",label:"October",value:145}],
  milestones:[{id:"launch",pointId:"aug",label:"Pilot launched",detail:"Three sites opened registration."},{id:"expansion",pointId:"oct",label:"Second cohort opened"}]};
export const AnnotatedTrend:Story={args:{spec:milestoneTrend,observation:"Participation increased during the period; milestones show timing, not causation."},play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  const milestones=within(canvas.getByRole("list",{name:"Chart milestones"}));
  await expect(milestones.getByText("August · Pilot launched")).toBeVisible();
  await expect(milestones.getByText("October · Second cohort opened")).toBeVisible();
  await expect(canvas.getByText(/milestones show timing, not causation/)).toBeVisible();
  await waitFor(()=>{if(canvasElement.querySelectorAll(".recharts-reference-line-line").length!==2)throw Error("Expected two milestone lines");},{timeout:15000});
}};
export const AnnotatedPrint:Story={args:{spec:milestoneTrend,presentation:"print",observation:"Participation increased during the period."},play:async({canvasElement})=>{
  const canvas=within(canvasElement);await expect(canvas.getByRole("list",{name:"Chart milestones"})).toBeVisible();
  await expect(canvas.getByRole("table",{name:"Participation and program milestones exact values"})).toBeVisible();
}};
export const InvalidMilestone:Story={args:{spec:{...milestoneTrend,milestones:[{id:"launch",pointId:"missing",label:"Pilot launched"}]}},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByText(/Invalid or unbounded chart data/)).toBeVisible();
}};

const sharedSigned:ReportChartSpec={...variance,axisDomain:[-20000,20000]};
export const SharedSignedDomain:Story={args:{spec:sharedSigned},play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getByText("Shared axis: −$20,000.00 to $20,000.00.")).toBeVisible();
  await waitFor(()=>{
    const zero=canvasElement.querySelector(".recharts-reference-line-line");
    const grid=canvasElement.querySelector(".recharts-cartesian-grid-vertical line");
    const horizontal=canvasElement.querySelector(".recharts-cartesian-grid-horizontal line");
    const clip=canvasElement.querySelector("clipPath rect");
    if(!zero||!clip||(!grid&&!horizontal))throw Error("Plot geometry not ready");
    const x=Number(clip.getAttribute("x")),width=Number(clip.getAttribute("width"));
    if(width<=0||Math.abs(Number(zero.getAttribute("x1"))-(x+width/2))>2)throw Error("Zero is not centered in symmetric signed domain");
  },{timeout:15000});
}};
export const InvalidSharedSignedDomain:Story={args:{spec:{...variance,axisDomain:[-5000,20000]}},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByText(/Invalid or unbounded chart data/)).toBeVisible();
}};
export const MeasuredZeroTrend:Story={args:{spec:{...base,kind:"trend",points:[{id:"a",label:"January",value:0},{id:"b",label:"February",value:0}]}},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByText("All reported values are zero.")).toBeVisible();
  await waitFor(()=>{if(!canvasElement.querySelector(".recharts-line-curve"))throw Error("Measured zero trend not plotted");},{timeout:15000});
}};
export const ReservedSeriesIdentity:Story={args:{spec:{...comparativeTrend,seriesOrder:["primary","reserved","prior"]}},play:async({canvasElement})=>{
  await waitFor(()=>{
    const lines=canvasElement.querySelectorAll(".recharts-line-curve");
    if(lines.length!==2||lines[1]?.getAttribute("stroke")!=="var(--report-series-3)"||lines[1]?.getAttribute("stroke-dasharray")!=="2 3")throw Error("Filtered series lost its reserved visual slot");
  },{timeout:15000});
}};
export const InconsistentMeasureUnit:Story={args:{spec:variance,measureContext:{id:"count",definition:"Example count",unit:"count",population:"Example",aggregation:"Count",scope:"Example",period:"November",timeBasis:"Monthly",asOf:"November 30",source:"Synthetic",verification:"Illustrative",missingValues:"Unavailable is not zero"}},play:async({canvasElement})=>{
  const canvas=within(canvasElement);await expect(canvas.getByText(/Chart unit does not match measure context/)).toBeVisible();
  await expect(canvas.queryByRole("table")).not.toBeInTheDocument();
}};

export const ReservedGroupedIdentity:Story={args:{spec:{...grouped,seriesOrder:["primary","reserved","prior"]}},play:async({canvasElement})=>{
  await waitFor(()=>{
    const bars=canvasElement.querySelectorAll(".recharts-bar");
    const mark=bars[1]?.querySelector(".recharts-bar-rectangle path");
    if(!mark?.getAttribute("fill")?.includes("var(--report-series-3)"))throw Error("Grouped comparison changed its reserved paint slot");
  },{timeout:15000});
}};

function ControlledChartExample(){
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const [investigation,setInvestigation]=useState<string|null>(null);
  return <><ReportChart spec={grouped} interaction={{selectedId,onSelectionChange:setSelectedId,onInvestigate:setInvestigation,selectableIds:["digital","career"]}}/>
    <p role="status" aria-label="Investigation outcome">{investigation?"Investigating "+investigation:"No investigation"}</p></>;
}
export const ControlledCategoryFocus:Story={render:()=> <ControlledChartExample/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  const digital=canvas.getByRole("button",{name:"Focus Digital skills"});
  await expect(digital).toHaveAttribute("aria-pressed","false");
  await expect(canvas.queryByRole("button",{name:"Focus Youth"})).not.toBeInTheDocument();
  digital.focus();await userEvent.keyboard("{Enter}");
  await expect(digital).toHaveAttribute("aria-pressed","true");
  await expect(canvas.getByText("Focused category: Digital skills")).toBeVisible();
  await waitFor(()=>{
    const marks=canvasElement.querySelectorAll(".recharts-bar-rectangle path");
    if(![...marks].some(m=>m.getAttribute("fill-opacity")==="0.28"))throw Error("Unfocused categories should retain context with reduced emphasis");
  },{timeout:15000});
  await userEvent.click(canvas.getByRole("button",{name:"Investigate Digital skills"}));
  await expect(canvas.getByText("Investigating digital")).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"Clear focus"}));
  await expect(digital).toHaveAttribute("aria-pressed","false");
}};
export const FocusPrint:Story={args:{spec:grouped,presentation:"print",interaction:{selectedId:"digital",onSelectionChange:()=>{},onInvestigate:()=>{}}},play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getByRole("table",{name:"Completion by program exact values"})).toBeVisible();
  await expect(canvas.queryByRole("button",{name:"Focus Digital skills"})).not.toBeInTheDocument();
}};

const rankedComparison:ReportChartSpec={kind:"comparison",title:"Ranked site outcomes",description:"Rank among supplied illustrative sites.",valueLabel:"Learners",ranking:"descending",axisMax:150,
  points:[{id:"zero",label:"Measured zero",value:0},{id:"a",label:"North",value:100},{id:"missing",label:"Not reported",value:null},{id:"b",label:"South",value:100},{id:"c",label:"West",value:40}],
  comparisonSeries:[{id:"prior",label:"Prior period",points:[{id:"zero",label:"Measured zero",value:0},{id:"a",label:"North",value:80},{id:"missing",label:"Not reported",value:30},{id:"b",label:"South",value:90},{id:"c",label:"West",value:35}]}]};
export const RankedComparison:Story={args:{spec:rankedComparison},play:async({canvasElement})=>{
  const table=within(within(canvasElement).getByRole("table",{name:"Ranked site outcomes exact values"}));
  await expect(table.getByRole("columnheader",{name:"Learners"})).toHaveAttribute("aria-sort","descending");
  const names=table.getAllByRole("rowheader").map(cell=>cell.textContent);
  await expect(names).toEqual(["North","South","West","Measured zero","Not reported"]);
  const rows=table.getAllByRole("row").slice(1).map(row=>within(row).getAllByRole("cell").map(cell=>cell.textContent));
  await expect(rows).toEqual([["1","100","80"],["1","100","90"],["3","40","35"],["4","0","0"],["Unranked","Unavailable","30"]]);
}};
export const RankedAscendingPrint:Story={args:{spec:{...rankedComparison,ranking:"ascending"},presentation:"print"},play:async({canvasElement})=>{
  const table=within(within(canvasElement).getByRole("table",{name:"Ranked site outcomes exact values"}));
  await expect(table.getAllByRole("rowheader").map(cell=>cell.textContent)).toEqual(["Measured zero","West","North","South","Not reported"]);
}};

const scorecardSpec:ReportChartSpec={...rankedComparison,tableDetail:{bars:true,changeFrom:"prior",targetGap:true},references:[{id:"goal",label:"Target",kind:"target",value:90}]};
export const AnalyticalScorecard:Story={args:{spec:scorecardSpec,visualization:"table"},play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  const table=within(canvas.getByRole("table",{name:"Ranked site outcomes exact values"}));
  await expect(table.getByRole("columnheader",{name:"Change vs Prior period"})).toBeVisible();
  await expect(table.getByRole("columnheader",{name:"Gap vs Target"})).toBeVisible();
  const rows=table.getAllByRole("row").slice(1);
  await expect(within(rows[0]!).getAllByRole("cell").map(cell=>cell.textContent)).toEqual(["1","100","80","+20","+10"]);
  await expect(within(rows[4]!).getAllByRole("cell").map(cell=>cell.textContent)).toEqual(["Unranked","Unavailable","30","Unavailable","Unavailable"]);
  const mark=rows[0]!.querySelector<HTMLElement>("[data-report-data-mark]");
  await expect(parseFloat(mark!.style.width)).toBeCloseTo(100/150*100,3);
  await expect(rows[3]!.querySelector("[data-report-data-bar]")).toBeInTheDocument();
  await expect(rows[3]!.querySelector("[data-report-data-mark]")).not.toBeInTheDocument();
  await expect(rows[4]!.querySelector("[data-report-data-bar]")).not.toBeInTheDocument();
  await expect(canvasElement.querySelector("[data-report-chart-plot]")).not.toBeInTheDocument();
}};
export const SignedTableGeometry:Story={args:{spec:{...variance,axisDomain:[-20000,20000],tableDetail:{bars:true}},visualization:"table"},play:async({canvasElement})=>{
  const bars=canvasElement.querySelectorAll("[data-report-data-bar]");
  await expect(bars).toHaveLength(3);
  const negative=bars[1]!.querySelector<HTMLElement>("[data-report-data-mark]")!;
  await expect(negative.style.left).toBe("30%");
  await expect(negative.style.width).toBe("20%");
  await expect(bars[1]!.querySelector<HTMLElement>("[data-report-data-zero]")!.style.left).toBe("50%");
}};
export const InvalidTableScale:Story={args:{spec:{...comparison,tableDetail:{bars:true}}},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByText(/Invalid or unbounded chart data/)).toBeVisible();
}};

export const LocalizedCurrency:Story={
  args:{spec:{kind:"comparison",title:"Funding",description:"Synthetic example.",valueLabel:"Amount",format:"currency",currency:"EUR",points:[{id:"a",label:"North",value:1234.5},{id:"b",label:"South",value:2500}]}},
  render:(args)=><BrentwoodProvider locale="de-DE"><ReportChart {...args}/></BrentwoodProvider>,
  play:async({canvasElement})=>{
    const canvas=within(canvasElement);
    const table=within(canvas.getByRole("table",{name:"Funding exact values"}));
    await expect(table.getByRole("cell",{name:/1\.234,50\s*€/})).toBeVisible();
    await waitFor(()=>{const svg=canvasElement.querySelector("[data-report-chart-plot] .recharts-surface");if(!svg||svg.getBoundingClientRect().width<=0)throw Error("Plot not rendered");},{timeout:15000});
  }
};

export const ScatterComparison:Story={args:{spec:{kind:"scatter",title:"Cohort volume and completion",description:"Synthetic paired observations.",xLabel:"Registrations",xFormat:"count",xMax:100,valueLabel:"Completion rate",format:"percent",axisMax:100,points:[{id:"a",label:"April",x:35,value:72},{id:"b",label:"May",x:60,value:80},{id:"c",label:"June",x:45,value:null}]}},play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  const table=within(canvas.getByRole("table",{name:"Cohort volume and completion exact values"}));
  await expect(table.getByRole("columnheader",{name:"Registrations"})).toBeVisible();
  await expect(table.getByText("Unavailable",{exact:true})).toBeVisible();
  await waitFor(()=>{if(!canvasElement.querySelector('[data-report-chart-plot="scatter"] .recharts-surface'))throw Error("Scatter unavailable");},{timeout:15000});
}};
const waterfall:ReportChartSpec={kind:"waterfall",title:"Registration variance bridge",description:"Reconciled fictional counts.",valueLabel:"Registrations",points:[{id:"prior",label:"Prior",value:50},{id:"digital",label:"Digital skills",value:12},{id:"leadership",label:"Leadership",value:-5},{id:"current",label:"Current",value:57}]};
export const WaterfallComparison:Story={args:{spec:waterfall},play:async({canvasElement})=>{
  const table=within(within(canvasElement).getByRole("table",{name:"Registration variance bridge exact values"}));
  await expect(table.getByRole("columnheader",{name:"Running total"})).toBeVisible();
  await expect(table.getByText("−5",{exact:true})).toBeVisible();
  await waitFor(()=>{if(!canvasElement.querySelector('[data-report-chart-plot="waterfall"] .recharts-surface'))throw Error("Bridge unavailable");},{timeout:15000});
}};
export const InvalidWaterfall:Story={args:{spec:{...waterfall,points:[{id:"prior",label:"Prior",value:50},{id:"step",label:"Change",value:5},{id:"current",label:"Current",value:60}]}},play:async({canvasElement})=>{
  await expect(within(canvasElement).getByText(/Invalid or unbounded chart data/)).toBeVisible();
}};
