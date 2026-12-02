import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import {Button,PageFrame,PageHeader,ProductContextSwitcher,ProductIcon,ProductShell,Stack,Typography} from "../index";
const meta={title:"07 Reference experiences/Product shell",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
const workspaces=[{id:"north",label:"National workspace",detail:"Executive reporting"},{id:"center",label:"Community learning center",detail:"Site operations"}];
const accounts=[{id:"staff",label:"Jordan Ellis",detail:"Site leader"},{id:"instructor",label:"Alex Morgan",detail:"Instructor"}];
function ShellExample(){
 const [workspace,setWorkspace]=useState("north"),[account,setAccount]=useState("staff");
 const [notice,setNotice]=useState(false);
 return <ProductShell groups={[{id:"main",label:"Workspace",items:[{id:"overview",label:"Overview",href:"#overview",current:true,icon:<ProductIcon name="overview"/>},{id:"classes",label:"Classes",href:"#classes",icon:<ProductIcon name="class"/>},{id:"people",label:"People",href:"#people",icon:<ProductIcon name="people"/>},{id:"reports",label:"Reporting",href:"#reports",icon:<ProductIcon name="reporting"/>}]}]}
 context={<ProductContextSwitcher label="Switch workspace" options={workspaces} value={workspace} onChange={setWorkspace}/>}
 account={<ProductContextSwitcher label="Switch account" kind="account" options={accounts} value={account} onChange={setAccount}/>}
 actions={<Button variant="ghost" size="icon" aria-label="Notifications" onClick={()=>setNotice(!notice)}><ProductIcon name="notifications"/></Button>}>
 <PageFrame aria-labelledby="shell-title"><PageHeader titleId="shell-title" title="Workspace overview" subtitle="A stable shell for the selected organization and account."/>
 <Stack><Typography as="p" variant="body">Workspace: {workspaces.find(w=>w.id===workspace)?.label}</Typography>
 <Typography as="p" variant="body">Account: {accounts.find(a=>a.id===account)?.label}</Typography>
 {notice&&<p role="status">No new notifications.</p>}
 <Typography as="p" variant="caption" tone="muted">Fictional context switching. Actual authorization and account changes belong to the application.</Typography></Stack>
 </PageFrame></ProductShell>;
}
export const Interactive:Story={render:()=> <ShellExample/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 const workspace=canvas.getByRole("button",{name:/Switch workspace: National workspace\\s*Executive reporting/});
 await userEvent.click(workspace);
 const dialog=within(canvas.getByRole("dialog",{name:"Switch workspace"}));
 await expect(dialog.getByRole("button",{name:/National workspace/})).toHaveAttribute("aria-pressed","true");
 await userEvent.click(dialog.getByRole("button",{name:/Community learning center/}));
 await expect(canvas.getByText("Workspace: Community learning center")).toBeVisible();
 await expect(canvas.getByRole("button",{name:/Switch workspace: Community learning center\\s*Site operations/})).toHaveFocus();
 const account=canvas.getByRole("button",{name:/Switch account: Jordan Ellis\\s*Site leader/});
 await userEvent.click(account);
 await userEvent.keyboard("{Escape}");
 await expect(account).toHaveFocus();
 await userEvent.click(account);
 await userEvent.click(within(canvas.getByRole("dialog",{name:"Switch account"})).getByRole("button",{name:/Alex Morgan/}));
 await expect(canvas.getByText("Account: Alex Morgan")).toBeVisible();
 await expect(canvas.getByRole("button",{name:/Switch account: Alex Morgan\\s*Instructor/})).toHaveFocus();
}};
export const VisualReview:Story={render:()=> <ShellExample/>};
