import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, Field, Inline, PageFrame, PageHeader, RecordFacts, ReportChart, Select, Stack, StatCard, Typography, WorkspacePanel, type ReportChartSpec, type ReportMeasureContext } from "../index";

const meta={title:"06 Page archetypes/Analytical report",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
const regions=[{id:"west",label:"West",current:120,prior:100},{id:"central",label:"Central",current:85,prior:75},{id:"east",label:"East",current:95,prior:90}];
function ReportExample(){
  const [period,setPeriod]=useState<"current"|"prior">("current");
  const [region,setRegion]=useState("all");
  const [investigation,setInvestigation]=useState<string|null>(null);
  const returnFocus=useRef<HTMLElement|null>(null);
  const changeScope=(id:string)=>{setRegion(id);setInvestigation(null);};
  const investigated=regions.find(r=>r.id===investigation);
  const selected=regions.find(item=>item.id===region);
  const visible=selected?[selected]:regions;
  const points=visible.map(item=>({id:item.id,label:item.label,value:item[period]}));
  const spec:ReportChartSpec={kind:"comparison",title:"Participation by region",description:"Distinct participants across all authorized example regions; focus highlights a region without removing its peers.",valueLabel:"Participants",points:regions.map(item=>({id:item.id,label:item.label,value:item[period]})),axisMax:150};
  const measureContext:ReportMeasureContext={id:"participants.distinct",definition:"Distinct participants in the selected reporting period",unit:"count",population:"Participants assigned to exactly one example region",aggregation:"Distinct count; regions disjoint in this example",scope:selected?.label??"All regions",period:period==="current"?"November 2026":"October 2026",timeBasis:"Monthly snapshot · Pacific time",asOf:period==="current"?"November 30, 2026":"October 31, 2026",source:"Fictional monthly reporting snapshots",verification:"Illustrative, not verified production evidence",missingValues:"Unavailable is not zero"};
  return <PageFrame width="wide" aria-labelledby="analysis-title">
    <PageHeader titleId="analysis-title" eyebrow="Example reporting" title="Participation report" subtitle="Explore supplied evidence by reporting period and region."/>
    <Stack gap="relaxed" className="mt-6">
      <Inline align="end" gap="standard">
        <Field label="Period"><Select value={period} onChange={event=>setPeriod(event.target.value as typeof period)}><option value="current">November 2026</option><option value="prior">October 2026</option></Select></Field>
        <Field label="Region"><Select value={region} onChange={event=>changeScope(event.target.value)}><option value="all">All regions</option>{regions.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</Select></Field>
        <Button variant="outline" disabled={region==="all"} onClick={()=>changeScope("all")}>Clear region</Button>
      </Inline>
      <StatCard label="Participants in selected scope" value={points.reduce((sum,point)=>sum+point.value,0)} hint="Illustrative reported values" measureContext={measureContext}/>
      <ReportChart headingLevel="h2" spec={spec} measureContext={{...measureContext,scope:"All example regions"}} interaction={{selectedId:region==="all"?null:region,onSelectionChange:id=>changeScope(id??"all"),onInvestigate:id=>{returnFocus.current=document.activeElement as HTMLElement;setRegion(id);setInvestigation(id);}}}/>
      {investigated&&<WorkspacePanel title={"Investigate "+investigated.label}>
        <Stack>
          <Typography as="p" variant="caption">Retained scope: {investigated.label} · {measureContext.period}</Typography>
          <RecordFacts columns={2} items={[{label:"Source record",value:"Illustrative monthly regional snapshot"},{label:"Participants",value:investigated[period]},{label:"Evidence as of",value:measureContext.asOf},{label:"Verification",value:measureContext.verification}]}/>
          <Button variant="outline" onClick={()=>{setInvestigation(null);returnFocus.current?.focus();}}>Return to analysis</Button>
        </Stack>
      </WorkspacePanel>}
      <WorkspacePanel title="Explore regional evidence">
        <Stack>
          {visible.map(item=><Inline key={item.id} justify="between"><Typography>{item.label}</Typography><Button variant="outline" onClick={()=>changeScope(item.id)} aria-label={"View region "+item.label}>View region</Button></Inline>)}
        </Stack>
      </WorkspacePanel>
      <WorkspacePanel title="Report definitions">
        <RecordFacts columns={1} items={[{label:"Measure",value:"Distinct participants in the selected period."},{label:"Scope",value:selected?.label??"All regions"},{label:"Source",value:"Fictional monthly reporting snapshots."}]}/>
      </WorkspacePanel>
    </Stack>
  </PageFrame>;
}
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
