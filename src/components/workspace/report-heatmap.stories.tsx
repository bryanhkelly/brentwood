import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import {ReportHeatmap,type ReportHeatmapSpec} from "./report-heatmap";
const spec:ReportHeatmapSpec={title:"Completion by market and period",description:"Illustrative completion rates among eligible participants.",rowLabel:"Market",columnLabel:"Reporting month",
 columns:[{id:"sep",label:"September"},{id:"oct",label:"October"},{id:"nov",label:"November"}],
 rows:[{id:"west",label:"West",values:[70,75,82]},{id:"central",label:"Central",values:[50,60,78]},{id:"east",label:"East",values:[null,0,25]}],
 colorScale:{kind:"sequential",format:"percent",breaks:[25,50,75,100],basis:"Completed divided by eligible participants"}};
const meta={title:"04 Composites/Reporting/Heatmap",component:ReportHeatmap,args:{spec}} satisfies Meta<typeof ReportHeatmap>;
export default meta;
type Story=StoryObj<typeof meta>;
function InteractiveMatrix(){
 const [selected,setSelected]=useState<{rowId:string;columnId:string}|null>(null);
 return <ReportHeatmap spec={spec} interaction={{selected,onSelectionChange:setSelected}}/>;
}
export const CompletionMatrix:Story={render:()=> <InteractiveMatrix/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement),table=within(canvas.getByRole("table",{name:"Completion by market and period exact values"}));
 await expect(table.getAllByRole("rowheader")).toHaveLength(3);
 await expect(table.getByRole("columnheader",{name:"November"})).toBeVisible();
 const east=within(table.getByRole("row",{name:/East/}));
 await expect(east.getByRole("button",{name:/Not reported — East · September/})).toBeVisible();
 await expect(east.getByRole("button",{name:/0% — East · October/})).toBeVisible();
 await expect(canvasElement.querySelectorAll('[data-heatmap-band="unavailable"]')).toHaveLength(1);
 await expect(canvasElement.querySelectorAll('[data-heatmap-band="0"]')).toHaveLength(1);
 const cell=table.getByRole("button",{name:/82% — West · November/});
 cell.focus();await userEvent.keyboard("{Enter}");
 await expect(cell).toHaveAttribute("aria-pressed","true");
 await expect(canvas.getByText("Focused cell: West · November")).toBeVisible();
 await userEvent.click(canvas.getByRole("button",{name:"Clear cell focus"}));
 await expect(cell).toHaveAttribute("aria-pressed","false");
}};
const gaps:ReportHeatmapSpec={...spec,title:"Completion gap by market",description:"Completion rate minus 60% benchmark",rows:spec.rows.map(row=>({...row,values:row.values.map(v=>v===null?null:v-60)})),colorScale:{kind:"diverging",format:"percentage-points",breaks:[20,100],basis:"Actual less benchmark"}};
export const DivergingMatrix:Story={args:{spec:gaps},play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 const table=within(canvas.getByRole("table",{name:"Completion gap by market exact values"}));
 await expect(table.getByText("−60 pp",{exact:true})).toBeVisible();
 await expect(table.getByText("0 pp",{exact:true})).toBeVisible();
 await expect(canvasElement.querySelector('[data-heatmap-band="2"]')).toBeInTheDocument();
 await expect(canvasElement.querySelector('[data-heatmap-band="4"]')).toBeInTheDocument();
}};
export const PrintMatrix:Story={args:{spec,presentation:"print",interaction:{selected:{rowId:"west",columnId:"nov"},onSelectionChange:()=>{}}},play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 const table=within(canvas.getByRole("table",{name:"Completion by market and period exact values"}));
 await expect(table.getByText("82%",{exact:true})).toBeVisible();
 await expect(table.queryByRole("button")).not.toBeInTheDocument();
}};
export const InvalidMatrix:Story={args:{spec:{...spec,rows:[{id:"invalid",label:"Invalid",values:[120]}]}},play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvas.getByText(/Invalid or unbounded heatmap data/)).toBeVisible();
 await expect(canvas.queryByRole("table")).not.toBeInTheDocument();
}};
