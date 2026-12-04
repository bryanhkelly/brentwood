import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import {AnnouncementBanner,Breadcrumbs,Button,Combobox,DateRangeField,DropdownMenu,Field,FormErrorSummary,Input,Multiselect,OverflowMenu,PageFrame,PageHeader,Pagination,Skeleton,Stack,Switch,ToastRegion,UnsavedChangesDialog,UnsavedChangesNotice,type ToastMessage} from "../../index";

const meta={title:"03 Components/Enterprise interactions",parameters:{layout:"padded"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;

function Menus(){
  const [action,setAction]=useState("None");
  const [overflow,setOverflow]=useState("None");
  return <Stack>
    <p role="status">Menu action: {action}</p>
    <p role="status">Overflow action: {overflow}</p>
    <DropdownMenu label="Record actions" items={[{id:"archive",label:"Archive record"},{id:"duplicate",label:"Duplicate record"}]} onSelect={id=>setAction(id==="archive"?"Archive record":"Duplicate record")}/>
    <OverflowMenu label="More record actions" items={[{id:"rename",label:"Rename record"}]} onSelect={()=>setOverflow("Rename record")}/>
  </Stack>;
}
export const MenusInteractive:Story={render:()=> <Menus/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await userEvent.click(canvas.getByRole("button",{name:"Record actions"}));
  await expect(await canvas.findByRole("menu",{name:"Record actions"})).toBeVisible();
  await userEvent.tab();
  await expect(canvas.queryByRole("menu",{name:"Record actions"})).not.toBeInTheDocument();
  await userEvent.click(canvas.getByRole("button",{name:"Record actions"}));
  await userEvent.keyboard("{Escape}");
  await expect(canvas.queryByRole("menu",{name:"Record actions"})).not.toBeInTheDocument();
  await userEvent.click(canvas.getByRole("button",{name:"Record actions"}));
  await userEvent.click(await canvas.findByRole("menuitem",{name:"Archive record"}));
  await expect(canvas.getByText("Menu action: Archive record")).toBeVisible();
  await expect(canvas.queryByRole("menu",{name:"Record actions"})).not.toBeInTheDocument();
  await userEvent.click(canvas.getByRole("button",{name:"Record actions"}));
  await userEvent.keyboard("{ArrowDown}{Enter}");
  await expect(canvas.getByText("Menu action: Duplicate record")).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"More record actions"}));
  await userEvent.click(await canvas.findByRole("menuitem",{name:"Rename record"}));
  await expect(canvas.getByText("Overflow action: Rename record")).toBeVisible();
}};

function Selection(){
  const [site,setSite]=useState("");
  const [roles,setRoles]=useState<string[]>([]);
  const [enabled,setEnabled]=useState(false);
  const options=[{value:"north",label:"North site"},{value:"central",label:"Central learning center"}];
  const roleOptions=[{value:"registrar",label:"Registrar"},{value:"instructor",label:"Instructor"}];
  return <Stack>
    <Field label="Site"><Combobox options={options} value={site} onValueChange={setSite} placeholder="Search sites"/></Field>
    <p role="status">Selected site: {options.find(option=>option.value===site)?.label??"None"}</p>
    <Field label="Roles"><Multiselect options={roleOptions} value={roles} onValueChange={setRoles} placeholder="Search roles"/></Field>
    <Field label="Email notifications"><Switch checked={enabled} onChange={event=>setEnabled(event.target.checked)}/></Field>
    <p role="status">Notifications: {enabled?"On":"Off"}</p>
  </Stack>;
}
export const SelectionInteractive:Story={render:()=> <Selection/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  const site=canvas.getByRole("combobox",{name:"Site"});
  const roles=canvas.getByRole("combobox",{name:"Roles"});
  await userEvent.click(site);
  await expect(canvas.getByRole("listbox")).toBeVisible();
  await userEvent.tab();
  await expect(roles).toHaveFocus();
  await expect(site).toHaveAttribute("aria-expanded","false");
  await expect(canvas.queryByRole("option",{name:"Central learning center"})).not.toBeInTheDocument();
  await expect(site).toHaveValue("");
  await userEvent.click(site);
  await userEvent.keyboard("{ArrowDown}{Enter}");
  await expect(site).toHaveValue("Central learning center");
  await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
  await userEvent.click(site);
  await userEvent.pointer([{keys:"[TouchA>]",target:canvas.getByRole("option",{name:"North site"})},{keys:"[/TouchA]"}]);
  await expect(site).toHaveValue("North site");
  await expect(canvas.getByText("Selected site: North site")).toBeVisible();
  await userEvent.click(roles);
  await userEvent.keyboard("{Enter}");
  await expect(canvas.getByRole("list",{name:"Selected options"})).toHaveTextContent("Registrar");
  await userEvent.keyboard("{Escape}");
  await expect(canvas.queryByRole("listbox")).not.toBeInTheDocument();
  await userEvent.click(roles);
  await userEvent.tab();
  await expect(roles).toHaveAttribute("aria-expanded","false");
  await userEvent.click(canvas.getByRole("button",{name:"Remove Registrar"}));
  await expect(canvas.queryByRole("button",{name:"Remove Registrar"})).not.toBeInTheDocument();
  const notifications=canvas.getByRole("switch",{name:"Email notifications"});
  notifications.focus();
  await expect(notifications).not.toBeChecked();
  await userEvent.keyboard(" ");
  await expect(notifications).toBeChecked();
  await expect(canvas.getByText("Notifications: On")).toBeVisible();
}};

