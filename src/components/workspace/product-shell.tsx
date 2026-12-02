import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { Button } from "../ui/button";
import { Modal } from "../ui/modal";
import { cn } from "../../lib/utils";

export type ProductNavigationItem = {
  id: string;
  label: string;
  icon: ReactNode;
  href: string;
  current?: boolean;
};
export type ProductNavigationGroup = { id: string; label?: string; items: readonly ProductNavigationItem[] };

/** Presentation only. The consuming application supplies authorized destinations and current state. */
export function ProductNavigation({ groups, collapsed = false, onNavigate }: {
  groups: readonly ProductNavigationGroup[];
  collapsed?: boolean;
  onNavigate?: (item: ProductNavigationItem) => void;
}) {
  return <nav aria-label="Primary navigation" className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3">
    {groups.map(group => <div key={group.id}>
      {group.label && <p className={cn("mb-2 px-3 text-xs font-semibold text-muted-foreground",collapsed && "sr-only")}>{group.label}</p>}
      <ul className="space-y-1">{group.items.map(item => <li key={item.id}>
        <a href={item.href} aria-current={item.current?"page":undefined} title={collapsed?item.label:undefined}
          onClick={()=>onNavigate?.(item)}
          className={cn("flex min-h-11 items-center gap-3 border-l-2 border-transparent px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
            item.current?"border-primary bg-accent text-primary":"text-muted-foreground hover:bg-muted hover:text-foreground",collapsed&&"justify-center px-1")}>
          <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center [&_svg]:size-4">{item.icon}</span>
          <span className={cn("min-w-0 break-words",collapsed&&"sr-only")}>{item.label}</span>
        </a>
      </li>)}</ul>
    </div>)}
  </nav>;
}

export function ProductShell({ groups, context, actions, footer, children, collapsed, onCollapsedChange, onNavigate }: {
  groups: readonly ProductNavigationGroup[];
  context?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  collapsed?: boolean;
  onCollapsedChange?: (value: boolean) => void;
  onNavigate?: (item: ProductNavigationItem) => void;
}) {
  const [localCollapsed,setLocalCollapsed]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const isCollapsed=collapsed??localCollapsed;
  const navId=useId(), mobileId=useId(), contentId=useId();
  const contentRef=useRef<HTMLDivElement>(null);
  function toggleCollapsed(){ if(collapsed===undefined)setLocalCollapsed(!isCollapsed);onCollapsedChange?.(!isCollapsed); }
  useEffect(()=>{
    const media=window.matchMedia("(min-width: 1024px)");
    const close=(event:MediaQueryListEvent)=>{if(event.matches)setMobileOpen(false);};
    media.addEventListener("change",close);
    return ()=>media.removeEventListener("change",close);
  },[]);
  return <div data-product-shell="" className={cn("min-h-dvh bg-background text-foreground lg:grid",isCollapsed?"lg:grid-cols-[var(--sidebar-collapsed-width)_minmax(0,1fr)]":"lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]")}>
    <a href={"#"+contentId} onClick={event=>{
      const main=contentRef.current?.querySelector<HTMLElement>("main");
      if (!main) return; // Retain native link behavior for embedded content.
      event.preventDefault();
      main.focus({preventScroll:true});
      main.scrollIntoView({block:"start"});
    }} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-card focus:p-3 focus:outline-2">Skip to content</a>
    <aside aria-label="Product sidebar" className="hidden border-r border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
      <div className="flex h-[var(--topbar-height)] shrink-0 items-center justify-between gap-2 border-b border-border px-3">
        {!isCollapsed&&<span className="font-serif text-2xl">Becomuna</span>}
        <Button variant="ghost" size="icon" aria-label={isCollapsed?"Expand navigation":"Collapse navigation"} aria-controls={navId} aria-expanded={!isCollapsed} onClick={toggleCollapsed}>
          {isCollapsed?<PanelLeftOpen aria-hidden="true"/>:<PanelLeftClose aria-hidden="true"/>}
        </Button>
      </div>
      <div id={navId} className="flex min-h-0 flex-1 flex-col"><ProductNavigation groups={groups} collapsed={isCollapsed} onNavigate={onNavigate}/></div>
      {footer&&!isCollapsed&&<div className="border-t border-border p-3">{footer}</div>}
    </aside>
    <div className="min-w-0">
      <header aria-label="Product top bar" className="sticky top-0 z-20 flex min-h-[var(--topbar-height)] min-w-0 flex-wrap items-center gap-2 border-b border-border bg-card px-[var(--page-gutter)] py-2">
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" aria-expanded={mobileOpen} aria-controls={mobileOpen?mobileId:undefined} onClick={()=>setMobileOpen(true)}><Menu aria-hidden="true"/></Button>
        <div className="min-w-0 flex-1">{context??<span className="font-serif text-xl">Becomuna</span>}</div>
        {actions&&<div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      <div ref={contentRef} id={contentId} tabIndex={-1} className="min-w-0 focus:outline-none">{children}</div>
    </div>
    <Modal id={mobileId} open={mobileOpen} onClose={()=>setMobileOpen(false)} label="Product navigation" className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-dvh w-[min(20rem,90vw)] max-w-none p-0">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-border p-3"><span className="font-serif text-2xl">Becomuna</span><Button variant="ghost" size="icon" aria-label="Close navigation" onClick={()=>setMobileOpen(false)}><X aria-hidden="true"/></Button></div>
        <ProductNavigation groups={groups} onNavigate={item=>{setMobileOpen(false);onNavigate?.(item);}}/>
        {footer&&<div className="border-t border-border p-3">{footer}</div>}
      </div>
    </Modal>
  </div>;
}
