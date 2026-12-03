import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import {
 ActionDialog,Button,DirectoryTable,Field,Grid,Inline,Input,PageFrame,PageHeader,
 ProductIcon,ProductShell,RecordFacts,ReportChart,Select,Stack,StatusBadge,
 WorkspaceNotice,WorkspacePanel,Typography,
 type ReportChartSpec,
} from "../index";

const meta={title:"07 Reference experiences/Operational completeness",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;

function AccountLifecycle(){
 const [view,setView]=useState<"sign-in"|"recovery"|"expired">("sign-in");
 const [email,setEmail]=useState("");
 const [confirmed,setConfirmed]=useState(false);
 return <PageFrame width="reading" aria-labelledby="account-title">
  <PageHeader titleId="account-title" title={view==="sign-in"?"Sign in":view==="recovery"?"Recover account":"Session expired"} eyebrow="Account access" subtitle="Illustrative account presentation. Identity provider and authorization belong to the application."/>
  <Stack gap="relaxed">
   {view==="expired"&&<WorkspaceNotice tone="attention">Your session expired. Saved page context can be restored after sign-in.</WorkspaceNotice>}
   {view==="recovery"&&<WorkspaceNotice>Enter an account email address. Never disclose whether an account exists.</WorkspaceNotice>}
   <Field label={view==="recovery"?"Account email":"Email address"}><Input type="email" value={email} onChange={event=>setEmail(event.target.value)}/></Field>
   {view!=="recovery"&&<Field label="Password"><Input type="password" defaultValue=""/></Field>}
   <Inline>
    <Button disabled={view==="recovery"&&!email.trim()} onClick={()=>setConfirmed(true)}>{view==="recovery"?"Send recovery link":view==="expired"?"Restore session":"Sign in"}</Button>
    {view==="sign-in"&&<Button variant="outline" onClick={()=>setView("recovery")}>Forgot password</Button>}
    {view==="recovery"&&<Button variant="outline" onClick={()=>setView("sign-in")}>Return to sign in</Button>}
   </Inline>
   {confirmed&&<WorkspaceNotice tone="success">{view==="recovery"?"Recovery instructions requested.":"Example sign-in confirmed."}</WorkspaceNotice>}
   <Inline><Button variant="ghost" size="sm" onClick={()=>setView("expired")}>Preview expired session</Button></Inline>
  </Stack>
 </PageFrame>;
}
export const AccountLifecycleInteractive:Story={render:()=> <AccountLifecycle/>,play:async({canvasElement})=>{
 const c=within(canvasElement);
 await userEvent.click(c.getByRole("button",{name:"Forgot password"}));
 await expect(c.getByRole("heading",{name:"Recover account",level:1})).toBeVisible();
 await userEvent.type(c.getByRole("textbox",{name:"Account email"}),"alex@example.com");
 await userEvent.click(c.getByRole("button",{name:"Send recovery link"}));
 await expect(c.getByText("Recovery instructions requested.",{exact:true})).toBeVisible();
 await userEvent.click(c.getByRole("button",{name:"Return to sign in"}));
 await userEvent.click(c.getByRole("button",{name:"Preview expired session"}));
 await expect(c.getByRole("heading",{name:"Session expired",level:1})).toBeVisible();
}};
export const AccountLifecycleVisualReview:Story={render:()=> <AccountLifecycle/>};

function ProfessionalServices(){
 const [stage,setStage]=useState<"discover"|"request"|"scheduled"|"delivered">("discover");
 const [provider,setProvider]=useState("Avery Consulting");
 const [confirm,setConfirm]=useState(false);
 const stages=["discover","request","scheduled","delivered"] as const;
 return <PageFrame width="wide" aria-labelledby="services-title">
  <PageHeader titleId="services-title" title="Professional services" eyebrow="Provider engagement" subtitle="Illustrative discovery, request and delivery. Contracts and payout are outside this design system."/>
  <Stack gap="relaxed">
   <nav aria-label="Engagement stages" className="flex flex-wrap gap-2">{stages.map(item=><Button key={item} size="sm" variant={stage===item?"outline-selected":"ghost"} aria-current={stage===item?"step":undefined} onClick={()=>setStage(item)}>{item[0]!.toUpperCase()+item.slice(1)}</Button>)}</nav>
   {stage==="discover"&&<Grid columns={2}>
    <WorkspacePanel title="Available provider"><Stack><Typography as="h3" variant="subheading">{provider}</Typography><Typography as="p" variant="body" tone="muted">Curriculum implementation · Adult learning · North region</Typography><StatusBadge tone="success">Available</StatusBadge><Button className="self-start" onClick={()=>setStage("request")}>Request engagement</Button></Stack></WorkspacePanel>
    <WorkspacePanel title="Provider scope"><RecordFacts items={[{label:"Engagement type","value":"Consulting"},{label:"Availability","value":"November–December"},{label:"Fee basis","value":"Application-owned contract"}]}/></WorkspacePanel>
   </Grid>}
   {stage==="request"&&<WorkspacePanel title="Engagement request"><Stack>
    <Field label="Provider"><Select value={provider} onChange={e=>setProvider(e.target.value)}><option>Avery Consulting</option><option>Northbridge Learning</option></Select></Field>
    <Field label="Requested service"><Select defaultValue="curriculum"><option value="curriculum">Curriculum implementation</option><option value="training">Staff training</option></Select></Field>
    <Button className="self-start" onClick={()=>setConfirm(true)}>Submit request</Button>
   </Stack></WorkspacePanel>}
   {stage==="scheduled"&&<WorkspacePanel title="Scheduled engagement"><RecordFacts items={[{label:"Provider",value:provider},{label:"Status",value:"Accepted"},{label:"Session","value":"December 12, 2026 · 10:00 AM"},{label:"Scope","value":"Two facilitated staff sessions"}]}/><Button className="mt-4" onClick={()=>setStage("delivered")}>Review delivery record</Button></WorkspacePanel>}
   {stage==="delivered"&&<WorkspacePanel title="Delivery record"><Stack><StatusBadge tone="success">Delivery recorded</StatusBadge><Typography as="p" variant="body">Provider and organization can review accepted deliverables. Final payout and earnings remain authorized application records.</Typography><DirectoryTable label="Deliverables" caption="Accepted engagement deliverables" rows={[{id:"d1",name:"Implementation plan",state:"Accepted"}]} rowKey={r=>r.id} columns={[{id:"name",title:"Deliverable",render:r=>r.name},{id:"state",title:"State",render:r=>r.state}]}/></Stack></WorkspacePanel>}
  </Stack>
  <ActionDialog open={confirm} title="Submit provider request" description="The request will require provider acceptance. No engagement is created in this fixture." confirmLabel="Submit request" onClose={()=>setConfirm(false)} onConfirm={()=>{setConfirm(false);setStage("scheduled");}}/>
 </PageFrame>;
}
export const ProfessionalServicesInteractive:Story={render:()=> <ProfessionalServices/>,play:async({canvasElement})=>{
 const c=within(canvasElement);
 await userEvent.click(c.getByRole("button",{name:"Request engagement"}));
 await userEvent.click(c.getByRole("button",{name:"Submit request"}));
 await userEvent.click(within(c.getByRole("dialog",{name:"Submit provider request"})).getByRole("button",{name:"Submit request"}));
 await expect(c.getByText("Scheduled engagement")).toBeVisible();
 await expect(c.getByText("Avery Consulting",{exact:true})).toBeVisible();
 await userEvent.click(c.getByRole("button",{name:"Review delivery record"}));
 await expect(c.getByRole("table",{name:"Deliverables"})).toBeVisible();
}};
export const ProfessionalServicesVisualReview:Story={render:()=> <ProfessionalServices/>};

function PlatformAdministration(){
 const [role,setRole]=useState("Site coordinator");
 const [grant,setGrant]=useState("North site");
 const [saved,setSaved]=useState(false);
 const rows=[
  {id:"u1",name:"Jordan Ellis",email:"jordan@example.com",role:"Site leader",scope:"North site",state:"Active"},
  {id:"u2",name:"Alex Morgan",email:"alex@example.com",role:"Instructor",scope:"North site",state:"Active"},
  {id:"u3",name:"Sam Rivera",email:"sam@example.com",role:"Guardian",scope:"Family authority",state:"Pending"},
 ];
 return <PageFrame width="wide" aria-labelledby="admin-title">
  <PageHeader titleId="admin-title" title="Organization administration" eyebrow="Platform governance" subtitle="Scoped users, roles and evidence. No unrestricted cross-tenant view is implied."/>
  <Stack gap="relaxed">
   <WorkspacePanel title="User directory" description="Actual role activation and grant revocation are application-owned.">
    <DirectoryTable label="Organization users" caption="Scoped organization directory" rows={rows} rowKey={r=>r.id} columns={[{id:"name",title:"Person",render:r=>r.name},{id:"email",title:"Email",render:r=>r.email},{id:"role",title:"Role",render:r=>r.role},{id:"scope",title:"Scope",render:r=>r.scope},{id:"state",title:"State",render:r=><StatusBadge tone={r.state==="Active"?"success":"attention"}>{r.state}</StatusBadge>}]} />
   </WorkspacePanel>
   <Grid columns={2}>
    <WorkspacePanel title="Role grant"><Stack>
     <Field label="Role"><Select value={role} onChange={e=>{setRole(e.target.value);setSaved(false);}}><option>Site coordinator</option><option>Registrar</option><option>Curriculum provider</option></Select></Field>
     <Field label="Scoped organization or site"><Select value={grant} onChange={e=>{setGrant(e.target.value);setSaved(false);}}><option>North site</option><option>Central learning center</option></Select></Field>
     <Button className="self-start" onClick={()=>setSaved(true)}>Save role grant</Button>
     {saved&&<WorkspaceNotice tone="success">{role} granted for {grant}. Confirmation is supplied by the application.</WorkspaceNotice>}
    </Stack></WorkspacePanel>
    <WorkspacePanel title="Audit and evidence"><RecordFacts items={[{label:"Scope","value":"Cedar Learning Center"},{label:"Audit source","value":"Role and grant events"},{label:"Last reviewed","value":"November 30, 2026"}]}/></WorkspacePanel>
   </Grid>
  </Stack>
 </PageFrame>;
}
export const PlatformAdministrationInteractive:Story={render:()=> <PlatformAdministration/>,play:async({canvasElement})=>{
 const c=within(canvasElement);
 await userEvent.selectOptions(c.getByRole("combobox",{name:"Role"}),"Registrar");
 await userEvent.selectOptions(c.getByRole("combobox",{name:"Scoped organization or site"}),"Central learning center");
 await userEvent.click(c.getByRole("button",{name:"Save role grant"}));
 await expect(c.getByText("Registrar granted for Central learning center. Confirmation is supplied by the application.",{exact:true})).toBeVisible();
 await expect(c.getByRole("table",{name:"Organization users"})).toBeVisible();
}};
export const PlatformAdministrationVisualReview:Story={render:()=> <PlatformAdministration/>};

function CampaignOperations(){
 const [state,setState]=useState<"draft"|"scheduled"|"sent">("draft");
 const [audience,setAudience]=useState("Interested families");
 return <PageFrame width="wide" aria-labelledby="campaign-title">
  <PageHeader titleId="campaign-title" title="Campaign operations" eyebrow="Communications" subtitle="Consent-aware audience, scheduled delivery and delivery outcomes." actions={<StatusBadge tone={state==="sent"?"success":state==="scheduled"?"info":"neutral"}>{state}</StatusBadge>}/>
  <Grid columns={2}>
   <WorkspacePanel title="Campaign"><Stack>
    <Field label="Campaign name"><Input defaultValue="December learning preview"/></Field>
    <Field label="Authorized audience"><Select value={audience} onChange={e=>setAudience(e.target.value)}><option>Interested families</option><option>Admitted applicants</option><option>Active learners</option></Select></Field>
    <Field label="Channel"><Select defaultValue="email"><option value="email">Email</option><option value="sms">SMS</option></Select></Field>
    {state==="draft"&&<Button className="self-start" onClick={()=>setState("scheduled")}>Schedule campaign</Button>}
    {state==="scheduled"&&<Button className="self-start" onClick={()=>setState("sent")}>Observe confirmed delivery</Button>}
   </Stack></WorkspacePanel>
   <WorkspacePanel title="Delivery summary"><RecordFacts items={[{label:"Audience",value:audience},{label:"Consented recipients","value":"420"},{label:"Suppressed","value":"18"},{label:"Delivered","value":state==="sent"?"402":"Pending"},{label:"Failed","value":state==="sent"?"3":"Not available"},{label:"Read","value":"Not reported"}]}/></WorkspacePanel>
  </Grid>
 </PageFrame>;
}
export const CampaignOperationsInteractive:Story={render:()=> <CampaignOperations/>,play:async({canvasElement})=>{
 const c=within(canvasElement);
 await userEvent.selectOptions(c.getByRole("combobox",{name:"Authorized audience"}),"Admitted applicants");
 await userEvent.click(c.getByRole("button",{name:"Schedule campaign"}));
 await expect(c.getByText("scheduled",{exact:true})).toBeVisible();
 await userEvent.click(c.getByRole("button",{name:"Observe confirmed delivery"}));
 await expect(c.getByText("402",{exact:true})).toBeVisible();
 await expect(c.getByText("3",{exact:true})).toBeVisible();
}};
export const CampaignOperationsVisualReview:Story={render:()=> <CampaignOperations/>};

function OperationalReporting(){
 const [scope,setScope]=useState("Site");
 const rows=[
  {id:"site",label:"North community center",participation:86,completion:74,attendance:91},
  {id:"regional",label:"North region",participation:220,completion:68,attendance:88},
  {id:"program",label:"Digital skills",participation:310,completion:72,attendance:90},
 ];
 const spec:ReportChartSpec={kind:"comparison",title:"Operational participation",description:"Distinct active participants by authorized reporting scope.",valueLabel:"Active participants",points:rows.map(r=>({id:r.id,label:r.label,value:r.participation}))};
 return <PageFrame width="wide" aria-labelledby="operational-reporting-title">
  <PageHeader titleId="operational-reporting-title" title="Operational reporting" eyebrow="Role-based evidence" subtitle="Representative national, regional, site, program, teacher and registrar views reuse the same projection."/>
  <Stack gap="relaxed">
   <Field label="Reporting scope"><Select value={scope} onChange={e=>setScope(e.target.value)}><option>Site</option><option>Region</option><option>Program</option><option>Teacher</option><option>Registrar</option><option>Sponsor</option><option>Platform</option></Select></Field>
   <Grid columns={3}><WorkspacePanel title="Participation"><Typography as="p" variant="metric">310</Typography></WorkspacePanel><WorkspacePanel title="Completion"><Typography as="p" variant="metric">72%</Typography></WorkspacePanel><WorkspacePanel title="Attendance"><Typography as="p" variant="metric">90%</Typography></WorkspacePanel></Grid>
   <ReportChart headingLevel="h2" measureContext={{id:"operations.participation",definition:"Distinct active participants",unit:"count",population:"Authorized participants in the selected scope",aggregation:"Distinct count",scope,period:"November 2026",timeBasis:"Calendar month",asOf:"November 30, 2026",source:"Illustrative operational observations",verification:"Fictional only",missingValues:"Unavailable is not zero"}} spec={spec}/>
   <DirectoryTable label="Scope report records" caption="Representative role and scope projections" rows={rows} rowKey={r=>r.id} columns={[{id:"scope",title:"Scope",render:r=>r.label},{id:"participation",title:"Participation",render:r=>r.participation},{id:"completion",title:"Completion",render:r=>r.completion+"%"},{id:"attendance",title:"Attendance",render:r=>r.attendance+"%"}]}/>
  </Stack>
 </PageFrame>;
}
export const OperationalReportingInteractive:Story={render:()=> <OperationalReporting/>,play:async({canvasElement})=>{
 const c=within(canvasElement);
 await userEvent.selectOptions(c.getByRole("combobox",{name:"Reporting scope"}),"Sponsor");
 await expect(c.getByRole("combobox",{name:"Reporting scope"})).toHaveValue("Sponsor");
 await expect(c.getByRole("table",{name:"Operational participation exact values"})).toBeVisible();
 await expect(c.getByRole("table",{name:"Scope report records"})).toBeVisible();
}};
export const OperationalReportingVisualReview:Story={render:()=> <OperationalReporting/>};