function Feedback(){
  const [toasts,setToasts]=useState<ToastMessage[]>([]);
  const [banner,setBanner]=useState(true);
  const [name,setName]=useState("");
  const [submitted,setSubmitted]=useState(false);
  const invalid=submitted&&!name.trim();
  return <Stack>
    {banner&&<AnnouncementBanner title="Scheduled maintenance" onDismiss={()=>setBanner(false)}>Example maintenance window on December 15.</AnnouncementBanner>}
    <Skeleton label="Loading enrollment summary"/>
    {invalid&&<FormErrorSummary errors={[{id:"display-name",label:"Display name",message:"Enter a display name."}]}/>}
    <Field label="Display name" error={invalid?"Enter a display name.":undefined}><Input id="display-name" value={name} onChange={event=>setName(event.target.value)}/></Field>
    <Button onClick={()=>{setSubmitted(true);if(name.trim())setToasts([{id:"saved",title:"Display name saved",tone:"success"}]);}}>Save display name</Button>
    <ToastRegion toasts={toasts} onDismiss={id=>setToasts(current=>current.filter(toast=>toast.id!==id))}/>
  </Stack>;
}
export const FeedbackInteractive:Story={render:()=> <Feedback/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getByRole("status",{name:"Loading enrollment summary"})).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"Dismiss Scheduled maintenance"}));
  await expect(canvas.queryByRole("region",{name:"Scheduled maintenance"})).not.toBeInTheDocument();
  await userEvent.click(canvas.getByRole("button",{name:"Save display name"}));
  await expect(canvas.getByText("Correct the following before continuing")).toBeVisible();
  await userEvent.click(canvas.getByRole("link",{name:/Display name/}));
  await expect(canvas.getByRole("textbox",{name:"Display name"})).toHaveFocus();
  await userEvent.type(canvas.getByRole("textbox",{name:"Display name"}),"Alex");
  await userEvent.click(canvas.getByRole("button",{name:"Save display name"}));
  await expect(canvas.getByText("Display name saved")).toBeVisible();
  await expect(canvas.getByRole("group",{name:"Notifications"})).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"Dismiss Display name saved"}));
  await expect(canvas.queryByRole("group",{name:"Notifications"})).not.toBeInTheDocument();
  await expect(canvas.queryByText("Display name saved")).not.toBeInTheDocument();
}};

function NavigationAndDrafts(){
  const [page,setPage]=useState(1);
  const records=["Jordan Ellis","Alex Morgan","Sam Rivera","Riley Chen","Avery Chen"];
  const [start,setStart]=useState("2026-11-01");
  const [end,setEnd]=useState("2026-11-30");
  const [draft,setDraft]=useState("Digital skills");
  const [saved,setSaved]=useState("Digital skills");
  const [leave,setLeave]=useState(false);
  const dirty=draft!==saved;
  const visible=records[page-1];
  return <PageFrame width="reading" aria-labelledby="enterprise-nav-title">
    <PageHeader titleId="enterprise-nav-title" title="Enrollment records" breadcrumbs={<Breadcrumbs items={[{id:"home",label:"Home",href:"#home"},{id:"records",label:"Enrollment records",current:true}]}/>}/>
    <Stack className="mt-6">
      <p role="status">Visible record: {visible}</p>
      <Pagination page={page} pageCount={records.length} onPageChange={setPage} label="Enrollment pages"/>
      <DateRangeField start={start} end={end} onStartChange={setStart} onEndChange={setEnd} timezone="Pacific Time" presets={[{id:"november",label:"November 2026",start:"2026-11-01",end:"2026-11-30"},{id:"october",label:"October 2026",start:"2026-10-01",end:"2026-10-31"}]}/>
      <p role="status">Evidence window: {start} to {end}</p>
      <Button type="button" variant="outline" onClick={()=>setEnd("2026-09-01")}>Example: move end before start</Button>
      <Field label="Working title"><Input value={draft} onChange={event=>setDraft(event.target.value)}/></Field>
      {dirty&&<UnsavedChangesNotice/>}
      <Button onClick={()=>setSaved(draft)}>Save draft</Button>
      <Button variant="outline" onClick={()=>dirty?setLeave(true):undefined}>Leave editor</Button>
      <UnsavedChangesDialog open={leave} onStay={()=>setLeave(false)} onDiscard={()=>{setDraft(saved);setLeave(false);}}/>
    </Stack>
  </PageFrame>;
}
export const NavigationInteractive:Story={render:()=> <NavigationAndDrafts/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getByRole("navigation",{name:"Breadcrumb"})).toHaveTextContent("Enrollment records");
  await expect(within(canvas.getByRole("navigation",{name:"Breadcrumb"})).getByText("Enrollment records")).toHaveAttribute("aria-current","page");
  await expect(canvas.getByText("Visible record: Jordan Ellis")).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"Next"}));
  await expect(canvas.getByText("Visible record: Alex Morgan")).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"October 2026"}));
  await expect(canvas.getByText("Evidence window: 2026-10-01 to 2026-10-31")).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"Example: move end before start"}));
  await expect(canvas.getByText("End date must be on or after the start date.")).toBeVisible();
  const title=canvas.getByRole("textbox",{name:"Working title"});
  await userEvent.clear(title);
  await userEvent.type(title,"Updated skills");
  await expect(canvas.getByText("You have unsaved changes.")).toBeVisible();
  await userEvent.click(canvas.getByRole("button",{name:"Leave editor"}));
  await userEvent.click(within(canvas.getByRole("dialog",{name:"Discard unsaved changes?"})).getByRole("button",{name:"Discard changes"}));
  await expect(title).toHaveValue("Digital skills");
  await expect(canvas.queryByText("You have unsaved changes.")).not.toBeInTheDocument();
}};
