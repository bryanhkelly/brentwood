import {Field} from "./field";
import {Input} from "./input";
import {Button} from "./button";
import {Inline} from "./layout";

export type DateRangePreset={id:string;label:string;start:string;end:string};

/** Native start and end dates. Timezone labels are displayed, not converted. */
export function DateRangeField({start,end,onStartChange,onEndChange,startLabel="Start date",endLabel="End date",timezone,presets,groupLabel="Date range"}:{
  start:string;end:string;onStartChange:(value:string)=>void;onEndChange:(value:string)=>void;startLabel?:string;endLabel?:string;timezone?:string;presets?:readonly DateRangePreset[];groupLabel?:string;
}){
  const invalid=Boolean(start&&end&&end<start);
  const active=presets?.find(preset=>preset.start===start&&preset.end===end);
  return <fieldset className="min-w-0 space-y-3">
    <legend className="text-sm font-semibold">{groupLabel}</legend>
    {presets&&presets.length>0&&<Inline>{presets.map(preset=><Button key={preset.id} type="button" size="sm" variant={active?.id===preset.id?"outline-selected":"outline"} aria-pressed={active?.id===preset.id} onClick={()=>{onStartChange(preset.start);onEndChange(preset.end);}}>{preset.label}</Button>)}</Inline>}
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={startLabel}><Input type="date" value={start} aria-invalid={invalid||undefined} onChange={event=>onStartChange(event.target.value)}/></Field>
      <Field label={endLabel}><Input type="date" value={end} aria-invalid={invalid||undefined} onChange={event=>onEndChange(event.target.value)}/></Field>
    </div>
    {invalid&&<p role="alert">End date must be on or after the start date.</p>}
    {timezone&&<p className="text-sm text-muted-foreground">Dates use {timezone}. This control does not convert timezones.</p>}
  </fieldset>;
}
