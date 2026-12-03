import {cloneElement,useEffect,useId,useRef,useState,type ReactElement,type ReactNode,type CSSProperties,type RefObject} from "react";
import {Info,X} from "lucide-react";
import {Button} from "./button";
import {cn} from "../../lib/utils";

// Native popovers use the top layer so help is not clipped by navigation, tables or dialogs.
const floatingStyle:CSSProperties={position:"fixed",inset:"auto",margin:0};
function place(anchor:HTMLElement,popup:HTMLElement,placement:"bottom"|"right"){
  const win=anchor.ownerDocument.defaultView;
  if(!win)return;
  const gap=8,margin=8;
  const viewport=win.visualViewport;
  const leftEdge=viewport?.offsetLeft??0,topEdge=viewport?.offsetTop??0;
  const width=viewport?.width??win.innerWidth,height=viewport?.height??win.innerHeight;
  const a=anchor.getBoundingClientRect();
  popup.style.maxWidth=Math.max(0,Math.min(popup.getAttribute("role")==="tooltip"?256:320,width-2*margin))+"px";
  popup.style.maxHeight=Math.max(0,height-2*margin)+"px";
  const p=popup.getBoundingClientRect();
  if(placement==="right"&&a.right+gap+p.width<=leftEdge+width-margin){
    popup.style.left=Math.max(leftEdge+margin,a.right+gap)+"px";
    popup.style.top=Math.max(topEdge+margin,Math.min(a.top+(a.height-p.height)/2,topEdge+height-margin-p.height))+"px";
    return;
  }
  const below=a.bottom+gap,above=a.top-gap-p.height;
  const preferred=below+p.height<=topEdge+height-margin||above<topEdge+margin?below:above;
  popup.style.left=Math.max(leftEdge+margin,Math.min(a.left,leftEdge+width-margin-p.width))+"px";
  popup.style.top=Math.max(topEdge+margin,Math.min(preferred,topEdge+height-margin-p.height))+"px";
}
function intersects(a:DOMRect,b:DOMRect){
  return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
}
/** Prefer a position that leaves the associated control clickable. */
function placeAvoiding(anchor:HTMLElement,popup:HTMLElement,avoid:HTMLElement|null){
  const win=anchor.ownerDocument.defaultView;
  if(!win)return;
  const gap=8,margin=8;
  const viewport=win.visualViewport;
  const leftEdge=viewport?.offsetLeft??0,topEdge=viewport?.offsetTop??0;
  const width=viewport?.width??win.innerWidth,height=viewport?.height??win.innerHeight;
  const cap=Math.max(0,Math.min(320,width-2*margin));
  popup.style.maxWidth=cap+"px";
  popup.style.width=cap+"px";
  popup.style.maxHeight=Math.max(0,height-2*margin)+"px";
  const a=anchor.getBoundingClientRect();
  const p=popup.getBoundingClientRect();
  const block=avoid?.getBoundingClientRect();
  const candidates=[
    {left:a.left,top:a.top-gap-p.height},
    {left:a.right+gap,top:a.top+(a.height-p.height)/2},
    {left:a.left-gap-p.width,top:a.top+(a.height-p.height)/2},
    {left:a.left,top:a.bottom+gap},
  ];
  const inView=(c:{left:number;top:number})=>c.left>=leftEdge+margin&&c.top>=topEdge+margin&&c.left+p.width<=leftEdge+width-margin&&c.top+p.height<=topEdge+height-margin;
  const overlaps=(c:{left:number;top:number})=>{
    if(!block||block.width===0||block.height===0)return false;
    return intersects(new DOMRect(c.left,c.top,p.width,p.height),block);
  };
  const fit=(c:{left:number;top:number})=>{
    const maxLeft=leftEdge+width-margin-p.width;
    const maxTop=topEdge+height-margin-p.height;
    return {left:Math.max(leftEdge+margin,Math.min(c.left,maxLeft)),top:Math.max(topEdge+margin,Math.min(c.top,maxTop))};
  };
  const overlapsAt=(c:{left:number;top:number})=>!!block&&block.width>0&&block.height>0&&intersects(new DOMRect(c.left,c.top,p.width,p.height),block);
  const fitted=candidates.map(fit);
  const choice=candidates.find(c=>inView(c)&&!overlaps(c))??fitted.find(c=>!overlapsAt(c))??fitted[0]!;
  popup.style.left=choice.left+"px";
  popup.style.top=choice.top+"px";
}
function trackPosition(anchor:HTMLElement,popup:HTMLElement,placement:"bottom"|"right"="bottom",avoid?:HTMLElement|null){
  const win=anchor.ownerDocument.defaultView;
  if(!win)return ()=>{};
  const update=()=>{if(avoid)placeAvoiding(anchor,popup,avoid);else place(anchor,popup,placement);};
  update();
  const observer=new ResizeObserver(update);
  observer.observe(anchor);observer.observe(popup);
  win.addEventListener("scroll",update,true);
  win.addEventListener("resize",update);
  win.visualViewport?.addEventListener("resize",update);
  win.visualViewport?.addEventListener("scroll",update);
  return ()=>{
    observer.disconnect();
    win.removeEventListener("scroll",update,true);
    win.removeEventListener("resize",update);
    win.visualViewport?.removeEventListener("resize",update);
    win.visualViewport?.removeEventListener("scroll",update);
  };
}
type DescribedTrigger=ReactElement<{"aria-describedby"?:string}>;
/** Brief, noninteractive supplementary text. The child retains its own accessible name and action.
 * Use HelpPopover for optional information that must be discoverable on touch devices. */
