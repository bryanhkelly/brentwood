import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, EmptyState, QueryState, Stack, WorkspaceNotice } from "../../index";

const meta = {id:"04-application-patterns-feedback-and-recovery", title:"05 Interaction patterns/Feedback and recovery", parameters:{layout:"padded"} } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function RecoveryExample(){
  const [state,setState]=useState<"error"|"retrying"|"ready">("error");
  return <Stack>
    <QueryState error={state!=="ready"?"The records could not be loaded.":undefined}
      retrying={state==="retrying"} retryLabel="Retry loading records" retryingLabel="Loading records…"
      onRetry={()=>setState("retrying")}>
      <p>Records loaded.</p>
    </QueryState>
    {state==="retrying"&&<Button onClick={()=>setState("ready")}>Complete example request</Button>}
  </Stack>;
}
export const Recovery:Story={
  render:()=> <RecoveryExample/>,
  play:async({canvasElement})=>{
    const canvas=within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent("The records could not be loaded.");
    await userEvent.click(canvas.getByRole("button",{name:"Retry loading records"}));
    const pending=canvas.getByRole("button",{name:"Loading records…"});
    await expect(pending).toBeDisabled();
    await expect(pending).toHaveAttribute("aria-busy","true");
    await userEvent.click(canvas.getByRole("button",{name:"Complete example request"}));
    await expect(canvas.getByText("Records loaded.")).toBeVisible();
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
  }
};
export const DefaultAndEmpty:Story={
  render:()=> <Stack>
    <QueryState loading={true}><p>Not displayed</p></QueryState>
    <QueryState error={true}/>
    <QueryState isEmpty/>
    <EmptyState kind="matches" description="Try changing the filters." actions={<Button variant="outline">Clear filters</Button>}/>
    <WorkspaceNotice tone="attention" announcement="off">Review the instructions before continuing.</WorkspaceNotice>
  </Stack>,
  play:async({canvasElement})=>{
    const canvas=within(canvasElement);
    const loading=canvas.getByRole("status");
    await expect(loading).toHaveTextContent("Loading…");
    await expect(loading).toHaveStyle({borderTopWidth:"1px",borderTopStyle:"solid"});
    await expect(loading.querySelector("svg")).toHaveAttribute("aria-hidden","true");
    await expect(canvas.getByRole("alert")).toHaveTextContent("Unable to load content.");
    await expect(canvas.getByText("No records yet")).toBeVisible();
    await expect(canvas.getByText("No matching records")).toBeVisible();
    await expect(canvas.queryByText("Not displayed")).not.toBeInTheDocument();
  }
};
