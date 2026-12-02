import {useState} from "react";
import type {Meta,StoryObj} from "@storybook/react-vite";
import {expect,userEvent,within} from "storybook/test";
import {ActionFooter,Button,Field,Inline,Input,MasterDetailListItem,PageFrame,PageHeader,Stack,StudioLayout,Textarea,Typography,WorkspaceNotice} from "../index";

const meta={title:"06 Page archetypes/Editor studio",parameters:{layout:"fullscreen"}} satisfies Meta;
export default meta;
type Story=StoryObj<typeof meta>;
const initial=[{id:"intro",title:"Introduction",body:"Review the source before sharing a claim."},{id:"activity",title:"Practice activity",body:"Explain how to check supporting evidence."}];
function Editor(){
  const [items,setItems]=useState(initial);
  const [selected,setSelected]=useState("intro");
  const [saved,setSaved]=useState(initial);
  const item=items.find(value=>value.id===selected)!;
  const index=items.indexOf(item);
  const dirty=JSON.stringify(items)!==JSON.stringify(saved);
  const [notice,setNotice]=useState("");
  const [invalid,setInvalid]=useState(false);
  function update(field:"title"|"body",value:string){
    setItems(previous=>previous.map(entry=>entry.id===selected?{...entry,[field]:value}:entry));setNotice("");setInvalid(false);
  }
  function move(offset:number){
    const next=index+offset;
    if(next<0||next>=items.length)return;
    const ordered=[...items];
    ordered.splice(index,1);ordered.splice(next,0,item);
    setItems(ordered);setNotice("");
  }
  return <PageFrame width="wide" aria-labelledby="editor-title">
    <PageHeader titleId="editor-title" title="Learning content editor" eyebrow="Example authoring" subtitle="Edit and order supplied learning content. Saving a draft does not publish it."/>
    <div className="mt-6">
      {notice&&<WorkspaceNotice className="mb-4" tone="success">{notice}</WorkspaceNotice>}
      <StudioLayout navigationLabel="Content sections" canvasLabel="Content editor" inspectorLabel="Content preview"
        navigation={<Stack>
          <Typography as="h2" variant="subheading">Content sections</Typography>
          <ul>{items.map(entry=><li key={entry.id}><MasterDetailListItem title={entry.title||"Untitled section"} selected={entry.id===selected} onSelect={()=>{setSelected(entry.id);setInvalid(false);}}/></li>)}</ul>
          <Inline><Button variant="outline" size="sm" disabled={index===0} onClick={()=>move(-1)}>Move up</Button>
            <Button variant="outline" size="sm" disabled={index===items.length-1} onClick={()=>move(1)}>Move down</Button></Inline>
        </Stack>}
        canvas={<Stack gap="relaxed">
          <Typography as="h2" variant="section">Edit section</Typography>
          <Field label="Section title" required error={invalid&&!item.title.trim()?"Enter a section title.":undefined}><Input value={item.title} onChange={event=>update("title",event.target.value)}/></Field>
          <Field label="Learning content"><Textarea rows={6} value={item.body} onChange={event=>update("body",event.target.value)}/></Field>
        </Stack>}
        inspector={<Stack><Typography as="h2" variant="subheading">Preview</Typography><Typography as="h3" variant="section">{item.title||"Untitled section"}</Typography><Typography as="p" variant="reading">{item.body}</Typography></Stack>}
        footer={<ActionFooter layout="inline"><Button disabled={!dirty} onClick={()=>{
          const bad=items.find(entry=>!entry.title.trim());
          if(bad){setSelected(bad.id);setInvalid(true);return;}
          setSaved(items);setNotice("Example content draft saved.");
        }}>Save draft</Button><Button variant="outline" disabled={!dirty} onClick={()=>{setItems(saved);setNotice("");setInvalid(false);}}>Discard changes</Button></ActionFooter>}/>
    </div>
  </PageFrame>;
}
export const Interactive:Story={render:()=> <Editor/>,play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  const navigation=within(canvas.getByRole("region",{name:"Content sections"}));
  await userEvent.click(navigation.getByRole("button",{name:"Practice activity"}));
  const title=canvas.getByRole("textbox",{name:/Section title/});
  await userEvent.clear(title);await userEvent.type(title,"Evidence practice");
  await expect(within(canvas.getByRole("complementary",{name:"Content preview"})).getByRole("heading",{name:"Evidence practice"})).toBeVisible();
  await userEvent.click(navigation.getByRole("button",{name:"Move up"}));
  await expect(navigation.getAllByRole("listitem")[0]).toHaveTextContent("Evidence practice");
  await userEvent.click(canvas.getByRole("button",{name:"Save draft"}));
  await expect(canvas.getByRole("status")).toHaveTextContent("Example content draft saved.");
  await expect(canvas.getByRole("button",{name:"Save draft"})).toBeDisabled();
}};
export const VisualReview:Story={render:()=> <Editor/>};
