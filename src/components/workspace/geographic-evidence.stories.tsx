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
 const [scope,setScope]=useState("west");
 return <Stack className="max-w-2xl bg-background p-4 text-foreground">
  <ReportGeographyFilter value={scope} options={scopes} onChange={setScope} basis="Illustrative authorized geography only."/>
  <GeographicEvidence title="Opportunity by region" regions={regions} selected={selected} onSelect={setSelected}
   viewBox="0 0 200 100" source="Fictional schematic paths for visual review." metricLabel="Sites"/>
 </Stack>;
}

export const TableOwnsSelection:Story={render:()=> <Example/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvas.getByRole("button",{name:"Select West"})).toHaveAttribute("aria-pressed","true");
 await userEvent.click(canvas.getByRole("button",{name:"Select Central"}));
 await expect(canvas.getByRole("button",{name:"Select Central"})).toHaveAttribute("aria-pressed","true");
 await expect(canvas.getByRole("cell",{name:"Not reported"})).toBeVisible();
 await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Delivery geography"}),"east");
 await expect(canvas.getByRole("combobox",{name:"Delivery geography"})).toHaveValue("east");
}};
