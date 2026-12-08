import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Grid, PageFrame, PageHeader, ReportChart, ProductShell } from "../index";
import { ReportExample } from "./fixtures/analytical-report-example";

const meta={title:"06 Page archetypes/Analytical report",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
export const Interactive:Story={render:()=> <ReportExample/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getByRole("main")).toHaveAccessibleName("Participation report");
  await expect(canvas.getByText("300",{exact:true})).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"View region West"}));
  await expect(canvas.getByRole("combobox",{name:"Region"})).toHaveValue("west");
  const table=within(canvas.getByRole("table",{name:"Participation by region exact values"}));
  await expect(table.getByRole("rowheader",{name:"West"})).toBeVisible();
  await expect(table.getByRole("rowheader",{name:"East"})).toBeVisible();
  await expect(table.getByRole("button",{name:"Focus West"})).toHaveAttribute("aria-pressed","true");
  const completionTable=within(canvas.getByRole("table",{name:"Completion rate by region exact values"}));
  await expect(completionTable.getByRole("button",{name:"Focus West"})).toHaveAttribute("aria-pressed","true");
  await userEvent.click(completionTable.getByRole("button",{name:"Focus Central"}));
  await expect(table.getByRole("button",{name:"Focus Central"})).toHaveAttribute("aria-pressed","true");
  await expect(canvas.getByRole("combobox",{name:"Region"})).toHaveValue("central");
  await userEvent.click(table.getByRole("button",{name:"Focus West"}));
  await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Comparison order"}),"ascending");
  await expect(table.getAllByRole("rowheader").map(cell=>cell.textContent)).toEqual(["Central","East","West"]);
  await expect(completionTable.getAllByRole("rowheader").map(cell=>cell.textContent)).toEqual(["East","West","Central"]);
  await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Period"}),"prior");
  await expect(table.getByRole("cell",{name:/^100$/})).toBeVisible();
  const investigate=table.getByRole("button",{name:"Investigate West"});
  await userEvent.click(investigate);
  await expect(canvas.getByText("Retained scope: West · October 2026")).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"Return to analysis"}));
  await expect(investigate).toHaveFocus();
  await expect(canvas.getByRole("combobox",{name:"Region"})).toHaveValue("west");
  await userEvent.click(canvas.getByRole("button",{name:"Clear region"}));
  await expect(table.getByRole("rowheader",{name:"East"})).toBeVisible();
  await expect(canvas.getByText("265",{exact:true})).toBeVisible();
}};
export const VisualReview:Story={render:()=> <ReportExample/>};

/** Comparable full trend panels reuse the same chart contract and explicit scale. */
const regionalTrends=[
 {id:"west",label:"West",values:[90,100,120]},
 {id:"central",label:"Central",values:[60,75,85]},
 {id:"east",label:"East",values:[null,90,95]},
];
export const ComparableRegionalTrends:Story={render:()=> <PageFrame width="wide" aria-labelledby="regional-trends-title">
  <PageHeader titleId="regional-trends-title" title="Comparable regional trends" subtitle="Illustrative monthly participation. All panels use the same definition, months and 0–150 scale."/>
  <Grid columns={3} gap="standard" className="mt-6">
    {regionalTrends.map(region=><ReportChart key={region.id} headingLevel="h2" exactValues="disclosure" spec={{kind:"trend",title:region.label+" participation",description:"Distinct active participants at month end.",valueLabel:"Participants",axisDomain:[0,150],points:region.values.map((value,i)=>({id:String(i),label:["September","October","November"][i]!,value}))}}/>)}
  </Grid>
</PageFrame>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getAllByText("Shared axis: 0 to 150.")).toHaveLength(3);
  await userEvent.click(canvas.getByText("View exact values for East participation"));
  const east=within(canvas.getByRole("table",{name:"East participation exact values"}));
  await expect(east.getByRole("cell",{name:"Unavailable"})).toBeVisible();
  await expect(east.getByRole("cell",{name:"95"})).toBeVisible();
}};


