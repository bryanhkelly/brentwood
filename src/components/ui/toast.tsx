import {X} from "lucide-react";
import {Button} from "./button";
import {statusAppearance,standardIconClass,type StatusTone} from "./status-appearance";
import {cn} from "../../lib/utils";

export type ToastMessage={id:string;title:string;description?:string;tone?:StatusTone};

/** Transient confirmation region. Mounting a toast is the caller's signal that the outcome happened. */
export function ToastRegion({toasts,onDismiss,label="Notifications"}:{toasts:readonly ToastMessage[];onDismiss:(id:string)=>void;label?:string}){
  if(!toasts.length)return null;
  return <div role="group" aria-label={label} className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
    {toasts.map(toast=>{
      const tone=toast.tone??"info";
      const appearance=statusAppearance[tone];
      const Icon=appearance.icon;
      return <div key={toast.id} role={tone==="danger"?"alert":"status"} className={cn("pointer-events-auto flex items-start gap-3 border p-4 text-sm shadow-md",appearance.surface)}>
        <Icon aria-hidden="true" className={cn("mt-0.5",standardIconClass,appearance.ink)}/>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{toast.title}</p>
          {toast.description&&<p className="mt-1 leading-6">{toast.description}</p>}
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label={"Dismiss "+toast.title} onClick={()=>onDismiss(toast.id)}><X aria-hidden="true"/></Button>
      </div>;
    })}
  </div>;
}
