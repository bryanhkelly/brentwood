import {useEffect,useId,useMemo,useRef,useState} from "react";
import {X} from "lucide-react";
import {Button} from "./button";
import type {ComboboxOption} from "./combobox";
import {fieldControlClasses,textEntryClasses} from "./control-styles";
import {cn} from "../../lib/utils";

/** Multiple selection with a visible selected set. Values are caller-owned. */
export function Multiselect({id,options,value,onValueChange,placeholder="Search options",disabled,required,"aria-invalid":invalid,"aria-describedby":describedBy}:{
  id?:string;options:readonly ComboboxOption[];value:readonly string[];onValueChange:(value:string[])=>void;placeholder?:string;disabled?:boolean;required?:boolean;"aria-invalid"?:boolean|"true"|"false";"aria-describedby"?:string;
}){
  const generatedId=useId();
  const inputId=id??generatedId;
  const listId=useId();
  const root=useRef<HTMLDivElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const [query,setQuery]=useState("");
  const [open,setOpen]=useState(false);
  const [active,setActive]=useState(0);
  const selected=options.filter(option=>value.includes(option.value));
  const matches=useMemo(()=>{
    const needle=query.trim().toLowerCase();
    return options.filter(option=>!needle||option.label.toLowerCase().includes(needle));
  },[options,query]);
  const activeOption=matches[active];
  function close(){setOpen(false);setQuery("");}
  function toggle(option:ComboboxOption){
    if(disabled||option.disabled)return;
    onValueChange(value.includes(option.value)?value.filter(item=>item!==option.value):[...value,option.value]);
  }
  useEffect(()=>{
    const field=input.current;
    if(!field)return;
    field.setCustomValidity(required&&value.length===0?"Select at least one option.":"");
  },[required,value]);
  useEffect(()=>{if(disabled)close();},[disabled]);
  useEffect(()=>{
    if(!open)return;
    const node=root.current;
    if(!node)return;
    const doc=node.ownerDocument;
    const outside=(event:Event)=>{
      if(event.composedPath().includes(node))return;
      setOpen(false);
      setQuery("");
    };
    doc.addEventListener("focusin",outside,true);
    doc.addEventListener("pointerdown",outside,true);
    return ()=>{doc.removeEventListener("focusin",outside,true);doc.removeEventListener("pointerdown",outside,true);};
  },[open]);
  return <div ref={root} className="min-w-0 space-y-2">
    {selected.length>0&&<ul aria-label="Selected options" className="flex flex-wrap gap-2">{selected.map(option=><li key={option.value}>
      <span className="inline-flex min-h-9 items-center gap-1 border border-selection bg-selection-surface px-2 text-sm text-selection">{option.label}
        <Button type="button" variant="ghost" size="icon" className="size-11" aria-label={"Remove "+option.label} disabled={disabled} onClick={()=>{if(!disabled)onValueChange(value.filter(item=>item!==option.value));}}><X aria-hidden="true"/></Button>
      </span>
    </li>)}</ul>}
    <input ref={input} id={inputId} role="combobox" aria-required={required||undefined} disabled={disabled} aria-invalid={invalid||undefined} aria-describedby={describedBy}
      aria-expanded={open} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={open&&activeOption?listId+"-"+activeOption.value:undefined}
      placeholder={placeholder} value={query}
      className={cn("flex min-h-11 w-full",fieldControlClasses,textEntryClasses)}
      onChange={event=>{setQuery(event.target.value);setOpen(true);setActive(0);}}
      onPointerDown={()=>{if(!disabled)setOpen(true);}}
      onFocus={()=>{setOpen(true);setActive(0);}}
      onKeyDown={event=>{
        if(event.key==="ArrowDown"){event.preventDefault();setOpen(true);setActive(index=>Math.min(matches.length-1,index+1));}
        if(event.key==="ArrowUp"){event.preventDefault();setOpen(true);setActive(index=>Math.max(0,index-1));}
        if(event.key==="Enter"&&open&&activeOption&&!activeOption.disabled){event.preventDefault();toggle(activeOption);}
        if(event.key==="Escape"&&open){event.preventDefault();close();}
      }}/>
    {open&&<ul id={listId} role="listbox" aria-multiselectable="true" className="max-h-60 overflow-auto border border-input bg-popover p-1 shadow-md">
      {matches.length===0?<li className="px-3 py-2 text-sm text-muted-foreground" role="presentation">No matching options</li>:matches.map((option,index)=>{
        const isSelected=value.includes(option.value);
        return <li key={option.value} id={listId+"-"+option.value} role="option" aria-selected={isSelected} aria-disabled={option.disabled||undefined}
          className={cn("flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm",index===active&&"bg-selection-surface text-selection",isSelected&&index!==active&&"text-selection",option.disabled&&"cursor-not-allowed text-muted-foreground")}
          onMouseEnter={()=>setActive(index)}
          onPointerDown={event=>{event.preventDefault();toggle(option);}}>
          <span aria-hidden="true" className={cn("flex size-4 items-center justify-center border",isSelected?"border-selection bg-selection text-selection-foreground":"border-input bg-card")}>{isSelected?"✓":""}</span>
          {option.label}
        </li>;
      })}
    </ul>}
  </div>;
}
