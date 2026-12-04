import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import {LearningActivityList,AssessmentResponseField,ClassScoreMatrix,ClassAttendanceMatrix,LearningCredentialCard,Stack,type AssessmentResponse,type ScoreRecord,type AttendanceRecord} from "../../index";
const meta={title:"03 Components/Education records",parameters:{layout:"padded"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
const learners=[{id:"a",label:"Alex Morgan"},{id:"b",label:"Jordan Lee"}];
function Scores(){
 const [records,setRecords]=useState<Record<string,Record<string,ScoreRecord>>>({a:{activity:{value:"0",state:"draft",editable:true}},b:{activity:{value:"",state:"not-recorded"}}});
 return <Stack><h2 className="text-lg font-semibold">Noncredit class scores</h2>
 <ClassScoreMatrix learners={learners} activities={[{id:"activity",label:"Practice",max:10}]} records={records} onChange={(learner,activity,value)=>setRecords(previous=>({...previous,[learner]:{...previous[learner],[activity]:{...previous[learner]![activity]!,value}}}))}/>
 </Stack>;
}
export const VisualReview:Story={render:()=> <Scores/>};
export const ZeroAndMissingScores:Story={render:()=> <Scores/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 const score=canvas.getByRole("spinbutton",{name:"Alex Morgan — Practice"});
 await expect(score).toHaveValue(0);
 await expect(canvas.getByText("Not recorded")).toBeVisible();
 await userEvent.clear(score);await userEvent.type(score,"8.5");
 await expect(score).toHaveValue(8.5);
 await expect(canvas.getByText("Draft",{exact:true})).toBeVisible();
 await expect(canvas.queryByRole("spinbutton",{name:"Jordan Lee — Practice"})).not.toBeInTheDocument();
}};
function Attendance(){
 const [records,setRecords]=useState<Record<string,Record<string,AttendanceRecord>>>({a:{meeting:{value:"",editable:true}},b:{meeting:{value:"legacy-code"}}});
 return <ClassAttendanceMatrix learners={learners} meetings={[{id:"meeting",label:"December 4"}]} records={records} options={[{id:"present",label:"Present"},{id:"absent",label:"Absent"},{id:"excused",label:"Excused",disabled:true}]} onChange={(learner,meeting,value)=>setRecords(previous=>({...previous,[learner]:{...previous[learner],[meeting]:{...previous[learner]![meeting]!,value}}}))}/>;
}
export const AttendancePermissions:Story={render:()=> <Attendance/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 const field=canvas.getByRole("combobox",{name:"Alex Morgan — December 4"});
 await userEvent.selectOptions(field,"present");
 await expect(field).toHaveValue("present");
 await expect(canvas.getByRole("option",{name:"Excused"})).toBeDisabled();
 await expect(canvas.queryByRole("combobox",{name:"Jordan Lee — December 4"})).not.toBeInTheDocument();
 await expect(canvas.getByText("legacy-code")).toBeVisible();
}};
function Assessment(){
 const [choice,setChoice]=useState<AssessmentResponse>(""),[text,setText]=useState<AssessmentResponse>("");
 return <Stack><AssessmentResponseField question={{id:"1",prompt:"Choose relevant sources",kind:"multiple",options:[{id:"a",label:"Primary source"},{id:"b",label:"Independent evidence"},{id:"c",label:"Unavailable source",disabled:true}]}} value={choice} onChange={setChoice}/>
 <AssessmentResponseField question={{id:"2",prompt:"Explain your reasoning",kind:"text"}} value={text} onChange={setText}/></Stack>;
}
export const AssessmentDraft:Story={render:()=> <Assessment/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await userEvent.click(canvas.getByRole("checkbox",{name:"Primary source"}));
 await userEvent.click(canvas.getByRole("checkbox",{name:"Independent evidence"}));
 await expect(canvas.getByRole("checkbox",{name:"Primary source"})).toBeChecked();
 await expect(canvas.getByRole("checkbox",{name:"Independent evidence"})).toBeChecked();
 await expect(canvas.getByRole("checkbox",{name:"Unavailable source"})).toBeDisabled();
 await userEvent.type(canvas.getByRole("textbox",{name:"Explain your reasoning"}),"Compare evidence.");
 await expect(canvas.getByRole("textbox",{name:"Explain your reasoning"})).toHaveValue("Compare evidence.");
}};
function Learning(){
 const [selected,setSelected]=useState("1");
 return <Stack><LearningActivityList items={[{id:"1",title:"Introduction",state:"complete",openAllowed:true},{id:"2",title:"Practice",state:"available",openAllowed:true},{id:"3",title:"Final activity",state:"locked",openAllowed:false}]} selectedId={selected} onOpen={setSelected}/>
 <LearningCredentialCard credential={{title:"Digital skills certificate",recipient:"Alex Morgan",issuer:"Example learning center",state:"pending",detail:"Completion review is outstanding."}}/>
 </Stack>;
}
export const LearningAndCredential:Story={render:()=> <Learning/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await userEvent.click(canvas.getByRole("button",{name:"Open Practice"}));
 await expect(canvas.getByRole("button",{name:"Open Practice"})).toHaveAttribute("aria-current","step");
 await expect(canvas.queryByRole("button",{name:"Open Final activity"})).not.toBeInTheDocument();
 await expect(canvas.getByText("Pending",{exact:true})).toBeVisible();
}};
