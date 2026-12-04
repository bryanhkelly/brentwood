import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { RichContentEditor, RichContent, DocumentRevisionComparison, Stack, type ContentBlock } from "../../index";
const meta={title:"03 Components/Rich content",parameters:{layout:"padded"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
const initial:ContentBlock[]=[{id:"1",kind:"paragraph",text:"Compare supporting evidence."},{id:"2",kind:"quote",text:"Check the source before sharing."}];
function Example(){
 const [blocks,setBlocks]=useState(initial);
 return <Stack className="max-w-2xl"><RichContentEditor blocks={blocks} onChange={setBlocks} createId={()=>crypto.randomUUID()}/><RichContent blocks={blocks} label="Learner preview"/></Stack>;
}
export const VisualReview:Story={render:()=> <Example/>};
export const EditAndReorder:Story={render:()=> <Example/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await userEvent.click(canvas.getByRole("button",{name:"Add content block"}));
 await userEvent.selectOptions(canvas.getByLabelText("Block 3 type"),"heading");
 await userEvent.type(canvas.getByLabelText("Block 3 text"),"Review sources");
 await userEvent.click(within(canvas.getByRole("group",{name:"Block 3 formatting"})).getByRole("button",{name:"Bold"}));
 await userEvent.click(canvas.getByRole("button",{name:"Move up block 3"}));
 const preview=within(canvas.getByRole("region",{name:"Learner preview"}));
 await expect(preview.getByRole("heading",{name:"Review sources"})).toBeVisible();
 await expect(canvas.getByLabelText("Block 2 text")).toHaveValue("Review sources");
 await userEvent.click(canvas.getByRole("button",{name:"Remove block 2"}));
 await expect(preview.queryByRole("heading",{name:"Review sources"})).not.toBeInTheDocument();
}};
export const SafeRendering:Story={render:()=> <RichContent blocks={[
 {id:"1",kind:"paragraph",text:"<script>alert(1)</script>"},
 {id:"2",kind:"link",text:"Unsafe link",href:"javascript:alert(1)"},
 {id:"3",kind:"link",text:"Safe reference",href:"https://example.org"},
 {id:"4",kind:"disclosure",title:"More information",text:"Supporting evidence"},
 {id:"5",kind:"numberedList",text:"First step\nSecond step"}
]}/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvas.getByText("<script>alert(1)</script>")).toBeVisible();
 await expect(canvasElement.querySelector("script")).toBeNull();
 await expect(canvas.queryByRole("link",{name:"Unsafe link"})).not.toBeInTheDocument();
 await expect(canvas.getByRole("link",{name:"Safe reference"})).toHaveAttribute("href","https://example.org/");
 await userEvent.click(canvas.getByText("More information"));
 await expect(canvas.getByText("Supporting evidence")).toBeVisible();
}};
export const RevisionComparison:Story={render:()=> <DocumentRevisionComparison before={{id:"1",label:"Version 1",status:"superseded",blocks:initial}} after={{id:"2",label:"Version 2",status:"published",blocks:[{id:"1",kind:"paragraph",text:"Compare multiple independent sources."}]}}/>};
export const ReadOnly:Story={render:()=> <RichContentEditor blocks={initial} onChange={()=>{}} createId={()=>"unused"} readOnly/>,play:async({canvasElement})=>{
 const canvas=within(canvasElement);
 await expect(canvas.queryByRole("button",{name:"Add content block"})).not.toBeInTheDocument();
 await expect(canvas.getByText("Compare supporting evidence.")).toBeVisible();
}};
export const KeyboardDeletion:Story={render:()=> <Example/>,play:async({canvasElement})=>{
 const c=within(canvasElement);
 c.getByRole("button",{name:"Remove block 1"}).focus();
 await userEvent.keyboard("{Enter}");
 await expect(c.getByRole("button",{name:"Remove block 1"})).toHaveFocus();
 await expect(c.getByLabelText("Block 1 text")).toHaveValue("Check the source before sharing.");
 await userEvent.keyboard("{Enter}");
 await expect(c.getByRole("button",{name:"Add content block"})).toHaveFocus();
 await expect(c.queryByRole("button",{name:"Remove block 1"})).not.toBeInTheDocument();
}};
