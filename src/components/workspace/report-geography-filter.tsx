import {Field} from "../ui/field";
import {Select} from "../ui/select";
export type GeographyOption={id:string;label:string;group:string};
/** Supplied scope options only; never broadens reporting authorization. */
export function ReportGeographyFilter({value,options,onChange,basis,disabled=false,loading=false,error}:{
 value:string;options:readonly GeographyOption[];onChange:(value:string)=>void;
 basis:string;disabled?:boolean;loading?:boolean;error?:string;
}){
 const unavailable=value!==""&&!options.some(option=>option.id===value);
 return <Field label="Delivery geography" description={loading?"Loading authorized geography…":unavailable?"Selected geography is unavailable. Choose another authorized geography.":basis} error={error}>
  <Select value={value} disabled={disabled||loading||!!error} onChange={e=>onChange(e.target.value)}>
   <option value="">All authorized geographies</option>
   {unavailable&&<option value={value}>Selected geography unavailable</option>}
   {[...new Set(options.map(option=>option.group))].map(group=><optgroup key={group} label={group}>
    {options.filter(option=>option.group===group).map(option=><option key={option.id} value={option.id}>{option.label}</option>)}
   </optgroup>)}
  </Select>
 </Field>;
}
