import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import {Button,ContextTray,DashboardPanel,DirectoryTable,Field,Grid,Inline,PageFrame,PageHeader,ProductIcon,ProductShell,RecordFacts,ReportChart,Select,Stack,StatCard,StatusBadge,Typography,type ReportChartSpec,type ReportMeasureContext} from "../index";
import {formatReportValue} from "../components/workspace/report-value-format";
const meta={title:"07 Reference experiences/Institutional reporting",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
const periods={current:{label:"Sep–Nov 2026",asOf:"November 30, 2026"},prior:{label:"Jun–Aug 2026",asOf:"August 31, 2026"}} as const;
type Period=keyof typeof periods;
type Region="West"|"Central";
type EvidenceRow={id:string;name:string;region:Region;value:number;source:string;status:string};
const partnerships:Record<Period,EvidenceRow[]>={
 current:[{id:"F-101",name:"Example foundation",region:"West",value:125000,source:"Illustrative signed commitment F-101",status:"Committed"},{id:"F-102",name:"Example corporate sponsor",region:"Central",value:75000,source:"Illustrative signed commitment F-102",status:"Committed"},{id:"F-103",name:"Example community partner",region:"West",value:50000,source:"Illustrative signed commitment F-103",status:"Committed"}],
 prior:[{id:"F-091",name:"Example foundation",region:"West",value:100000,source:"Illustrative signed commitment F-091",status:"Committed"},{id:"F-092",name:"Example corporate sponsor",region:"Central",value:50000,source:"Illustrative signed commitment F-092",status:"Committed"}]
};
const impact:Record<Period,EvidenceRow[]>={
 current:[{id:"I-101",name:"North community center",region:"West",value:120,source:"Illustrative site completion snapshot I-101",status:"Reported"},{id:"I-102",name:"Central learning center",region:"Central",value:85,source:"Illustrative site completion snapshot I-102",status:"Reported"},{id:"I-103",name:"West learning center",region:"West",value:45,source:"Illustrative site completion snapshot I-103",status:"Reported"}],
 prior:[{id:"I-091",name:"North community center",region:"West",value:100,source:"Illustrative site completion snapshot I-091",status:"Reported"},{id:"I-092",name:"Central learning center",region:"Central",value:70,source:"Illustrative site completion snapshot I-092",status:"Reported"}]
};
/** This is an authored fictional evidence reader; production values and source links come from the application. */
function InstitutionalReport({kind,document=false}:{kind:"funding"|"impact";document?:boolean}){
 const [period,setPeriod]=useState<Period>("current"),[scope,setScope]=useState<"all"|Region>("all"),[selected,setSelected]=useState<EvidenceRow|null>(null);
 const funding=kind==="funding",title=funding?"National partnerships & funding":"Community impact report";
 const rows=(funding?partnerships:impact)[period].filter(r=>scope==="all"||r.region===scope);
 const context:ReportMeasureContext={
  id:funding?"funding.committed.usd":"learning.completions",
  definition:funding?"Signed funding commitments; not cash received":"Reported completed learning engagements; not distinct learners",
  unit:funding?"usd":"count",
  population:funding?"Illustrative signed commitments in the selected window":"Reported completed engagements in the selected window",
  aggregation:funding?"Sum of nonoverlapping commitments":"Sum of engagement counts assigned to one site",
  scope:scope==="all"?"All authorized example regions":scope,period:periods[period].label,timeBasis:"Reporting window · Pacific time",
  asOf:periods[period].asOf,source:funding?"Fictional commitment records":"Fictional site completion snapshots",
  verification:"Illustrative only; not verified production evidence",missingValues:"Unreported values are unavailable, not zero"
 };
 const total=rows.reduce((sum,r)=>sum+r.value,0);
 const breakdown:ReportChartSpec={kind:"comparison",title:funding?"Committed funding by region":"Completed engagements by region",description:context.definition,valueLabel:funding?"Committed USD":"Engagements",format:context.unit,points:(["West","Central"] as const).filter(r=>scope==="all"||scope===r).map(region=>({id:region,label:region,value:rows.filter(r=>r.region===region).reduce((sum,r)=>sum+r.value,0)}))};
 const content=<PageFrame width="wide" aria-labelledby="institutional-title" className={document?"v7-report-document":undefined}>
  <PageHeader titleId="institutional-title" title={title} eyebrow={document?"Report document · Example":"Institutional intelligence"} subtitle={context.definition}/>
  <Stack gap="relaxed">
   <div className="print:hidden"><Inline align="end">
    <Field label="Reporting period"><Select value={period} onChange={e=>{setPeriod(e.target.value as Period);setSelected(null);}}><option value="current">{periods.current.label}</option><option value="prior">{periods.prior.label}</option></Select></Field>
    <Field label="Reporting scope"><Select value={scope} onChange={e=>{setScope(e.target.value as typeof scope);setSelected(null);}}><option value="all">All example regions</option><option>West</option><option>Central</option></Select></Field>
   </Inline></div>
   <div className="v7-report-metadata"><RecordFacts items={[{label:"Scope",value:context.scope},{label:"Reporting period",value:context.period},{label:"Evidence as of",value:context.asOf},{label:"Verification",value:context.verification}]}/></div>
   <Grid columns={3}>
    <StatCard label={funding?"Committed funding":"Completed engagements"} value={formatReportValue(total,context.unit)} measureContext={context} surface="plain" emphasis="hero"/>
    <StatCard label={funding?"Commitment records":"Reporting sites"} value={rows.length} surface="plain"/>
    <StatCard label="Regions represented" value={new Set(rows.map(r=>r.region)).size} surface="plain"/>
   </Grid>
   <ReportChart spec={breakdown} headingLevel="h2" measureContext={context} presentation={document?"print":"interactive"}/>
   <section aria-labelledby="evidence-title" id="institutional-evidence"><Stack>
    <Typography as="h2" id="evidence-title" variant="section">Underlying evidence records</Typography>
    <Typography as="p" variant="body" tone="muted">Each included row contributes to the selected headline measure and regional breakdown.</Typography>
    <DirectoryTable density="compact" label="Evidence records" caption={rows.length+" source records"} rows={rows} rowKey={r=>r.id}
     columns={[{id:"record",title:"Record",render:r=><Stack gap="none"><span className="font-semibold">{r.name}</span><Typography variant="caption" tone="muted">{r.id}</Typography></Stack>},{id:"region",title:"Region",render:r=>r.region},{id:"value",title:breakdown.valueLabel,render:r=><span className="tabular-nums">{formatReportValue(r.value,context.unit)}</span>},{id:"source",title:"Source reference",render:r=>r.source},{id:"status",title:"State",render:r=><StatusBadge tone="neutral">{r.status}</StatusBadge>}]}
     rowActions={document?undefined:[{id:"source",label:r=>"Inspect "+r.id,allowed:()=>true,onClick:r=>setSelected(r)}]}/>
   </Stack></section>
   <DashboardPanel title="Interpretation and limits"><Typography as="p" variant="body">{funding?"Signed commitments are not disbursements or recognized revenue. No pipeline estimates are included.":"Completed engagements are not unique people or proof of mastery. No causal or financial impact is inferred."}</Typography></DashboardPanel>
   {!document&&<ContextTray title="Source record" open={!!selected} onClose={()=>setSelected(null)}>{selected&&<Stack><Typography as="h3" variant="subheading">{selected.name}</Typography><RecordFacts columns={1} items={[{label:"Record ID",value:selected.id},{label:"Region",value:selected.region},{label:"Measure",value:context.id},{label:"Value",value:formatReportValue(selected.value,context.unit)},{label:"Source",value:selected.source},{label:"Period",value:context.period},{label:"Verification",value:context.verification}]}/><Inline><Button variant="outline" onClick={()=>setSelected(null)}>Return to report</Button></Inline></Stack>}</ContextTray>}
   <Typography as="p" variant="caption" tone="muted">Fictional reference report · Not a published institutional statement.</Typography>
  </Stack>
 </PageFrame>;
 return document?content:<ProductShell groups={[{id:"intelligence",label:"Institutional reporting",items:[{id:"report",label:title,href:"#institutional-title",current:true,icon:<ProductIcon name="reporting"/>},{id:"evidence",label:"Evidence records",href:"#institutional-evidence",icon:<ProductIcon name="evidence"/>}]}]} context={<div><Typography as="p" variant="body">National workspace</Typography><Typography as="p" variant="caption" tone="muted">Institutional reporting</Typography></div>}>{content}</ProductShell>;
}
export const PartnershipsAndFunding:Story={render:()=> <InstitutionalReport kind="funding"/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvas.getByRole("main")).toHaveAccessibleName("National partnerships & funding");
 await expect(canvas.getByText("$250,000.00",{exact:true})).toBeVisible();
 await userEvent.selectOptions(canvas.getByRole("combobox",{name:"Reporting scope"}),"Central");
 await expect(canvas.getAllByText("$75,000.00",{exact:true})[0]!).toBeVisible();
 const evidence=within(canvas.getByRole("table",{name:"Evidence records"}));
 await expect(evidence.queryByText("F-101")).not.toBeInTheDocument();
 await userEvent.click(evidence.getByRole("button",{name:"Inspect F-102"}));
 const source=within(canvas.getByRole("dialog",{name:"Source record"}));
 await expect(source.getByText("Illustrative signed commitment F-102")).toBeVisible();
 await expect(source.getByText("funding.committed.usd")).toBeVisible();
 await userEvent.keyboard("{Escape}");
 await expect(evidence.getByRole("button",{name:"Inspect F-102"})).toHaveFocus();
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
}};
export const FundingVisualReview:Story={render:()=> <InstitutionalReport kind="funding"/>};
export const ImpactVisualReview:Story={render:()=> <InstitutionalReport kind="impact"/>};
export const ImpactDocument:Story={render:()=> <InstitutionalReport kind="impact" document/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvas.getByRole("table",{name:"Completed engagements by region exact values"})).toBeVisible();
 await expect(canvas.getByRole("table",{name:"Evidence records"})).toBeVisible();
 await expect(canvasElement.querySelector("[data-report-chart-plot]")).toBeNull();
}};
