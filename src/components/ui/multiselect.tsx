import {useId,useMemo,useState} from "react";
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
  const [query,setQuery]=useState("");
  const [open,setOpen]=useState(false);
  const selected=options.filter(option=>value.includes(option.value));
  const matches=useMemo(()=>{
    const needle=query.trim().toLowerCase();
    return options.filter(option=>!needle||option.label.toLowerCase().includes(needle));
  },[options,query]);
  function toggle(option:ComboboxOption){
    if(option.disabled)return;
    onValueChange(value.includes(option.value)?value.filter(item=>item!==option.value):[...value,option.value]);
  }
  return <div className="min-w-0 space-y-2">
    {selected.length>0&&<ul aria-label="Selected options" className="flex flex-wrap gap-2">{selected.map(option=><li key={option.value}>
      <span className="inline-flex min-h-9 items-center gap-1 border border-selection bg-selection-surface px-2 text-sm text-selection">{option.label}
        <Button type="button" variant="ghost" size="sm" aria-label={"Remove "+option.label} disabled={disabled} onClick={()=>onValueChange(value.filter(item=>item!==option.value))}><X aria-hidden="true"/></Button>
      </span>
    </li>)}</ul>}
    <input id={inputId} role="combobox" required={required} disabled={disabled} aria-invalid={invalid||undefined} aria-describedby={describedBy}
      aria-expanded={open} aria-controls={listId} aria-autocomplete="list" placeholder={placeholder} value={query}
      className={cn("flex min-h-11 w-full",fieldControlClasses,textEntryClasses)}
      onChange={event=>{setQuery(event.target.value);setOpen(true);}}
      onFocus={()=>setOpen(true)}
      onKeyDown={event=>{if(event.key==="Escape"){event.preventDefault();setOpen(false);setQuery("");}}}/>
    {open&&<ul id={listId} role="listbox" aria-multiselectable="true" className="max-h-60 overflow-auto border border-input bg-popover p-1 shadow-md">
      {matches.length===0?<li className="px-3 py-2 text-sm text-muted-foreground" role="presentation">No matching options</li>:matches.map(option=>{
        const isSelected=value.includes(option.value);
        return <li key={option.value} role="option" aria-selected={isSelected} aria-disabled={option.disabled||undefined}
          className={cn("flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm",isSelected&&"bg-selection-surface text-selection",option.disabled&&"cursor-not-allowed text-muted-foreground")}
          onMouseDown={event=>{event.preventDefault();toggle(option);}}>
          <span aria-hidden="true" className={cn("flex size-4 items-center justify-center border",isSelected?"border-selection bg-selection text-selection-foreground":"border-input bg-card")}>{isSelected?"✓":""}</span>
          {option.label}
        </li>;
      })}
    </ul>}
  </div>;
}
