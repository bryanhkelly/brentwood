import {useEffect,useId,useMemo,useRef,useState,type CSSProperties} from "react";
import {fieldControlClasses,standardControlHeight,textEntryClasses} from "./control-styles";
import {cn} from "../../lib/utils";

const floatingStyle:CSSProperties={position:"fixed",inset:"auto",margin:0,width:"max-content",minWidth:"16rem",maxWidth:"min(24rem,calc(100vw - 1rem))"};

export type ComboboxOption={value:string;label:string;description?:string;disabled?:boolean};

function placeList(anchor:HTMLElement,popup:HTMLElement){
  const win=anchor.ownerDocument.defaultView;
  if(!win)return;
  const margin=8,gap=4;
  const a=anchor.getBoundingClientRect();
  popup.style.width=Math.max(a.width,200)+"px";
  const p=popup.getBoundingClientRect();
  const left=Math.max(margin,Math.min(a.left,win.innerWidth-margin-p.width));
  const below=a.bottom+gap;
  const top=below+p.height<=win.innerHeight-margin?below:Math.max(margin,a.top-gap-p.height);
  popup.style.left=left+"px";
  popup.style.top=top+"px";
}

/** Single-value searchable combobox. The caller owns the selected value. */
export function Combobox({id,options,value,onValueChange,placeholder="Search",emptyMessage="No matching options",disabled,required,"aria-invalid":invalid,"aria-describedby":describedBy}:{
  id?:string;options:readonly ComboboxOption[];value:string;onValueChange:(value:string)=>void;placeholder?:string;emptyMessage?:string;disabled?:boolean;required?:boolean;"aria-invalid"?:boolean|"true"|"false";"aria-describedby"?:string;
}){
  const generatedId=useId();
  const inputId=id??generatedId;
  const listId=useId();
  const anchor=useRef<HTMLDivElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const popup=useRef<HTMLUListElement>(null);
  const selected=options.find(option=>option.value===value);
  const [query,setQuery]=useState("");
  const [open,setOpen]=useState(false);
  const [active,setActive]=useState(0);
  const skipFocus=useRef(false);
  const matches=useMemo(()=>{
    const needle=query.trim().toLowerCase();
    return options.filter(option=>!needle||option.label.toLowerCase().includes(needle)||option.description?.toLowerCase().includes(needle));
  },[options,query]);
  function openList(nextQuery:string){
    setQuery(nextQuery);
    setOpen(true);
    setActive(0);
    const p=popup.current;
    if(p&&typeof p.showPopover==="function"&&!p.matches(":popover-open"))p.showPopover();
  }
  function closeList(){
    const p=popup.current;
    if(p?.matches(":popover-open"))p.hidePopover();
    setOpen(false);
    setQuery("");
  }
  function choose(option:ComboboxOption){
    if(disabled||option.disabled)return;
    onValueChange(option.value);
    closeList();
    const field=input.current;
    if(field&&field.ownerDocument.activeElement!==field){skipFocus.current=true;field.focus();}
  }
  useEffect(()=>{
    const field=input.current;
    if(!field)return;
    field.setCustomValidity(required&&!value?"Select an option.":"");
  },[required,value]);
  useEffect(()=>{if(disabled)closeList();},[disabled]);
  useEffect(()=>{
    const a=anchor.current,p=popup.current;
    if(!a||!p)return;
    if(!open){if(p.matches(":popover-open"))p.hidePopover();return;}
    if(!p.matches(":popover-open"))p.showPopover();
    placeList(a,p);
    const doc=a.ownerDocument;
    const win=a.ownerDocument.defaultView;
    const place=()=>placeList(a,p);
    const outside=(event:Event)=>{
      if(!p.matches(":popover-open"))return;
      const path=event.composedPath();
      if(path.includes(p)||path.includes(a))return;
      if(p.matches(":popover-open"))p.hidePopover();
      setOpen(false);
      setQuery("");
    };
    doc.addEventListener("focusin",outside,true);
    doc.addEventListener("pointerdown",outside,true);
    win?.addEventListener("scroll",place,true);
    win?.addEventListener("resize",place);
    return ()=>{
      doc.removeEventListener("focusin",outside,true);
      doc.removeEventListener("pointerdown",outside,true);
      win?.removeEventListener("scroll",place,true);
      win?.removeEventListener("resize",place);
    };
  },[open,matches.length,query]);
  const activeOption=matches[active];
  return <div ref={anchor} className="relative min-w-0">
    <input ref={input} id={inputId} role="combobox" aria-required={required||undefined} disabled={disabled} aria-invalid={invalid||undefined} aria-describedby={describedBy}
      aria-expanded={open} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={open&&activeOption?listId+"-"+activeOption.value:undefined}
      className={cn("flex w-full",standardControlHeight,fieldControlClasses,textEntryClasses)}
      placeholder={placeholder} value={open?query:selected?.label??""}
      onChange={event=>openList(event.target.value)}
      onPointerDown={()=>{if(!open)openList("");}}
      onFocus={()=>{if(skipFocus.current){skipFocus.current=false;return;}openList("");}}
      onKeyDown={event=>{
        if(event.key==="ArrowDown"){event.preventDefault();if(!open)openList(query);else setActive(index=>Math.min(matches.length-1,index+1));}
        if(event.key==="ArrowUp"){event.preventDefault();setActive(index=>Math.max(0,index-1));}
        if(event.key==="Enter"&&open&&activeOption&&!activeOption.disabled){event.preventDefault();choose(activeOption);}
        if(event.key==="Escape"&&open){event.preventDefault();event.stopPropagation();closeList();}
      }}/>
    <ul ref={popup} id={listId} role="listbox" popover="manual" style={floatingStyle}
      className="max-h-60 overflow-auto border border-input bg-popover p-1 text-popover-foreground shadow-md">
      {matches.length===0?<li className="px-3 py-2 text-sm text-muted-foreground" role="presentation">{emptyMessage}</li>:matches.map((option,index)=><li key={option.value} id={listId+"-"+option.value} role="option" aria-selected={option.value===value} aria-disabled={option.disabled||undefined}
        className={cn("flex min-h-11 cursor-pointer flex-col justify-center px-3 py-2 text-sm",index===active&&"bg-selection-surface text-selection",option.disabled&&"cursor-not-allowed text-muted-foreground")}
        onMouseEnter={()=>setActive(index)}
        onPointerDown={event=>{event.preventDefault();choose(option);}}>
        <span className="font-medium">{option.label}</span>
        {option.description&&<span className="text-xs text-muted-foreground">{option.description}</span>}
      </li>)}
    </ul>
  </div>;
}
