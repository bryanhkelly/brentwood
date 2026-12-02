import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import {Button,GeographicEvidence,PageFrame,PageHeader,RecordFacts,ReportGeographyFilter,Stack,WorkspacePanel,type GeographicRegion,type ReportMeasureContext} from "../index";
const meta={title:"07 Reference experiences/Geographic reporting",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
// Fictional, non-geographic schematic paths. Production supplies vetted projected geometry.
const regions:GeographicRegion[]=[
 {id:"north",label:"North example market",value:42,path:"M10 10 L180 10 L170 110 L10 100 Z"},
 {id:"south",label:"South example market",value:0,path:"M10 110 L170 120 L180 210 L10 210 Z"},
 {id:"east",label:"East example market",value:18,path:"M190 10 L320 20 L320 210 L190 210 L180 110 Z"},
 {id:"unknown",label:"Market not resolved",value:null}
];
function Example(){
 const [scope,setScope]=useState("");
 const selected=regions.find(region=>region.id===scope);
 const measureContext:ReportMeasureContext={id:"sites.reporting",definition:"Reporting sites by assigned delivery market",unit:"count",population:"Example sites with reported market assignments",aggregation:"Distinct site count by market",scope:"All authorized example markets",period:"November 2026",timeBasis:"Current delivery geography; monthly snapshot, Pacific time",asOf:"November 30, 2026",source:"Fictional monthly site snapshot",verification:"Schematic only; not production evidence",missingValues:"Unresolved or unreported markets are not measured zero"};
 return <PageFrame width="wide" aria-labelledby="geo-title">
  <PageHeader titleId="geo-title" title="Geographic opportunity intelligence" eyebrow="Example national reporting" subtitle="Explore fictional market-level delivery evidence, not participant residence."/>
  <Stack gap="relaxed" className="mt-6">
   <div className="max-w-lg"><ReportGeographyFilter value={scope} onChange={setScope}
    options={regions.map(region=>({id:region.id,label:region.label,group:region.id==="unknown"?"Resolution":"Example markets"}))}
    basis="Current delivery geography · not a historical participant location."/></div>
   <WorkspacePanel title="Delivery evidence">
    <GeographicEvidence title="Market coverage" regions={regions} selected={scope} onSelect={setScope} viewBox="0 0 330 220" metricLabel="Reporting sites" measureContext={measureContext}
      source="Fictional schematic only; not actual geographic boundaries. Example reporting snapshot: November 2026."/>
   </WorkspacePanel>
   <WorkspacePanel title="Selected reporting scope" actions={<Button variant="outline" disabled={!scope} onClick={()=>setScope("")}>Clear geography</Button>}>
    <Stack>
     <RecordFacts items={[{label:"Scope",value:selected?.label??"All authorized geographies"},{label:"Reporting sites",value:selected?(selected.value??"Not reported"):"60 (reported only)"},{label:"Basis",value:"Current site delivery"},{label:"Source",value:"Fictional monthly snapshot"}]}/>
    </Stack>
   </WorkspacePanel>
  </Stack>
 </PageFrame>;
}
export const Interactive:Story={render:()=> <Example/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 const table=within(canvas.getByRole("table",{name:"Market coverage exact values"}));
 const selector=canvas.getByRole("combobox",{name:"Delivery geography"});
 await userEvent.click(table.getByRole("button",{name:"Select South example market"}));
 await expect(selector).toHaveValue("south");
 await expect(table.getByRole("button",{name:"Select South example market"})).toHaveAttribute("aria-pressed","true");
 await expect(within(canvas.getByRole("region",{name:"Selected reporting scope"})).getByText(/^0$/)).toBeVisible();
 await userEvent.selectOptions(selector,"unknown");
 await expect(table.getByRole("button",{name:"Select Market not resolved"})).toHaveAttribute("aria-pressed","true");
 await expect(within(canvas.getByRole("region",{name:"Selected reporting scope"})).getByText("Not reported")).toBeVisible();
 await userEvent.click(canvas.getByRole("button",{name:"Clear geography"}));
 await expect(selector).toHaveValue("");
}};
export const VisualReview:Story={render:()=> <Example/>};
