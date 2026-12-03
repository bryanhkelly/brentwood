import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import "@becomuna/design-system/styles.css";
import {ProductShell,ProductContextSwitcher,ProductIcon,PageFrame,PageHeader,Stack,Field,Input,DirectoryTable,ContextTray,ActionFooter,Button,StatusBadge,type ProductContextState,type DirectoryColumn} from "@becomuna/design-system";
type Row={id:string;name:string};
const columns:readonly DirectoryColumn<Row>[]=[{id:"name",title:"Name",render:row=>row.name}];
function App(){
 const [scope,setScope]=useState("north"),[rows,setRows]=useState<Row[]>([{id:"1",name:"Digital skills"}]);
 const [draft,setDraft]=useState<Row|null>(null);
 const [route,setRoute]=useState("programs");
 const state:ProductContextState={kind:"idle"};
 return <ProductShell groups={[{id:"work",items:[{id:"programs",label:"Programs",href:"/programs",icon:<ProductIcon name="program"/>,current:route==="programs"}]}]}
 onNavigate={(item,event)=>{event.preventDefault();setRoute(item.id);}}
 context={<ProductContextSwitcher label="Switch site" options={[{id:"north",label:"North site"},{id:"west",label:"West site"}]} value={scope} onChange={setScope} state={state}/>}>
 <PageFrame aria-labelledby="title"><PageHeader titleId="title" title="Program administration" actions={<StatusBadge>Draft</StatusBadge>}/>
 <Stack><DirectoryTable label="Programs" caption="Example records" rows={rows} rowKey={r=>r.id} columns={columns} rowActions={[{id:"edit",label:r=>"Edit "+r.name,allowed:()=>true,onClick:r=>setDraft({...r})}]}/>
 <ContextTray title="Edit program" open={!!draft} onClose={()=>setDraft(null)}>{draft&&<form onSubmit={e=>{e.preventDefault();setRows(prev=>prev.map(r=>r.id===draft.id?draft:r));setDraft(null);}}>
  <Field label="Program name" required><Input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></Field>
  <ActionFooter><Button type="submit" disabled={!draft.name.trim()}>Save changes</Button><Button variant="outline" onClick={()=>setDraft(null)}>Cancel</Button></ActionFooter>
 </form>}</ContextTray></Stack></PageFrame></ProductShell>;
}
createRoot(document.getElementById("root")!).render(<App/>);
