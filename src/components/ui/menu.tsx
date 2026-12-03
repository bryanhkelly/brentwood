import {useEffect,useId,useRef,useState,type CSSProperties,type KeyboardEvent} from "react";
import {MoreHorizontal} from "lucide-react";
import {Button} from "./button";
import {cn} from "../../lib/utils";

const floatingStyle:CSSProperties={position:"fixed",inset:"auto",margin:0};

export type MenuItem={id:string;label:string;disabled?:boolean;destructive?:boolean};

function placeMenu(anchor:HTMLElement,popup:HTMLElement){
  const win=anchor.ownerDocument.defaultView;
  if(!win)return;
  const margin=8,gap=4;
  const a=anchor.getBoundingClientRect();
  popup.style.maxWidth=Math.max(0,Math.min(280,win.innerWidth-2*margin))+"px";
  const p=popup.getBoundingClientRect();
  const left=Math.max(margin,Math.min(a.left,win.innerWidth-margin-p.width));
  const below=a.bottom+gap;
  const top=below+p.height<=win.innerHeight-margin?below:Math.max(margin,a.top-gap-p.height);
  popup.style.left=left+"px";
  popup.style.top=top+"px";
}

/** Action menu. Choosing an item reports the id; it does not perform application work. */
export function DropdownMenu({label,items,onSelect,disabled=false,iconOnly=false}:{
  label:string;items:readonly MenuItem[];onSelect:(id:string)=>void;disabled?:boolean;iconOnly?:boolean;
}){
  const menuId=useId();
  const trigger=useRef<HTMLButtonElement>(null);
  const popup=useRef<HTMLDivElement>(null);
  const itemRefs=useRef<Array<HTMLButtonElement|null>>([]);
  const itemsRef=useRef(items);
  itemsRef.current=items;
  const [open,setOpen]=useState(false);
  const enabled=items.map((item,index)=>({item,index})).filter(entry=>!entry.item.disabled);
  function hide(restore=true){
    const p=popup.current;
    if(p?.matches(":popover-open"))p.hidePopover();
    setOpen(false);
    if(restore)trigger.current?.focus();
  }
  function move(from:number,direction:1|-1){
    if(!enabled.length)return;
    const current=enabled.findIndex(entry=>entry.index===from);
    const next=enabled[(current+direction+enabled.length)%enabled.length]!;
    itemRefs.current[next.index]?.focus();
  }
  useEffect(()=>{
    const a=trigger.current,p=popup.current;
    if(!a||!p)return;
    let stop:(()=>void)|undefined;
    const toggle=()=>{
      const visible=p.matches(":popover-open");
      setOpen(visible);
      stop?.();stop=undefined;
      if(!visible)return;
      const update=()=>placeMenu(a,p);
      update();
      const observer=new ResizeObserver(update);
      observer.observe(a);observer.observe(p);
      const win=a.ownerDocument.defaultView;
      win?.addEventListener("resize",update);
      win?.addEventListener("scroll",update,true);
      stop=()=>{observer.disconnect();win?.removeEventListener("resize",update);win?.removeEventListener("scroll",update,true);};
      const first=itemsRef.current.findIndex(item=>!item.disabled);
      if(first>=0)itemRefs.current[first]?.focus();
    };
    const outside=(event:Event)=>{
      if(!p.matches(":popover-open"))return;
      const path=event.composedPath();
      if(path.includes(p)||path.includes(a))return;
      if(p.matches(":popover-open"))p.hidePopover();
      setOpen(false);
    };
    p.addEventListener("toggle",toggle);
    const doc=a.ownerDocument;
    doc.addEventListener("pointerdown",outside,true);
    doc.addEventListener("focusin",outside,true);
    return ()=>{stop?.();p.removeEventListener("toggle",toggle);doc.removeEventListener("pointerdown",outside,true);doc.removeEventListener("focusin",outside,true);if(p.matches(":popover-open"))p.hidePopover();};
  },[]);
  function onMenuKey(event:KeyboardEvent<HTMLDivElement>){
    const index=itemRefs.current.findIndex(node=>node===event.target);
    if(event.key==="Escape"){event.preventDefault();event.stopPropagation();hide();return;}
    if(event.key==="ArrowDown"){event.preventDefault();move(index,1);}
    if(event.key==="ArrowUp"){event.preventDefault();move(index,-1);}
    if(event.key==="Home"){event.preventDefault();const first=enabled[0];if(first)itemRefs.current[first.index]?.focus();}
    if(event.key==="End"){event.preventDefault();const last=enabled[enabled.length-1];if(last)itemRefs.current[last.index]?.focus();}
  }
  return <>
    <Button ref={trigger} type="button" variant="outline" size={iconOnly?"icon":"default"} disabled={disabled}
      aria-label={iconOnly?label:undefined} aria-haspopup="menu" aria-expanded={open} aria-controls={menuId} popoverTarget={menuId}>
      {iconOnly?<MoreHorizontal aria-hidden="true"/>:label}
    </Button>
    <div ref={popup} id={menuId} popover="auto" role="menu" aria-label={label} style={floatingStyle} onKeyDown={onMenuKey}
      className="min-w-44 border border-input bg-popover p-1 text-popover-foreground shadow-md">
      {items.map((item,index)=><button key={item.id} ref={node=>{itemRefs.current[index]=node;}} type="button" role="menuitem"
        disabled={item.disabled} tabIndex={-1}
        className={cn("flex min-h-11 w-full items-center px-3 text-left text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:text-muted-foreground",item.destructive?"text-destructive":"text-foreground")}
        onClick={()=>{onSelect(item.id);hide();}}>
        {item.label}
      </button>)}
    </div>
  </>;
}

/** Icon trigger for secondary actions that should not compete with the primary command. */
export function OverflowMenu({label="More actions",items,onSelect,disabled}:{label?:string;items:readonly MenuItem[];onSelect:(id:string)=>void;disabled?:boolean}){
  return <DropdownMenu label={label} items={items} onSelect={onSelect} disabled={disabled} iconOnly/>;
}
