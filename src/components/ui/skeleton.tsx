import {cn} from "../../lib/utils";

/** Non-interactive placeholder while the caller is loading. It does not imply data or success. */
export function Skeleton({label="Loading",className}:{label?:string;className?:string}){
  return <div role="status" aria-busy="true" aria-label={label} className={cn("space-y-2",className)}>
    <span className="sr-only">{label}</span>
    <span className="block h-4 w-full animate-pulse bg-muted"/>
    <span className="block h-4 w-4/5 animate-pulse bg-muted"/>
    <span className="block h-4 w-2/3 animate-pulse bg-muted"/>
  </div>;
}