export function Tooltip({children,content,describe=true,className,placement="bottom"}:{children:DescribedTrigger;content:string;describe?:boolean;className?:string;placement?:"bottom"|"right"}){
  const id=useId(),anchor=useRef<HTMLSpanElement>(null),popup=useRef<HTMLSpanElement>(null);
  const [open,setOpen]=useState(false);
  const hovered=useRef(false),focused=useRef(false);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const clear=()=>{if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}};
  const show=()=>{clear();setOpen(true);};
  const close=()=>{clear();setOpen(false);};
  const scheduleClose=()=>{clear();timer.current=setTimeout(()=>{if(!hovered.current&&!focused.current)setOpen(false);},180);};
  useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current);},[]);
  useEffect(()=>{
    const a=anchor.current,p=popup.current;
    if(!a||!p||!open||typeof p.showPopover!=="function")return;
    p.showPopover();
    const stop=trackPosition(a,p,placement);
    const escape=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){event.preventDefault();event.stopPropagation();setOpen(false);}
    };
    a.ownerDocument.addEventListener("keydown",escape,true);
    return ()=>{stop();a.ownerDocument.removeEventListener("keydown",escape,true);if(p.matches(":popover-open"))p.hidePopover();};
  },[open,placement]);
  const description=[children.props["aria-describedby"],describe?id:undefined].filter(Boolean).join(" ")||undefined;
  return <span ref={anchor} className={cn("inline-flex min-w-0 max-w-full",className)}
    onPointerEnter={event=>{if(event.pointerType!=="touch"){hovered.current=true;show();}}}
    onPointerLeave={()=>{hovered.current=false;scheduleClose();}}
    onPointerDown={()=>{hovered.current=false;focused.current=false;close();}}
    onFocusCapture={event=>{if(event.target instanceof HTMLElement&&event.target.matches(":focus-visible")){focused.current=true;show();}}}
    onBlurCapture={event=>{if(!(event.relatedTarget instanceof Node)||!event.currentTarget.contains(event.relatedTarget)){focused.current=false;scheduleClose();}}}>
    {cloneElement(children,{"aria-describedby":description})}
    <span ref={popup} id={id} role="tooltip" popover="manual" style={floatingStyle}
      className="w-max max-w-64 break-words [overflow-wrap:anywhere] border border-foreground bg-foreground px-3 py-2 text-xs leading-5 text-background shadow-md">{content}</span>
  </span>;
}

/** Explicit optional contextual help, including touch and keyboard access.
 * Essential instructions, validation and restrictions must remain visible outside the popover. */
export function HelpPopover({title,children,className,avoid}:{title:string;children:ReactNode;className?:string;avoid?:RefObject<HTMLElement|null>}){
  const id=useId(),headingId=useId();
  const trigger=useRef<HTMLButtonElement>(null),popup=useRef<HTMLDivElement>(null),closeButton=useRef<HTMLButtonElement>(null);
  const [open,setOpen]=useState(false);
  function dismiss(){
    const p=popup.current;
    if(p?.matches(":popover-open"))p.hidePopover();
    setOpen(false);
    trigger.current?.focus();
  }
  useEffect(()=>{
    const a=trigger.current,p=popup.current;
    if(!a||!p)return;
    let stop:(()=>void)|undefined;
    const toggle=()=>{
      const visible=p.matches(":popover-open");
      setOpen(visible);
      stop?.();stop=undefined;
      if(visible){stop=trackPosition(a,p,"bottom",avoid?.current??null);closeButton.current?.focus();}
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
    doc.addEventListener("mousedown",outside,true);
    doc.addEventListener("focusin",outside,true);
    return ()=>{
      stop?.();
      p.removeEventListener("toggle",toggle);
      doc.removeEventListener("pointerdown",outside,true);
      doc.removeEventListener("mousedown",outside,true);
      doc.removeEventListener("focusin",outside,true);
      if(p.matches(":popover-open"))p.hidePopover();
    };
  },[avoid]);
  return <div className={cn("inline-flex shrink-0 align-middle",className)}>
    <Button ref={trigger} variant="ghost" size="icon" className="size-11 text-muted-foreground hover:text-foreground"
      aria-label={"Help: "+title} aria-haspopup="dialog" aria-expanded={open} aria-controls={id} popoverTarget={id}>
      <Info aria-hidden="true"/>
    </Button>
    <div ref={popup} id={id} popover="auto" role="dialog" aria-labelledby={headingId} style={floatingStyle}
      className="w-80 max-w-[calc(100vw-1rem)] overflow-auto border border-input bg-popover p-4 text-sm text-popover-foreground shadow-md"
      onKeyDown={event=>{if(event.key==="Escape"){event.preventDefault();event.stopPropagation();dismiss();}}}>
      <div className="mb-2 flex items-start justify-between gap-2">
        <p id={headingId} className="min-w-0 break-words font-semibold">{title}</p>
        <Button ref={closeButton} size="icon" variant="ghost" className="-my-2 -mr-2" aria-label="Close help" onClick={dismiss}><X aria-hidden="true"/></Button>
      </div>
      <div className="space-y-2 break-words [overflow-wrap:anywhere] leading-6">{children}</div>
    </div>
  </div>;
}
