import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import {GeographicEvidence} from "./geographic-evidence";
import {ReportGeographyFilter} from "./report-geography-filter";
import {Stack} from "../ui/layout";

const meta={title:"03 Components/Geographic evidence"} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;

const regions=[
 {id:"west",label:"West",value:48,path:"M10 10 H90 V90 H10 Z"},
 {id:"central",label:"Central",value:32,path:"M100 10 H180 V90 H100 Z"},
 {id:"east",label:"East",value:null},
];
const scopes=[
 {id:"west",label:"West region",group:"Regions"},
 {id:"central",label:"Central region",group:"Regions"},
 {id:"east",label:"East region",group:"Regions"},
];

function Example(){
 const [selected,setSelected]=useState("west");
 return <Stack className="max-w-2xl bg-background p-4 text-foreground">
  <ReportGeographyFilter value={selected} options={scopes} onChange={setSelected} basis="Illustrative authorized geography only."/>
  <GeographicEvidence title="Opportunity by region" regions={regions} selected={selected} onSelect={setSelected}
   viewBox="0 0 200 100" source="Fictional schematic paths for visual review." metricLabel="Sites"/>
 </Stack>;
}

export const TableOwnsSelection:Story={render:()=> <Example/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvas.getByRole("button",{name:"Select West"})).toHaveAttribute("aria-pressed","true");
 await userEvent.click(canvas.getByRole("button",{name:"Select Central"}));
 await expect(canvas.getByRole("button",{name:"Select Central"})).toHaveAttribute("aria-pressed","true");
 await expect(canvas.getByRole("combobox",{name:"Delivery geography"})).toHaveValue("central");
 await expect(canvas.getByRole("cell",{name:"Not reported"})).toBeVisible();
 await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Delivery geography"}),"east");
 await expect(canvas.getByRole("combobox",{name:"Delivery geography"})).toHaveValue("east");
 await expect(canvas.getByRole("button",{name:"Select East"})).toHaveAttribute("aria-pressed","true");
}};

const coverage=[
 {id:"zero",label:"Measured zero",value:0,path:"M0 0H45V45H0Z"},
 {id:"mid",label:"Moderate coverage",value:50,path:"M50 0H95V45H50Z"},
 {id:"high",label:"High coverage",value:100,path:"M0 50H45V95H0Z"},
 {id:"missing",label:"Missing coverage",value:null,path:"M50 50H95V95H50Z"},
];
function ScaleExample({diverging=false,invalid=false}:{diverging?:boolean;invalid?:boolean}){
 const [selected,setSelected]=useState("");
 return <GeographicEvidence title="Coverage by region" selected={selected} onSelect={setSelected}
   regions={diverging?coverage.map(r=>({...r,value:r.value===null?null:r.value-50})):coverage}
   viewBox="0 0 100 100" source="Synthetic schematic, not geographic boundaries." metricLabel={diverging?"Gap":"Coverage"}
   colorScale={diverging?{kind:"diverging",breaks:[25,100],format:"percentage-points",basis:"Coverage less benchmark"}:
     {kind:"sequential",breaks:invalid?[25,20,75,100]:[25,50,75,100],format:"percent",basis:"Reporting sites divided by eligible sites"}}/>;
}
export const SequentialCoverage:Story={render:()=> <ScaleExample/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 const mark=(id:string)=>canvasElement.querySelector('[data-region-id="'+id+'"]')!;
 await expect(mark("zero")).toHaveAttribute("data-geographic-band","0");
 await expect(mark("mid")).toHaveAttribute("data-geographic-band","2");
 await expect(mark("high")).toHaveAttribute("data-geographic-band","4");
 await expect(mark("missing")).toHaveAttribute("data-geographic-band","unavailable");
 const color=mark("high").getAttribute("fill");
 await userEvent.click(canvas.getByRole("button",{name:"Select High coverage"}));
 await expect(mark("high")).toHaveAttribute("data-geographic-selected","true");
 await expect(mark("high")).toHaveAttribute("fill",color!);
 await expect(canvas.getByRole("list",{name:"Geographic value bands"})).toBeVisible();
 await expect(canvas.getByRole("cell",{name:"0%"})).toBeVisible();
}};
export const DivergingGap:Story={render:()=> <ScaleExample diverging/>,play:async({canvasElement})=>{
 const mark=(id:string)=>canvasElement.querySelector('[data-region-id="'+id+'"]')!;
 await expect(mark("zero")).toHaveAttribute("data-geographic-band","0");
 await expect(mark("mid")).toHaveAttribute("data-geographic-band","2");
 await expect(mark("high")).toHaveAttribute("data-geographic-band","4");
 await expect(within(canvasElement).getByRole("cell",{name:"−50 pp"})).toBeVisible();
}};
export const InvalidGeographicScale:Story={render:()=> <ScaleExample invalid/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvas.getByText(/Geographic color scale is invalid/)).toBeVisible();
 await expect(canvas.queryByRole("list",{name:"Geographic value bands"})).not.toBeInTheDocument();
 await expect(canvas.getByRole("table",{name:"Coverage by region exact values"})).toBeVisible();
}};
