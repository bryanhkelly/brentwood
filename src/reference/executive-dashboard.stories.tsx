import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ProductIcon, ProductShell, PageFrame, PageHeader, Stack, Grid, DashboardPanel, MetricCard, ReportChart, Field, Select, Button, Notice, type ReportChartSpec, type ReportMeasureContext } from "../index";

const periods = {
  quarter: {learners:12480,sites:86,completion:78,regions:[4800,3400,2600,1680],months:["Sep","Oct","Nov"],trend:[9800,11200,12480],outcomes:[780,160,60]},
  prior: {learners:10800,sites:72,completion:72,regions:[4200,2900,2300,1400],months:["Jun","Jul","Aug"],trend:[8900,9600,10800],outcomes:[720,210,70]}
};
type Period = keyof typeof periods;
function ExecutiveDashboard(){
  const [period,setPeriod]=useState<Period>("quarter");
  const [notice,setNotice]=useState(false);
  const d=periods[period];
  const measureContext:ReportMeasureContext={id:"learners.active",definition:"Distinct active learners at the monthly snapshot",unit:"count",population:"Learners with an active participation record at snapshot date",aggregation:"Distinct count; assigned regions disjoint",scope:"National example scope",period:period==="quarter"?"Sep–Nov 2026":"Jun–Aug 2026",timeBasis:"Month-end snapshot · Pacific time",asOf:period==="quarter"?"November 30, 2026":"August 31, 2026",source:"Fictional monthly participation snapshot",verification:"Illustrative, not verified production evidence",missingValues:"Unavailable is not zero",comparison:"Comparable prior month-end snapshot"};
  const hasPrior=period==="quarter";
  const trend:ReportChartSpec={kind:"trend",title:"Learner participation",description:period==="quarter"?"Month-end snapshots aligned by position within each quarter.":"Active learners at each monthly snapshot.",valueLabel:period==="quarter"?"Sep–Nov 2026":"Learners",points:d.months.map((label,i)=>({id:label,label:period==="quarter"?label+" / "+periods.prior.months[i]:label,value:d.trend[i]})),comparisonSeries:period==="quarter"?[{id:"prior-quarter",label:"Jun–Aug 2026",points:d.months.map((label,i)=>({id:label,label:label+" / "+periods.prior.months[i],value:periods.prior.trend[i]}))}]:undefined};
  const regions:ReportChartSpec={kind:"comparison",orientation:"vertical",title:"Participation by region",description:"Distinct active learners by assigned region.",valueLabel:"Learners",points:["West","Central","South","East"].map((label,i)=>({id:label,label,value:d.regions[i]}))};
  const completionTrend:ReportChartSpec={kind:"comparison",orientation:"vertical",title:"Completion versus target",description:"Completion rate by reporting quarter; fictional cohort results.",valueLabel:"Completion rate",format:"percent",
    points:[{id:"prior",label:"Jun–Aug",value:periods.prior.completion},...(period==="quarter"?[{id:"current",label:"Sep–Nov",value:d.completion}]:[])],
    references:[{id:"target",label:"Completion target",kind:"target",value:85}]};
  const outcomes:ReportChartSpec={kind:"distribution",title:"Completion outcomes",description:"Illustrative cohort of 1,000 participants.",valueLabel:"Participants",population:"Participants in the selected reporting cohort",total:1000,points:["Completed","In progress","Not started"].map((label,i)=>({id:label,label,value:d.outcomes[i]}))};
  return <ProductShell groups={[
    {id:"main",label:"Workspace",items:[{id:"home",label:"Home",href:"#home",icon:<ProductIcon name="home"/>},{id:"report",label:"Reporting",href:"#report",icon:<ProductIcon name="reporting"/>,current:true},{id:"people",label:"People",href:"#people",icon:<ProductIcon name="people"/>},{id:"programs",label:"Programs",href:"#programs",icon:<ProductIcon name="program"/>},{id:"calendar",label:"Calendar",href:"#calendar",icon:<ProductIcon name="calendar"/>}]},
    {id:"settings",label:"Administration",items:[{id:"settings",label:"Settings",href:"#settings",icon:<ProductIcon name="settings"/>}]}
  ]} context={<div><p className="text-xs font-semibold">National workspace</p><p className="text-xs text-muted-foreground">Executive reporting</p></div>}
    actions={<Button size="icon" variant="ghost" aria-label="Reporting notifications" onClick={()=>setNotice(!notice)}><ProductIcon name="notifications"/></Button>}>
    <PageFrame width="wide" aria-labelledby="report-title">
      <PageHeader titleId="report-title" eyebrow="National executive dashboard" title="Community learning overview" subtitle="Illustrative performance indicators across participating locations."
      actions={<Field label="Reporting period"><Select value={period} onChange={e=>setPeriod(e.target.value as Period)}><option value="quarter">Sep–Nov 2026</option><option value="prior">Jun–Aug 2026</option></Select></Field>}/>
      <Stack gap="relaxed">
      {notice&&<Notice onDismiss={()=>setNotice(false)}>No new reporting notifications.</Notice>}
      
        <Grid columns={3} gap="standard">
          <MetricCard surface="plain" emphasis="hero" label="Active learners" value={d.learners.toLocaleString("en-US")} trend={{label:"Monthly participation",points:d.months.map((label,i)=>({label,value:d.trend[i]!}))}} hint="Selected period" measureContext={measureContext} comparison={hasPrior?{current:d.learners,prior:periods.prior.learners,basis:"prior quarter",tone:"success"}:undefined}/>
          <MetricCard surface="plain" label="Participating sites" value={d.sites} comparison={hasPrior?{current:d.sites,prior:periods.prior.sites,basis:"prior quarter"}:undefined}/>
          <MetricCard surface="plain" label="Completion rate" value={d.completion+"%"} target={{current:d.completion,value:85,format:"percent",bullet:{maximum:100}}} hint="Selected cohort" comparison={hasPrior?{current:d.completion,prior:periods.prior.completion,basis:"prior quarter",format:"percent",tone:"success"}:undefined}/>
        </Grid>
        <ReportChart spec={trend} headingLevel="h2" exactValues="disclosure" measureContext={measureContext}/>
        <ReportChart spec={completionTrend} headingLevel="h2" exactValues="disclosure"/>
        <Grid columns={2} gap="relaxed"><ReportChart spec={regions} headingLevel="h2" exactValues="disclosure"/><ReportChart spec={outcomes} headingLevel="h2" exactValues="disclosure"/></Grid>
      <DashboardPanel title="About this report"><p className="text-sm text-muted-foreground">All values are fictional and intended to demonstrate dashboard composition, not real impact.</p></DashboardPanel>
      </Stack>
    </PageFrame>
  </ProductShell>;
}
const meta={id:"09-reference-experiences-executive-dashboard", title: "07 Product pages/Intelligence/Executive dashboard", id: "07-reference-experiences-executive-dashboard",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
export const Interactive:Story={render:()=> <ExecutiveDashboard/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getAllByRole("main")).toHaveLength(1);
  await expect(canvas.getByRole("main")).toHaveAccessibleName("Community learning overview");
  await expect(canvas.getAllByRole("heading",{level:1})).toHaveLength(1);
  await expect(canvas.getAllByText("12,480",{exact:true})[0]!).toBeVisible();
  await expect(canvas.getByText("+6 pp")).toBeVisible();
  await expect(canvas.getByText("+15.6%")).toBeVisible();
  await expect(canvas.getByText("Previously 10,800 · Change +1,680")).toBeVisible();
  await expect(canvas.getByText("7 pp below target")).toBeVisible();
  await expect(canvas.getByText("Target: 85%")).toBeVisible();
  await expect(canvas.getByText("92% of target")).toBeVisible();
  await expect(canvas.getByRole("img",{name:"Monthly participation: Sep 9,800; Oct 11,200; Nov 12,480"})).toBeVisible();
  await expect(canvas.getByRole("list",{name:"Trend series"})).toBeVisible();
  await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Reporting period"}),"prior");
  await expect(canvas.queryByRole("list",{name:"Trend series"})).not.toBeInTheDocument();
  await expect(canvas.queryByText("+6 pp",{exact:true})).not.toBeInTheDocument();
  await expect(canvas.getByText("85% of target")).toBeVisible();
  await expect(canvas.getByText("13 pp below target")).toBeVisible();
  await expect(canvas.queryByText("Previously 10,800 · Change +1,680")).not.toBeInTheDocument();
  await userEvent.click(canvas.getByText("View exact values for Learner participation"));
  await expect(canvas.getAllByText("10,800",{exact:true})[0]!).toBeVisible();
  await expect(canvas.getByRole("table",{name:"Learner participation exact values"})).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"Reporting notifications"}));
  await expect(canvas.getByText("No new reporting notifications.")).toBeVisible();
  const skip = canvas.getByRole("link",{name:"Skip to content"});
  skip.focus();
  await expect(skip).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect(canvas.getByRole("main")).toHaveFocus();
  const mobileTrigger=canvas.queryByRole("button",{name:"Open navigation"});
  if(mobileTrigger){
    await userEvent.click(mobileTrigger);
    const nav=within(canvas.getByRole("dialog",{name:"Product navigation"}));
    await expect(nav.getByRole("link",{name:"Reporting"})).toHaveAttribute("aria-current","page");
    await userEvent.keyboard("{Escape}");
    await expect(mobileTrigger).toHaveFocus();
  }else{
    await userEvent.click(canvas.getByRole("button",{name:"Collapse navigation"}));
    await expect(canvas.getByRole("link",{name:"Reporting"})).toHaveAttribute("aria-current","page");
    await expect(canvas.getByRole("button",{name:"Expand navigation"})).toHaveAttribute("aria-expanded","false");
    await userEvent.click(canvas.getByRole("button",{name:"Expand navigation"}));
  }
}};

/** The same reference, without scripted mutations during visual review. */
export const VisualReview:Story={render:()=> <ExecutiveDashboard/>};
