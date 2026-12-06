import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import { InstitutionalReport } from "./fixtures/institutional-reporting-example";

const meta={title: "07 Product pages/Intelligence/Institutional reporting", id: "07-reference-experiences-institutional-reporting",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
export const PartnershipsAndFunding:Story={render:()=> <InstitutionalReport kind="funding"/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvas.getByRole("main")).toHaveAccessibleName("National partnerships & funding");
 await expect(canvas.getAllByText("$250,000.00",{exact:true})[0]!).toBeVisible();
 await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Reporting scope"}),"Central");
 await expect(canvas.getAllByText("$75,000.00",{exact:true})[0]!).toBeVisible();
 const evidence=within(canvas.getByRole("table",{name:"Evidence records"}));
 await expect(evidence.queryByText("F-101")).not.toBeInTheDocument();
 await expect(canvas.getByRole("heading",{name:"Disbursed funding by region"})).toBeVisible();
 await expect(canvas.getByRole("heading",{name:"Allocated benefits by region"})).toBeVisible();
 await expect(canvas.getByRole("heading",{name:"Utilized benefits by region"})).toBeVisible();
 await expect(canvas.getByRole("heading",{name:"Partner commitments"})).toBeVisible();
 const delivery=within(canvas.getByRole("table",{name:"Partner delivery evidence"}));
 await expect(delivery.getByText("Example corporate sponsor")).toBeVisible();
 await expect(delivery.queryByText("Example foundation")).not.toBeInTheDocument();
 const disbursements=within(canvas.getByRole("table",{name:"Disbursed funding evidence"}));
 await userEvent.click(disbursements.getByRole("button",{name:"Inspect Disbursed funding Central"}));
 await expect(within(canvas.getByRole("dialog",{name:"Measure evidence"})).getByText("funding.disbursed.usd")).toBeVisible();
 await userEvent.keyboard("{Escape}");
 await userEvent.click(evidence.getByRole("button",{name:"Inspect F-102"}));
 const source=within(canvas.getByRole("dialog",{name:"Source record"}));
 await expect(source.getByText("Illustrative signed commitment F-102")).toBeVisible();
 await expect(source.getByText("funding.committed.usd")).toBeVisible();
 await userEvent.keyboard("{Escape}");
 await expect(evidence.getByRole("button",{name:"Inspect F-102"})).toHaveFocus();
 await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Reporting scope"}),"unavailable");
 await expect(canvas.getByRole("heading",{name:"Reporting scope unavailable"})).toBeVisible();
 await expect(canvas.queryByRole("table",{name:"Evidence records"})).not.toBeInTheDocument();
 await expect(canvas.queryByRole("heading",{name:"Disbursed funding by region"})).not.toBeInTheDocument();
 await userEvent.click(canvas.getByRole("button",{name:"Clear reporting scope"}));
 await expect(canvas.getByRole("table",{name:"Evidence records"})).toBeVisible();
}};
export const CommunityImpact:Story={render:()=> <InstitutionalReport kind="impact"/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvas.getByRole("main")).toHaveAccessibleName("Community impact report");
 await expect(canvas.getByText("250",{exact:true})).toBeVisible();
 await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Reporting period"}),"prior");
 await expect(canvas.getByText("170",{exact:true})).toBeVisible();
 const evidence=within(canvas.getByRole("table",{name:"Evidence records"}));
 await expect(evidence.queryByText("I-101")).not.toBeInTheDocument();
 await expect(evidence.getByText("I-091")).toBeVisible();
 await expect(canvas.getByRole("heading",{name:"Distinct learner reach by region"})).toBeVisible();
 await expect(canvas.getByRole("heading",{name:"Verified outcome records by region"})).toBeVisible();
 await expect(canvas.getByRole("heading",{name:"Feedback responses by region"})).toBeVisible();
 await expect(within(canvas.getByRole("table",{name:"Verified outcome records evidence"})).getAllByText("Unavailable").length).toBeGreaterThan(0);
 await expect(within(canvas.getByRole("table",{name:"Feedback responses evidence"})).getByText("0",{exact:true})).toBeVisible();
 // Assert canonical exact-value tables, which are visible by default, not merely companion evidence tables.
 for(const [title,west,central] of [["Distinct learner reach","145","Unavailable"],["Verified outcome records","60","Unavailable"],["Feedback responses","35","0"]] as const){
  const chartTitle=title+" by region";
  const exact=within(canvas.getByRole("table",{name:chartTitle+" exact values"}));
  await expect(within(exact.getByRole("row",{name:/West/})).getByText(west,{exact:true})).toBeVisible();
  await expect(within(exact.getByRole("row",{name:/Central/})).getByText(central,{exact:true})).toBeVisible();
 }
 const reach=within(canvas.getByRole("table",{name:"Distinct learner reach evidence"}));
 await expect(reach.getByText("Suppressed",{exact:true})).toBeVisible();
 await expect(reach.queryByRole("button",{name:"Inspect Distinct learner reach Central"})).not.toBeInTheDocument();
}};
export const FundingVisualReview:Story={render:()=> <InstitutionalReport kind="funding"/>};
export const ImpactVisualReview:Story={render:()=> <InstitutionalReport kind="impact"/>};
export const ImpactDocument:Story={render:()=> <InstitutionalReport kind="impact" document/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvas.getByRole("table",{name:"Completed engagements by region exact values"})).toBeVisible();
 await expect(canvas.getByRole("table",{name:"Evidence records"})).toBeVisible();
 await expect(canvasElement.querySelector("[data-report-chart-plot]")).toBeNull();
}};

export const FundingDocument:Story={render:()=> <InstitutionalReport kind="funding" document/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 for(const title of ["Committed funding","Disbursed funding","Allocated benefits","Utilized benefits"]){
  await expect(canvas.getByRole("table",{name:title+" by region exact values"})).toBeVisible();
 }
 await expect(canvasElement.querySelector("[data-report-chart-plot]")).toBeNull();
}};
