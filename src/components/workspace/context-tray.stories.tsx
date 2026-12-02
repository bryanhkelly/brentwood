import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, userEvent, within } from "storybook/test";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { ContextTray } from "./context-tray";

const meta = {id:"04-application-patterns-context-tray", title:"05 Interaction patterns/Context tray",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example(){
  const [open,setOpen]=useState(false);
  const [pending,setPending]=useState(false);
  const [name,setName]=useState("Example record");
  return <div className="p-6">
    <Button onClick={()=>setOpen(true)}>Edit record</Button>
    <ContextTray title="Edit record" open={open} pending={pending} onClose={()=>setOpen(false)}>
      <form onSubmit={event=>{event.preventDefault();setPending(true);}}>
        <Field label="Name"><Input value={name} disabled={pending} onChange={event=>setName(event.target.value)}/></Field>
        <Button className="mt-4" type="submit" loading={pending}>Save changes</Button>
        {pending&&<Button type="button" variant="outline" onClick={()=>setPending(false)}>Complete example save</Button>}
      </form>
    </ContextTray>
  </div>;
}
export const DraftAndPendingDismissal:Story={
  render:()=> <Example/>,
  play:async({canvasElement})=>{
    const canvas=within(canvasElement);
    const trigger=canvas.getByRole("button",{name:"Edit record"});
    await userEvent.click(trigger);
    const tray=canvas.getByRole("dialog",{name:"Edit record"});
    const content=within(tray);
    const field=content.getByRole("textbox",{name:"Name"});
    await userEvent.clear(field);
    await userEvent.type(field,"Updated record");
    await fireEvent.pointerDown(tray,{clientX:-1,clientY:-1});
    await fireEvent.click(tray,{clientX:-1,clientY:-1});
    await expect(tray).toBeVisible();
    await expect(field).toHaveValue("Updated record");
    await userEvent.click(content.getByRole("button",{name:"Save changes"}));
    await expect(tray).toHaveAttribute("aria-busy","true");
    await expect(content.getByRole("button",{name:"Close Edit record"})).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    await expect(tray).toBeVisible();
    await userEvent.click(content.getByRole("button",{name:"Complete example save"}));
    await userEvent.click(content.getByRole("button",{name:"Close Edit record"}));
    await expect(trigger).toHaveFocus();
    await expect(canvas.queryByRole("dialog",{name:"Edit record"})).not.toBeInTheDocument();
  }
};
