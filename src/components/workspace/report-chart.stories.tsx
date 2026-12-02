import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within, waitFor } from "storybook/test";
import { ReportChart, type ReportChartSpec } from "../../index";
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
