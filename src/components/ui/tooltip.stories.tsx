import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,waitFor,within} from "storybook/test";
import {Download} from "lucide-react";
import {Button,Field,Input,HelpPopover,Tooltip,StatCard,Stack} from "../../index";

const meta={title:"02 Primitives/Contextual help",parameters:{layout:"padded"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;

function Example(){
 const [exports,setExports]=useState(0);
 return <main className="mx-auto max-w-xl space-y-6">
  <h1 className="text-2xl font-semibold">Contextual help</h1>
  <Stack>
   <Tooltip content="Download a copy of the current report."><Button variant="outline" size="icon" aria-label="Export report" onClick={()=>setExports(n=>n+1)}><Download aria-hidden="true"/></Button></Tooltip>
   <p role="status">Exports: {exports}</p>
   <StatCard label={<span className="flex items-center gap-1">Active learners <HelpPopover title="Active learners"><p>Distinct learners with an active enrollment during the selected reporting period.</p></HelpPopover></span>} value="1,248"/>
   <Field label="Enrollment capacity" description="Enter a whole number of seats." help={{title:"Enrollment capacity",content:<p>Maximum number of learners who can enroll in this Class.</p>}}><Input type="number" defaultValue={30}/></Field>
   <Button variant="outline">Continue</Button>
  </Stack>
 </main>;
}
export const Interactive:Story={render:()=> <Example/>,play:async({canvasElement})=>{
 const c=within(canvasElement);
 const trigger=c.getByRole("button",{name:"Export report"});
 await userEvent.hover(trigger);
 await expect(await c.findByRole("tooltip")).toHaveTextContent("Download a copy");
 await userEvent.unhover(trigger);
 await waitFor(()=>expect(c.queryByRole("tooltip")).not.toBeInTheDocument());
 await userEvent.tab();
 await expect(trigger).toHaveFocus();
 await expect(await c.findByRole("tooltip")).toBeVisible();
 await userEvent.keyboard("{Escape}");
 await waitFor(()=>expect(c.queryByRole("tooltip")).not.toBeInTheDocument());
 await expect(trigger).toHaveFocus();
 await userEvent.click(trigger);
 await expect(c.getByRole("status")).toHaveTextContent("Exports: 1");
 const help=c.getByRole("button",{name:"Help: Active learners"});
 await userEvent.click(help);
 const dialog=await c.findByRole("dialog",{name:"Active learners"});
 await expect(dialog).toBeVisible();
 await waitFor(()=>expect(help).toHaveAttribute("aria-expanded","true"));
 await expect(within(dialog).getByRole("button",{name:"Close help"})).toHaveFocus();
 await userEvent.keyboard("{Escape}");
 await waitFor(()=>expect(dialog).not.toBeVisible());
 await expect(help).toHaveFocus();
 const fieldHelp=c.getByRole("button",{name:"Help: Enrollment capacity"});
 await userEvent.click(fieldHelp);
 await expect(await c.findByRole("dialog",{name:"Enrollment capacity"})).toBeVisible();
 await userEvent.click(c.getByRole("spinbutton",{name:"Enrollment capacity"}));
 await waitFor(()=>expect(c.queryByRole("dialog",{name:"Enrollment capacity"})).not.toBeInTheDocument());
 await expect(c.getByText("Enter a whole number of seats.")).toBeVisible();
 await expect(c.getByRole("spinbutton",{name:"Enrollment capacity"})).toHaveAccessibleDescription("Enter a whole number of seats.");
}};
export const VisualReview:Story={render:()=> <Example/>};
