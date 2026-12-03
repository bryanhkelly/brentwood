import {Button} from "./button";

function pages(page:number,pageCount:number):(number|"gap")[]{
  if(pageCount<=7)return Array.from({length:pageCount},(_,index)=>index+1);
  const window=new Set([1,pageCount,page-1,page,page+1].filter(item=>item>=1&&item<=pageCount));
  const ordered=[...window].sort((a,b)=>a-b);
  const result:(number|"gap")[]=[];
  for(const [index,item] of ordered.entries()){
    const previous=ordered[index-1];
    if(previous&&item-previous>1)result.push("gap");
    result.push(item);
  }
  return result;
}

/** Page navigation for a caller-owned record window. Page numbers are 1-based. */
export function Pagination({page,pageCount,onPageChange,label="Pagination"}:{page:number;pageCount:number;onPageChange:(page:number)=>void;label?:string}){
  const safeCount=Math.max(1,pageCount);
  const safePage=Math.min(Math.max(1,page),safeCount);
  return <nav aria-label={label} className="flex flex-wrap items-center gap-2">
    <Button type="button" variant="outline" size="sm" className="min-h-11 min-w-11" disabled={safePage<=1} onClick={()=>onPageChange(safePage-1)}>Previous</Button>
    {pages(safePage,safeCount).map((item,index)=>item==="gap"
      ?<span key={"gap-"+index} aria-hidden="true" className="px-1 text-muted-foreground">…</span>
      :<Button key={item} type="button" size="sm" className="min-h-11 min-w-11" variant={item===safePage?"outline-selected":"outline"} aria-current={item===safePage?"page":undefined} onClick={()=>onPageChange(item)}>{item}</Button>)}
    <Button type="button" variant="outline" size="sm" className="min-h-11 min-w-11" disabled={safePage>=safeCount} onClick={()=>onPageChange(safePage+1)}>Next</Button>
    <p role="status" className="text-sm text-muted-foreground">Page {safePage} of {safeCount}</p>
  </nav>;
}
