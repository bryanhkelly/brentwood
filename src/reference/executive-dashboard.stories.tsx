import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { BarChart3, CalendarDays, GraduationCap, Home, Users, Settings, Bell } from "lucide-react";
import { ProductShell, WorkspaceShell, DashboardLayout, DashboardPanel, StatCard, ReportChart, Field, Select, Button, WorkspaceNotice, type ReportChartSpec } from "../index";

const periods = {
  quarter: {learners:12480,sites:86,completion:78,regions:[4800,3400,2600,1680],months:["Sep","Oct","Nov"],trend:[9800,11200,12480],outcomes:[780,160,60]},
  prior: {learners:10800,sites:72,completion:72,regions:[4200,2900,2300,1400],months:["Jun","Jul","Aug"],trend:[8900,9600,10800],outcomes:[720,210,70]}
};
type Period = keyof typeof periods;
function ExecutiveDashboard(){
  const [period,setPeriod]=useState<Period>("quarter");
  const [notice,setNotice]=useState(false);
  const d=periods[period];
  const trend:ReportChartSpec={kind:"trend",title:"Learner participation",description:"Active learners at each monthly snapshot.",valueLabel:"Learners",points:d.months.map((label,i)=>({id:label,label,value:d.trend[i]}))};
  const regions:ReportChartSpec={kind:"comparison",title:"Participation by region",description:"Distinct active learners by assigned region.",valueLabel:"Learners",points:["West","Central","South","East"].map((label,i)=>({id:label,label,value:d.regions[i]}))};
  const outcomes:ReportChartSpec={kind:"distribution",title:"Completion outcomes",description:"Illustrative cohort of 1,000 participants.",valueLabel:"Participants",population:"Participants in the selected reporting cohort",total:1000,points:["Completed","In progress","Not started"].map((label,i)=>({id:label,label,value:d.outcomes[i]}))};
  return <ProductShell groups={[
    {id:"main",label:"Workspace",items:[{id:"home",label:"Home",href:"#home",icon:<Home/>},{id:"report",label:"Reporting",href:"#report",icon:<BarChart3/>,current:true},{id:"people",label:"People",href:"#people",icon:<Users/>},{id:"programs",label:"Programs",href:"#programs",icon:<GraduationCap/>},{id:"calendar",label:"Calendar",href:"#calendar",icon:<CalendarDays/>}]},
    {id:"settings",label:"Administration",items:[{id:"settings",label:"Settings",href:"#settings",icon:<Settings/>}]}
  ]} context={<div><p className="text-xs font-semibold">National workspace</p><p className="text-xs text-muted-foreground">Executive reporting</p></div>}
    actions={<Button size="icon" variant="ghost" aria-label="Reporting notifications" onClick={()=>setNotice(!notice)}><Bell aria-hidden="true"/></Button>}>
    <WorkspaceShell eyebrow="Reporting" title="Community learning overview" subtitle="Illustrative performance indicators across participating locations." width="wide"
      actions={<Field label="Reporting period"><Select value={period} onChange={e=>setPeriod(e.target.value as Period)}><option value="quarter">Sep–Nov 2026</option><option value="prior">Jun–Aug 2026</option></Select></Field>}>
      {notice&&<WorkspaceNotice onDismiss={()=>setNotice(false)}>No new reporting notifications.</WorkspaceNotice>}
      <DashboardLayout primary={<>
        <div className="grid gap-3 sm:grid-cols-3"><StatCard label="Active learners" value={d.learners.toLocaleString("en-US")} hint="Selected period"/><StatCard label="Participating sites" value={d.sites}/><StatCard label="Completion rate" value={d.completion+"%"} hint="Selected cohort"/></div>
        <ReportChart spec={trend} headingLevel="h2"/>
        <div className="grid min-w-0 gap-5 xl:grid-cols-2"><ReportChart spec={regions} headingLevel="h2"/><ReportChart spec={outcomes} headingLevel="h2"/></div>
      </>} footer={<DashboardPanel title="About this report"><p className="text-sm text-muted-foreground">All values are fictional and intended to demonstrate dashboard composition, not real impact.</p></DashboardPanel>}/>
    </WorkspaceShell>
  </ProductShell>;
}
const meta={title:"09 Reference experiences/Executive dashboard",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
export const Interactive:Story={render:()=> <ExecutiveDashboard/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getAllByText("12,480",{exact:true})[0]!).toBeVisible();
  await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Reporting period"}),"prior");
  await expect(canvas.getAllByText("10,800",{exact:true})[0]!).toBeVisible();
  await expect(canvas.getByRole("table",{name:"Learner participation exact values"})).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"Reporting notifications"}));
  await expect(canvas.getByText("No new reporting notifications.")).toBeVisible();
}};