// Workspace composition uses caller-controlled categories, not a second reporting engine.
import { useState } from "react";
import { ReportWorkspace, ReportMatrix, type ReportMeasureContext } from "../index";
function ConnectedWorkspaceExample(){
 const [selected,setSelected]=useState<string|null>(null);
 const rows=[{id:"a",label:"Digital skills",value:24},{id:"b",label:"Financial wellness",value:16}];
 const context:ReportMeasureContext={id:"registrations",definitionVersion:"fixture-v1",definition:"Fictional registration records.",unit:"count",population:"Example programs",aggregation:"Count",scope:"Example institution",period:"Current snapshot",timeBasis:"Fixture",asOf:"2026-12-07",source:"Synthetic registrations",verification:"Illustrative only",missingValues:"Unavailable is not zero"};
 return <ReportWorkspace title="Institution intelligence" scope={context.scope} period={context.period} asOf={context.asOf}
  measures={[{id:"registrations",label:"Registrations",value:rows.filter(row=>!selected||row.id===selected).reduce((sum,row)=>sum+row.value,0),context}]}
  onReset={()=>setSelected(null)} filterSummary={rows.find(row=>row.id===selected)?.label??"All programs"}
  visuals={[{id:"programs",spec:{kind:"comparison",title:"Registrations by program",description:"Select a program.",valueLabel:"Registrations",points:rows},context,interaction:{selectedId:selected,onSelectionChange:setSelected}}]}
  matrix={<ReportMatrix title="Program performance" columns={[{id:"count",label:"Registrations",format:"count"}]} rows={rows.map(row=>({id:row.id,label:row.label,values:{count:row.value}}))} selectedId={selected} onSelectionChange={setSelected}/>}/>;
}
export const ConnectedWorkspace:Story={render:()=> <ProductShell groups={[]} navigationMode="none"><ConnectedWorkspaceExample/></ProductShell>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 const matrix=within(canvas.getByRole("table",{name:"Program performance"}));
 await userEvent.click(matrix.getByRole("button",{name:"Registrations",exact:true}));
 await expect(matrix.getAllByRole("rowheader").map(cell=>cell.textContent)).toEqual(["Financial wellness","Digital skills"]);
 await userEvent.click(matrix.getByRole("button",{name:"Registrations",exact:true}));
 await expect(matrix.getAllByRole("rowheader").map(cell=>cell.textContent)).toEqual(["Digital skills","Financial wellness"]);
 await userEvent.click(canvas.getByRole("button",{name:"Digital skills",exact:true}));
 await expect(canvas.getByRole("button",{name:"Digital skills",exact:true})).toHaveAttribute("aria-pressed","true");
 await userEvent.click(canvas.getByRole("button",{name:/Registrations 24/}));
 const explorer=within(canvas.getByRole("complementary",{name:"Analytical explorer"}));
 await expect(explorer.getByText("Fictional registration records.",{exact:true})).toBeVisible();
 await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
 await userEvent.click(explorer.getByRole("button",{name:"Collapse analytical explorer"}));
 await expect(canvas.getByRole("button",{name:"Filters & details"})).toBeVisible();
 const menu=canvas.getByRole("button",{name:"Actions for Registrations by program"});
 await userEvent.click(menu);
 await userEvent.click(canvas.getByRole("menuitem",{name:"Show as table"}));
 await expect(canvas.getByRole("table",{name:"Registrations by program exact values"})).toBeVisible();
 await userEvent.click(menu);
 await userEvent.click(canvas.getByRole("menuitem",{name:"Expand visual"}));
 await expect(canvas.getByRole("button",{name:"Return to report"})).toBeVisible();
 await userEvent.click(canvas.getByRole("button",{name:"Return to report"}));
 await expect(canvas.getByRole("button",{name:"Actions for Registrations by program"})).toHaveFocus();
 await expect(canvas.getByRole("table",{name:"Registrations by program exact values"})).toBeVisible();
 await userEvent.click(canvas.getByRole("button",{name:"Filters & details"}));
 const reopenedExplorer=within(await canvas.findByRole("complementary",{name:"Analytical explorer"}));
 await userEvent.click(reopenedExplorer.getByRole("button",{name:"Filters",exact:true}));
 await userEvent.click(await reopenedExplorer.findByRole("button",{name:"Reset filters"}));
 await expect(canvas.getByRole("button",{name:"Digital skills",exact:true})).toHaveAttribute("aria-pressed","false");
}};

export const HierarchicalEvidence:Story={render:()=> <ReportMatrix title="Program decomposition"
 columns={[{id:"delta",label:"Rate change",format:"percentage-points",colorScale:{kind:"diverging",format:"percentage-points",breaks:[10,100],basis:"Current less prior"}}]}
 rows={[{id:"program",label:"Digital skills",values:{delta:5},children:[{id:"nov",label:"November",values:{delta:-15}},{id:"oct",label:"October",values:{delta:null}}]}]}
 total={{id:"total",label:"All programs",values:{delta:5}}}/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 const matrix=within(canvas.getByRole("table",{name:"Program decomposition"}));
 await expect(matrix.queryByRole("rowheader",{name:"November"})).not.toBeInTheDocument();
 await userEvent.click(matrix.getByRole("button",{name:"Expand Digital skills"}));
 await expect(matrix.getByRole("rowheader",{name:"November"})).toBeVisible();
 await expect(canvasElement.querySelector('[data-report-matrix-band="0"]')).toBeInTheDocument();
 await expect(matrix.getByText("Unavailable",{exact:true})).toBeVisible();
 await expect(canvasElement.querySelectorAll("[data-report-matrix-band]")).toHaveLength(2);
 await userEvent.click(matrix.getByRole("button",{name:"Collapse Digital skills"}));
 await expect(matrix.queryByRole("rowheader",{name:"November"})).not.toBeInTheDocument();
}};

export const SparseComparison:Story={render:()=> <ReportChart compact headingLevel="h2" exactValues="disclosure" spec={{kind:"comparison",title:"Current pilot participation",description:"Small fictional groups",valueLabel:"Registrations",points:[{id:"a",label:"Digital skills",value:4},{id:"b",label:"National Leadership Initiative",value:0},{id:"c",label:"Community learning",value:null}]}}/>,play:async({canvasElement})=>{
 const plot=canvasElement.querySelector('[data-report-chart-plot="compact-comparison"]');
 await expect(plot).toBeInTheDocument();
 await expect(within(plot as HTMLElement).getByText("National Leadership Initiative",{exact:true})).toBeVisible();
 await expect(within(plot as HTMLElement).getByText("0",{exact:true})).toBeVisible();
 await expect(within(plot as HTMLElement).getByText("Unavailable",{exact:true})).toBeVisible();
}};
