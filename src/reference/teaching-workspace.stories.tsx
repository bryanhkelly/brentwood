import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import {ActionDialog,ActionFooter,Button,ContextTray,Field,Grid,Inline,InstructionalMedia,PageFrame,PageHeader,RecordFacts,RecordMatrix,Select,Stack,StatCard,StatusBadge,Typography,WorkspaceNotice,WorkspacePanel,type InstructionalMediaState} from "../index";
import {exampleRecording} from "./fixtures/example-media";

const meta={title:"07 Reference experiences/Teaching and facilitation",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
const roster=[{id:"alex",label:"Alex Morgan"},{id:"jordan",label:"Jordan Lee"},{id:"maya",label:"Maya Bennett"}];
type Attendance=Record<string,string>;
function DeliveryWorkspace({facilitator=false}:{facilitator?:boolean}){
 const [session,setSession]=useState<"scheduled"|"open"|"closed">("scheduled");
 const [media,setMedia]=useState<InstructionalMediaState>({kind:"idle"});
 const [attendance,setAttendance]=useState<Attendance>({});
 const [saved,setSaved]=useState<Attendance>({});
 const [confirm,setConfirm]=useState(false);
 const [review,setReview]=useState(false);
 const [notice,setNotice]=useState("");
 const [reviewed,setReviewed]=useState(false);
 const dirty=roster.some(person=>(attendance[person.id]??"")!==(saved[person.id]??""));
 const title=facilitator?"Room facilitator workspace":"Teaching workspace";
 return <PageFrame width="wide" aria-labelledby="delivery-title">
  <PageHeader titleId="delivery-title" title={title} eyebrow="Example class operations" subtitle="Digital information skills · Monday, December 7 · 9:00 AM Pacific"
    actions={<StatusBadge tone={session==="open"?"success":"neutral"}>{session==="open"?"Session open":session==="closed"?"Session closed":"Scheduled"}</StatusBadge>}/>
  <Stack gap="relaxed" className="mt-6">
    {notice&&<WorkspaceNotice tone="success" onDismiss={()=>setNotice("")}>{notice}</WorkspaceNotice>}
    <Grid columns={3}>
      <StatCard label="Participants" value={roster.length}/>
      <StatCard label="Attendance recorded" value={Object.values(saved).filter(Boolean).length}/>
      <StatCard label={facilitator?"Session state":"Work awaiting review"} value={facilitator?(session==="scheduled"?"Scheduled":session==="open"?"Open":"Closed"):reviewed?0:1}/>
    </Grid>
    <WorkspacePanel title="Assigned class session" description="Room A · Digital skills · Session 1" actions={session==="scheduled"?<Button onClick={()=>{setSession("open");setNotice("Example session opened.");}}>Open session</Button>:session==="open"?<Button variant="outline" disabled={dirty} onClick={()=>setConfirm(true)}>Close session</Button>:undefined}>
      <Stack>
        <RecordFacts items={[{label:"Delivery",value:facilitator?"Facilitated learning":"Instructor-led learning"},{label:"Learning objective",value:"Evaluate information sources"},{label:"Scheduled time",value:"9:00–10:00 AM Pacific"}]}/>
        <Typography as="p" variant="body" tone="muted">Class sessions, individual attendance, playback and learner completion are separate records.</Typography>
      </Stack>
    </WorkspacePanel>
    <WorkspacePanel title={facilitator?"Shared-screen instruction":"Instructional material"}>
      <Stack>
        <InstructionalMedia title="Source evaluation recording" state={session==="open"?media:{kind:"unavailable",message:"Open the example session to access its recording."}}
          onActivate={()=>setMedia(exampleRecording)} onError={()=>setMedia({kind:"error",message:"Recording could not be played."})}/>
        <Typography as="p" variant="caption" tone="muted">Playback does not automatically mark any participant present or complete.</Typography>
      </Stack>
    </WorkspacePanel>
    <WorkspacePanel title="Session attendance">
      <Stack>
        <RecordMatrix label="Session attendance" caption="Example assigned participants" rowLabel="Participant" rows={roster} columns={[{id:"status",label:"Attendance"}]}
          renderCell={row=><Select aria-label={row.label+" attendance"} disabled={session!=="open"} value={attendance[row.id]??""} onChange={event=>{setAttendance(previous=>({...previous,[row.id]:event.target.value}));setNotice("");}}>
            <option value="">Not recorded</option><option>Present</option><option>Absent</option><option>Excused</option>
          </Select>}/>
        {session==="open"&&<ActionFooter layout="inline">
          <Button disabled={!dirty} onClick={()=>{setSaved({...attendance});setNotice("Example attendance saved.");}}>Save attendance</Button>
          <Button variant="outline" disabled={!dirty} onClick={()=>setAttendance({...saved})}>Discard attendance changes</Button>
        </ActionFooter>}
      </Stack>
    </WorkspacePanel>
    {!facilitator&&<WorkspacePanel title="Review queue" description="Instructor review is separate from session delivery.">
      <Inline justify="between">
        <Stack gap="compact"><Typography as="p" variant="subheading">Evaluate a claim · Alex Morgan</Typography><StatusBadge tone={reviewed?"success":"attention"}>{reviewed?"Reviewed":"Awaiting review"}</StatusBadge></Stack>
        <Button variant="outline" onClick={()=>setReview(true)}>Open submission</Button>
      </Inline>
    </WorkspacePanel>}
    <ContextTray title="Submitted work" open={review} onClose={()=>setReview(false)}>
      <Stack><Typography as="p" variant="reading">I would compare independent evidence and check the publisher.</Typography>
        <Typography as="p" variant="caption" tone="muted">This example records review only, not a grade or released feedback.</Typography>
        <Button disabled={reviewed} onClick={()=>{setReviewed(true);setReview(false);setNotice("Example submission reviewed.");}}>Mark reviewed</Button>
      </Stack>
    </ContextTray>
    <ActionDialog open={confirm} title="Close class session" description="Close the example delivery session. Previously saved attendance remains unchanged."
      confirmLabel="Close session" onClose={()=>setConfirm(false)} onConfirm={()=>{setConfirm(false);setSession("closed");setMedia({kind:"idle"});setNotice("Example session closed.");}}/>
    <Typography as="p" variant="caption" tone="muted">Fictional local example. Role-specific actions and permissions must be supplied by the application.</Typography>
  </Stack>
 </PageFrame>;
}
async function exerciseSession(canvasElement:HTMLElement){
 const canvas=within(canvasElement);
 const participant=canvas.getByRole("combobox",{name:"Alex Morgan attendance"});
 await expect(participant).toBeDisabled();
 await userEvent.click(canvas.getByRole("button",{name:"Open session"}));
 await expect(participant).toBeEnabled();
 await userEvent.click(canvas.getByRole("button",{name:"Open recording"}));
 await expect(canvasElement.querySelector("video")).toBeInTheDocument();
 await expect(participant).toHaveValue("");
 await userEvent.selectOptions(participant,"Present");
 await expect(canvas.getByRole("button",{name:"Close session"})).toBeDisabled();
 await userEvent.click(canvas.getByRole("button",{name:"Save attendance"}));
 await expect(canvas.getByText("Example attendance saved.")).toBeVisible();
 await userEvent.click(canvas.getByRole("button",{name:"Close session"}));
 await userEvent.click(within(canvas.getByRole("dialog",{name:"Close class session"})).getByRole("button",{name:"Close session"}));
 await expect(participant).toBeDisabled();
 await expect(participant).toHaveValue("Present");
 await expect(canvasElement.querySelector("video")).toBeNull();
 await expect(canvas.getByText("Example session closed.")).toBeVisible();
}
export const Teacher:Story={render:()=> <DeliveryWorkspace/>,play:async({canvasElement})=>{
 await exerciseSession(canvasElement);
 const canvas=within(canvasElement);
 await userEvent.click(canvas.getByRole("button",{name:"Open submission"}));
 await userEvent.click(within(canvas.getByRole("dialog",{name:"Submitted work"})).getByRole("button",{name:"Mark reviewed"}));
 await expect(canvas.getByText("Example submission reviewed.")).toBeVisible();
}};
export const Facilitator:Story={render:()=> <DeliveryWorkspace facilitator/>,play:async({canvasElement})=>{
 await exerciseSession(canvasElement);
 await expect(within(canvasElement).queryByRole("button",{name:"Open submission"})).not.toBeInTheDocument();
}};
export const TeacherVisualReview:Story={render:()=> <DeliveryWorkspace/>};
export const FacilitatorVisualReview:Story={render:()=> <DeliveryWorkspace facilitator/>};
